"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  ClipboardList,
  Edit3,
  Eye,
  EyeOff,
  ImageIcon,
  LayoutDashboard,
  Loader2,
  LogOut,
  Megaphone,
  MessageSquare,
  Plus,
  RefreshCw,
  Save,
  Settings,
  Star,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { categories, formatPrice, siteSettings, type Announcement, type Motorcycle } from "@/lib/data";

const emptyMoto: Partial<Motorcycle> = {
  brand: "",
  model: "",
  year: new Date().getFullYear(),
  condition: "0km",
  category: "Cub",
  engine: "Monocilindrico 4T",
  cc: 110,
  mileage: 0,
  price: null,
  showPrice: true,
  financingText: "Financiacion flexible con entrega inicial y cuotas a medida.",
  description: "",
  color: "Negro",
  transmission: "Manual",
  status: "disponible",
  featured: false,
  offer: false,
  recent: true,
  published: true,
  images: ["/assets/showroom-hero.png"],
};

type Lead = { id: string; name: string; phone: string; message: string; type: string; createdAt: string };
type LoginDiagnostic = { status?: number; message?: string; passwordConfigured?: boolean };
type SiteSettings = typeof siteSettings;
type AdminSection = "dashboard" | "publicaciones" | "hero" | "anuncios" | "consultas" | "configuracion";

const emptyAnnouncement: Partial<Announcement> = {
  title: "",
  text: "",
  image: "",
  link: "",
  icon: "",
  active: true,
  featured: false,
  showOnHome: true,
  showOnCatalog: true,
  order: 1,
};

const sections: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "publicaciones", label: "Publicaciones", icon: ClipboardList },
  { id: "hero", label: "Hero", icon: ImageIcon },
  { id: "anuncios", label: "Anuncios", icon: Megaphone },
  { id: "consultas", label: "Consultas", icon: MessageSquare },
  { id: "configuracion", label: "Configuracion", icon: Settings },
];

export function AdminClient({ initial, initialSettings, authenticated }: { initial: Motorcycle[]; initialSettings: SiteSettings; authenticated: boolean }) {
  const router = useRouter();
  const [logged, setLogged] = useState(authenticated);
  const [activeSection, setActiveSection] = useState<AdminSection>("dashboard");
  const [editorOpen, setEditorOpen] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loginDiagnostic, setLoginDiagnostic] = useState<LoginDiagnostic>({});
  const [loginLoading, setLoginLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [motos, setMotos] = useState(initial);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [announcementForm, setAnnouncementForm] = useState<Partial<Announcement>>(emptyAnnouncement);
  const [announcementSaving, setAnnouncementSaving] = useState(false);
  const [form, setForm] = useState<Partial<Motorcycle>>(emptyMoto);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>({ ...siteSettings, ...initialSettings });
  const [settingsSaving, setSettingsSaving] = useState(false);

  const metrics = useMemo(() => ({
    total: motos.length,
    disponibles: motos.filter((m) => m.status === "disponible").length,
    destacadas: motos.filter((m) => m.featured).length,
    consultas: leads.length,
    ingresos: motos.filter((m) => m.recent).length,
  }), [motos, leads.length]);

  useEffect(() => {
    if (!logged) return;
    void refresh();
  }, [logged]);

  async function login(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    console.log("[admin-login] submit");
    setLoginLoading(true);
    setLoginError("");
    setLoginDiagnostic({});
    const password = new FormData(event.currentTarget).get("password");
    try {
      const res = await fetch("/api/auth/login", { method: "POST", body: JSON.stringify({ password }), headers: { "content-type": "application/json" } });
      const data = await res.json().catch(() => ({ ok: false, error: "La respuesta del login no fue JSON." }));
      console.log("[admin-login] response", res.status, data);
      setLoginDiagnostic({ status: res.status, message: data.error ?? (data.ok ? "Login correcto." : "Login rechazado."), passwordConfigured: data.passwordConfigured });
      if (!res.ok || !data.ok) {
        setLoginError(data.error ?? "Clave incorrecta.");
        return;
      }
      setLogged(true);
      setNotice("Sesion iniciada.");
      router.refresh();
      router.push("/admin");
      await refresh();
    } catch (error) {
      console.log("[admin-login] error", error);
      setLoginError("No se pudo conectar con el endpoint de login.");
      setLoginDiagnostic({ message: "Error de red o endpoint no disponible." });
    } finally {
      setLoginLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setLogged(false);
    setNotice("");
    router.refresh();
    router.push("/admin");
  }

  async function refresh() {
    const [motosRes, leadsRes, settingsRes, announcementsRes] = await Promise.all([
      fetch("/api/motos", { cache: "no-store" }),
      fetch("/api/leads", { cache: "no-store" }),
      fetch("/api/settings", { cache: "no-store" }),
      fetch("/api/announcements?includeInactive=true", { cache: "no-store" }),
    ]);
    if (motosRes.ok) setMotos(await motosRes.json());
    if (leadsRes.ok) setLeads(await leadsRes.json());
    if (settingsRes.ok) setSettingsForm({ ...siteSettings, ...(await settingsRes.json()) });
    if (announcementsRes.ok) setAnnouncements(await announcementsRes.json());
  }

  async function saveSettings() {
    setSettingsSaving(true);
    setNotice("");
    const res = await fetch("/api/settings", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(settingsForm) });
    setSettingsSaving(false);
    if (!res.ok) {
      setNotice("No se pudo guardar la configuracion.");
      return;
    }
    setSettingsForm({ ...siteSettings, ...(await res.json()) });
    setNotice("Configuracion actualizada.");
    router.refresh();
  }

  async function setHeroImage(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const image = await fileToDataUrl(file);
    setSettingsForm((current) => ({ ...current, heroImage: image }));
  }

  async function saveMoto() {
    setSaving(true);
    setNotice("");
    const res = await fetch("/api/motos", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(form) });
    setSaving(false);
    if (!res.ok) {
      setNotice("No se pudo guardar la publicacion.");
      return;
    }
    const saved = await res.json();
    setMotos((old) => [saved, ...old.filter((m) => m.id !== saved.id)]);
    setForm(emptyMoto);
    setEditorOpen(false);
    setNotice("Publicacion guardada y visible en el catalogo.");
  }

  async function saveAnnouncement() {
    setAnnouncementSaving(true);
    setNotice("");
    const res = await fetch("/api/announcements", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(announcementForm) });
    setAnnouncementSaving(false);
    if (!res.ok) {
      setNotice("No se pudo guardar el anuncio.");
      return;
    }
    const saved = await res.json();
    setAnnouncements((old) => [saved, ...old.filter((item) => item.id !== saved.id)].sort((a, b) => a.order - b.order));
    setAnnouncementForm(emptyAnnouncement);
    setNotice("Anuncio guardado.");
    router.refresh();
  }

  async function setAnnouncementImage(files: FileList | null) {
    const file = files?.[0];
    if (!file) return;
    const image = await fileToDataUrl(file);
    setAnnouncementForm((current) => ({ ...current, image }));
  }

  async function patchAnnouncement(item: Announcement, patch: Partial<Announcement>) {
    const optimistic = { ...item, ...patch };
    setAnnouncements((old) => old.map((row) => row.id === item.id ? optimistic : row).sort((a, b) => a.order - b.order));
    await fetch("/api/announcements", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id, ...patch }) });
    router.refresh();
  }

  async function deleteAnnouncement(item: Announcement) {
    if (!window.confirm(`Eliminar anuncio "${item.text}"?`)) return;
    setAnnouncements((old) => old.filter((row) => row.id !== item.id));
    await fetch("/api/announcements", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: item.id }) });
    router.refresh();
  }

  async function patchMoto(moto: Motorcycle, patch: Partial<Motorcycle>) {
    const optimistic = { ...moto, ...patch };
    setMotos((old) => old.map((m) => (m.id === moto.id ? optimistic : m)));
    const res = await fetch("/api/motos", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: moto.id, ...patch }) });
    if (!res.ok) setNotice("No se pudo actualizar la moto.");
  }

  async function deleteMoto(moto: Motorcycle) {
    if (!window.confirm(`Eliminar ${moto.brand} ${moto.model}?`)) return;
    setMotos((old) => old.filter((m) => m.id !== moto.id));
    await fetch("/api/motos", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: moto.id }) });
  }

  function editMoto(moto: Motorcycle) {
    setForm(moto);
    setActiveSection("publicaciones");
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function createMoto() {
    setForm(emptyMoto);
    setActiveSection("publicaciones");
    setEditorOpen(true);
  }

  function setField<K extends keyof Motorcycle>(key: K, value: Motorcycle[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  function setSetting<K extends keyof SiteSettings>(key: K, value: SiteSettings[K]) {
    setSettingsForm((current) => ({ ...current, [key]: value }));
  }

  async function addFiles(files: FileList | null) {
    if (!files?.length) return;
    const images = await Promise.all(Array.from(files).map(fileToDataUrl));
    setForm((current) => ({ ...current, images: [...(current.images ?? []), ...images] }));
  }

  function moveImage(index: number, direction: -1 | 1) {
    const images = [...(form.images ?? [])];
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    setForm((current) => ({ ...current, images }));
  }

  if (!logged) {
    return (
      <main className="grid min-h-screen place-items-center bg-[radial-gradient(circle_at_50%_0%,rgba(255,204,0,.14),transparent_26rem),linear-gradient(180deg,#050608,#0d0e10)] px-4">
        <form onSubmit={login} className="w-full max-w-md rounded-2xl border border-[#ffcc00]/25 bg-[#101114]/95 p-6 shadow-2xl shadow-black/50">
          <Image src="/brand/mimoto-logo-navbar.png" alt="Mi Moto San Vicente" width={260} height={138} className="mb-5 h-20 w-auto rounded-lg object-contain" priority />
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ffcc00]">Panel administrativo</p>
          <h1 className="mt-2 text-3xl font-black text-white">Acceso seguro</h1>
          <p className="mt-2 text-sm text-white/55">Ingresa la clave para gestionar publicaciones, hero, anuncios y consultas.</p>
          <Input name="password" type="password" autoComplete="current-password" placeholder="Clave de admin" className="mt-6" required />
          {loginError && <p className="mt-3 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-200">{loginError}</p>}
          {(loginDiagnostic.status || loginDiagnostic.message) && (
            <div className="mt-3 rounded-md border border-white/10 bg-black/35 px-3 py-2 text-xs text-white/70">
              {loginDiagnostic.status && <p>Status HTTP: {loginDiagnostic.status}</p>}
              {loginDiagnostic.message && <p>Respuesta: {loginDiagnostic.message}</p>}
              {typeof loginDiagnostic.passwordConfigured === "boolean" && <p>ADMIN_PASSWORD configurada: {loginDiagnostic.passwordConfigured ? "si" : "no, usando fallback dev admin123"}</p>}
            </div>
          )}
          <Button type="submit" disabled={loginLoading} className="mt-5 h-11 w-full bg-[#ffcc00] font-black text-black hover:bg-white">
            {loginLoading ? <Loader2 className="size-4 animate-spin" /> : null}
            {loginLoading ? "Ingresando..." : "Entrar al panel"}
          </Button>
        </form>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_18%_0%,rgba(255,204,0,.075),transparent_28rem),linear-gradient(180deg,#08090b,#060708)] text-white">
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#07080a]/88 shadow-[0_14px_44px_rgba(0,0,0,.24)] backdrop-blur-2xl">
        <div className="mx-auto flex h-24 max-w-[1560px] items-center justify-between gap-5 px-5 sm:px-8 xl:px-10">
          <div className="flex items-center gap-5">
            <Image src="/brand/mimoto-logo-navbar.png" alt="Mi Moto San Vicente" width={220} height={117} className="h-16 w-auto rounded-lg object-contain shadow-[0_10px_24px_rgba(0,0,0,.24)]" priority />
            <div className="hidden border-l border-white/10 pl-5 sm:block">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#ffcc00]">Admin</p>
              <p className="text-sm text-white/55">Gestion comercial</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={refresh} className="bg-white/[0.08] text-white hover:bg-white/[0.13]"><RefreshCw className="size-4" /> <span className="hidden sm:inline">Actualizar</span></Button>
            <Button variant="outline" onClick={logout} className="border-white/15 bg-black/20 text-white hover:bg-white/[0.08]"><LogOut className="size-4" /> <span className="hidden sm:inline">Cerrar sesion</span></Button>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-[1560px] gap-8 px-5 py-8 sm:px-8 lg:grid-cols-[280px_1fr] lg:gap-10 lg:py-10 xl:px-10">
        <aside className="lg:sticky lg:top-28 lg:h-[calc(100svh-8rem)] lg:pl-3 xl:pl-5">
          <nav className="relative grid gap-2 overflow-hidden rounded-[1.35rem] border border-white/[0.095] bg-white/[0.045] p-3 shadow-[0_22px_70px_rgba(0,0,0,.30),0_0_38px_rgba(255,204,0,.055)] backdrop-blur-2xl before:pointer-events-none before:absolute before:inset-x-4 before:top-0 before:h-px before:bg-gradient-to-r before:from-transparent before:via-[#ffcc00]/30 before:to-transparent">
            {sections.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveSection(item.id)}
                  className={`group relative flex items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-left text-sm font-bold transition-all duration-200 ease-out ${active ? "border-[#ffcc00]/35 bg-[#ffcc00] text-black shadow-[0_12px_34px_rgba(255,204,0,.22),inset_0_1px_0_rgba(255,255,255,.28)]" : "border-transparent text-white/68 hover:translate-x-1 hover:border-[#ffcc00]/16 hover:bg-[#ffcc00]/[0.065] hover:text-white"}`}
                >
                  <span className={`absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r-full transition ${active ? "bg-black/35" : "bg-[#ffcc00]/0 group-hover:bg-[#ffcc00]/60"}`} />
                  <span className={`grid size-8 place-items-center rounded-xl transition ${active ? "bg-black/10" : "bg-white/[0.055] text-[#ffcc00] group-hover:bg-[#ffcc00]/12"}`}>
                    <Icon className="size-4 stroke-[2.25]" />
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#ffcc00]">{sections.find((item) => item.id === activeSection)?.label}</p>
              <h1 className="mt-1 text-3xl font-black text-white sm:text-4xl">{sectionTitle(activeSection)}</h1>
            </div>
            {activeSection === "publicaciones" && !editorOpen && (
              <Button onClick={createMoto} className="bg-[#ffcc00] font-black text-black hover:bg-white"><Plus className="size-4" /> Crear moto</Button>
            )}
          </div>
          {notice && <p className="mb-5 rounded-xl border border-[#ffcc00]/25 bg-[#ffcc00]/10 px-4 py-3 text-sm font-semibold text-[#ffcc00]">{notice}</p>}
          {activeSection === "dashboard" && renderDashboard()}
          {activeSection === "publicaciones" && (editorOpen ? renderMotoEditor() : renderMotoList())}
          {activeSection === "hero" && renderHeroManager()}
          {activeSection === "anuncios" && renderAnnouncements()}
          {activeSection === "consultas" && renderLeads()}
          {activeSection === "configuracion" && renderSettings()}
        </section>
      </div>
    </main>
  );

  function renderDashboard() {
    const cards = [
      ["Total motos", metrics.total, BarChart3],
      ["Disponibles", metrics.disponibles, Eye],
      ["Consultas", metrics.consultas, MessageSquare],
      ["Nuevos ingresos", metrics.ingresos, Tag],
      ["Destacadas", metrics.destacadas, Star],
    ] as const;

    return (
      <div className="grid gap-8">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
          {cards.map(([label, value, Icon]) => (
            <div className="rounded-2xl border border-white/10 bg-white/[0.045] p-6 shadow-xl shadow-black/10 transition hover:border-[#ffcc00]/20 hover:bg-white/[0.06]" key={label}>
              <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-[#ffcc00]/12 text-[#ffcc00]"><Icon className="size-5" /></div>
              <p className="text-4xl font-black text-white">{value}</p>
              <p className="mt-1 text-sm font-semibold text-white/50">{label}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-8 xl:grid-cols-[1.1fr_.9fr]">
          <AdminCard title="Motos mas consultadas" eyebrow="Actividad">
            <div className="space-y-3">
              {[...motos].sort((a, b) => (b.whatsappClicks + b.views) - (a.whatsappClicks + a.views)).slice(0, 5).map((moto) => (
                <MotoRow key={moto.id} moto={moto} compact onEdit={() => editMoto(moto)} />
              ))}
            </div>
          </AdminCard>
          <AdminCard title="Ultimas consultas" eyebrow="Leads">
            {leads.length === 0 ? <EmptyState text="Todavia no hay consultas registradas." /> : (
              <div className="space-y-3">{leads.slice(0, 5).map((lead) => <LeadRow lead={lead} key={lead.id} />)}</div>
            )}
          </AdminCard>
        </div>
      </div>
    );
  }

  function renderMotoList() {
    return (
      <AdminCard title="Lista de motos" eyebrow="Catalogo administrable">
        <div className="space-y-3">
          {motos.map((moto) => (
            <MotoRow
              key={moto.id}
              moto={moto}
              onEdit={() => editMoto(moto)}
              actions={
                <>
                  <Button size="icon" variant="secondary" onClick={() => patchMoto(moto, { featured: !moto.featured })}><Star /></Button>
                  <Button size="icon" variant="secondary" onClick={() => patchMoto(moto, { offer: !moto.offer })}><Tag /></Button>
                  <Button size="icon" variant="secondary" onClick={() => patchMoto(moto, { published: !moto.published })}>{moto.published ? <Eye /> : <EyeOff />}</Button>
                  <Button size="icon" variant="destructive" onClick={() => deleteMoto(moto)}><Trash2 /></Button>
                </>
              }
            />
          ))}
        </div>
      </AdminCard>
    );
  }

  function renderMotoEditor() {
    return (
      <div className="grid gap-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#ffcc00]/18 bg-[#ffcc00]/[0.055] p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#ffcc00]">{form.id ? "Editando publicacion" : "Nueva publicacion"}</p>
            <p className="text-sm text-white/60">Los cambios se guardan en el mismo sistema de persistencia actual.</p>
          </div>
          <Button variant="secondary" onClick={() => { setEditorOpen(false); setForm(emptyMoto); }}>Volver al listado</Button>
        </div>
        <AdminCard title="Informacion basica" eyebrow="Bloque 1">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input placeholder="Marca" value={form.brand ?? ""} onChange={(e) => setField("brand", e.target.value)} />
            <Input placeholder="Modelo" value={form.model ?? ""} onChange={(e) => setField("model", e.target.value)} />
            <Input type="number" placeholder="Ano" value={form.year ?? ""} onChange={(e) => setField("year", Number(e.target.value))} />
            <Select value={form.category} onValueChange={(v) => v && setField("category", v)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{categories.map((category) => <SelectItem key={category} value={category}>{category}</SelectItem>)}</SelectContent>
            </Select>
          </div>
        </AdminCard>
        <AdminCard title="Precio y estado" eyebrow="Bloque 2">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input type="number" placeholder="Precio" value={form.price ?? ""} onChange={(e) => setField("price", e.target.value ? Number(e.target.value) : null)} />
            <Select value={form.status} onValueChange={(v) => v && setField("status", v as Motorcycle["status"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="disponible">Disponible</SelectItem><SelectItem value="reservada">Reservada</SelectItem><SelectItem value="vendida">Vendida</SelectItem></SelectContent>
            </Select>
            <Select value={form.condition} onValueChange={(v) => v && setField("condition", v as Motorcycle["condition"])}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent><SelectItem value="0km">0km</SelectItem><SelectItem value="usada">Usada</SelectItem></SelectContent>
            </Select>
            <ToggleRow label="Mostrar precio" checked={Boolean(form.showPrice)} onChange={(value) => setField("showPrice", value)} />
          </div>
        </AdminCard>
        <AdminCard title="Caracteristicas" eyebrow="Bloque 3">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Input placeholder="Motor" value={form.engine ?? ""} onChange={(e) => setField("engine", e.target.value)} />
            <Input type="number" placeholder="Cilindrada" value={form.cc ?? ""} onChange={(e) => setField("cc", Number(e.target.value))} />
            <Input type="number" placeholder="Kilometraje" value={form.mileage ?? ""} onChange={(e) => setField("mileage", Number(e.target.value))} />
            <Input placeholder="Color" value={form.color ?? ""} onChange={(e) => setField("color", e.target.value)} />
            <Input placeholder="Transmision" value={form.transmission ?? ""} onChange={(e) => setField("transmission", e.target.value)} />
          </div>
          <div className="mt-3 grid gap-3 lg:grid-cols-2">
            <Textarea placeholder="Descripcion comercial" value={form.description ?? ""} onChange={(e) => setField("description", e.target.value)} />
            <Textarea placeholder="Texto de financiacion" value={form.financingText ?? ""} onChange={(e) => setField("financingText", e.target.value)} />
          </div>
        </AdminCard>
        <AdminCard title="Imagenes" eyebrow="Bloque 4">
          <Input type="file" accept="image/*" multiple onChange={(e) => addFiles(e.target.files)} />
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {(form.images ?? []).map((img, index) => (
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black" key={`${img}-${index}`}>
                <Image src={img} alt="Imagen de moto" width={280} height={180} className="h-32 w-full object-cover" unoptimized={img.startsWith("data:")} />
                {index === 0 && <Badge className="absolute left-2 top-2 bg-[#ffcc00] text-black">Principal</Badge>}
                <div className="grid grid-cols-4 gap-1 p-1.5">
                  <Button size="icon-sm" variant="secondary" onClick={() => moveImage(index, -1)}><ArrowUp /></Button>
                  <Button size="icon-sm" variant="secondary" onClick={() => moveImage(index, 1)}><ArrowDown /></Button>
                  <Button size="icon-sm" variant="secondary" onClick={() => setForm((current) => ({ ...current, images: [img, ...(current.images ?? []).filter((_, i) => i !== index)] }))}><Star /></Button>
                  <Button size="icon-sm" variant="destructive" onClick={() => setForm((current) => ({ ...current, images: (current.images ?? []).filter((_, i) => i !== index) }))}><X /></Button>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
        <AdminCard title="Publicacion" eyebrow="Bloque 5">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <ToggleRow label="Publicada" checked={Boolean(form.published)} onChange={(value) => setField("published", value)} />
            <ToggleRow label="Destacada" checked={Boolean(form.featured)} onChange={(value) => setField("featured", value)} />
            <ToggleRow label="Oferta" checked={Boolean(form.offer)} onChange={(value) => setField("offer", value)} />
            <ToggleRow label="Ingreso reciente" checked={Boolean(form.recent)} onChange={(value) => setField("recent", value)} />
          </div>
          <div className="mt-5 flex justify-end">
            <Button disabled={saving} onClick={saveMoto} className="h-11 bg-[#ffcc00] px-6 font-black text-black hover:bg-white">
              {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Guardar publicacion
            </Button>
          </div>
        </AdminCard>
      </div>
    );
  }

  function renderHeroManager() {
    return (
      <AdminCard title="Showroom de portada" eyebrow="Marketing">
        <div className="grid gap-8 xl:grid-cols-[1.1fr_.9fr]">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-black">
            <Image src={settingsForm.heroImage || "/assets/hero-showroom-premium.png"} alt="Preview hero" width={960} height={540} className="h-[22rem] w-full object-cover" unoptimized={settingsForm.heroImage?.startsWith("data:")} />
            {settingsForm.heroOverlayEnabled && <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,.88),rgba(0,0,0,.24)),radial-gradient(circle_at_75%_30%,rgba(255,204,0,.18),transparent_18rem)]" />}
            <div className="absolute bottom-5 left-5 max-w-md">
              <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ffcc00]">Preview home</p>
              <p className="mt-2 text-4xl font-black leading-tight text-white">{settingsForm.heroTitle}</p>
              <p className="mt-2 text-sm text-white/75">{settingsForm.heroSubtitle}</p>
            </div>
          </div>
          <div className="grid content-start gap-3">
            <Input type="file" accept="image/*" onChange={(e) => setHeroImage(e.target.files)} />
            <Input placeholder="Titulo hero" value={settingsForm.heroTitle} onChange={(e) => setSetting("heroTitle", e.target.value)} />
            <Textarea placeholder="Subtitulo hero" value={settingsForm.heroSubtitle} onChange={(e) => setSetting("heroSubtitle", e.target.value)} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input placeholder="Boton principal" value={settingsForm.heroPrimaryCta} onChange={(e) => setSetting("heroPrimaryCta", e.target.value)} />
              <Input placeholder="Boton WhatsApp" value={settingsForm.heroSecondaryCta} onChange={(e) => setSetting("heroSecondaryCta", e.target.value)} />
            </div>
            <ToggleRow label="Overlay cinematografico activo" checked={settingsForm.heroOverlayEnabled} onChange={(value) => setSetting("heroOverlayEnabled", value)} />
            <Button disabled={settingsSaving} onClick={saveSettings} className="h-11 bg-[#ffcc00] font-black text-black hover:bg-white">
              {settingsSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Guardar hero
            </Button>
          </div>
        </div>
      </AdminCard>
    );
  }

  function renderAnnouncements() {
    return (
      <div className="grid gap-8 xl:grid-cols-[0.8fr_1.2fr]">
        <AdminCard title={announcementForm.id ? "Editar anuncio" : "Crear anuncio"} eyebrow="Promociones">
          <div className="grid gap-3">
            <div className="relative overflow-hidden rounded-xl border border-white/10 bg-black">
              {announcementForm.image ? (
                <Image src={announcementForm.image} alt="Preview anuncio" width={680} height={180} className="h-32 w-full object-cover" unoptimized={announcementForm.image.startsWith("data:")} />
              ) : (
                <div className="grid h-32 place-items-center text-sm text-white/45">Sin imagen promocional</div>
              )}
            </div>
            <Input type="file" accept="image/*" onChange={(e) => setAnnouncementImage(e.target.files)} />
            <Input placeholder="Titulo opcional" value={announcementForm.title ?? ""} onChange={(e) => setAnnouncementForm((current) => ({ ...current, title: e.target.value }))} />
            <Input placeholder="Texto opcional del anuncio" value={announcementForm.text ?? ""} onChange={(e) => setAnnouncementForm((current) => ({ ...current, text: e.target.value }))} />
            <Input placeholder="Link opcional https://..." value={announcementForm.link ?? ""} onChange={(e) => setAnnouncementForm((current) => ({ ...current, link: e.target.value }))} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Input placeholder="Icono opcional" value={announcementForm.icon ?? ""} onChange={(e) => setAnnouncementForm((current) => ({ ...current, icon: e.target.value }))} />
              <Input type="number" placeholder="Orden" value={announcementForm.order ?? 1} onChange={(e) => setAnnouncementForm((current) => ({ ...current, order: Number(e.target.value) }))} />
            </div>
            {announcementForm.image && <Button variant="secondary" onClick={() => setAnnouncementForm((current) => ({ ...current, image: "" }))}>Quitar imagen</Button>}
            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleRow label="Activo" checked={Boolean(announcementForm.active)} onChange={(value) => setAnnouncementForm((current) => ({ ...current, active: value }))} />
              <ToggleRow label="Destacado" checked={Boolean(announcementForm.featured)} onChange={(value) => setAnnouncementForm((current) => ({ ...current, featured: value }))} />
              <ToggleRow label="Home" checked={Boolean(announcementForm.showOnHome)} onChange={(value) => setAnnouncementForm((current) => ({ ...current, showOnHome: value }))} />
              <ToggleRow label="Catalogo" checked={Boolean(announcementForm.showOnCatalog)} onChange={(value) => setAnnouncementForm((current) => ({ ...current, showOnCatalog: value }))} />
            </div>
            <div className="flex gap-2">
              {announcementForm.id && <Button variant="secondary" onClick={() => setAnnouncementForm(emptyAnnouncement)}><Plus className="size-4" /> Nuevo</Button>}
              <Button disabled={announcementSaving} onClick={saveAnnouncement} className="flex-1 bg-[#ffcc00] font-black text-black hover:bg-white">
                {announcementSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Guardar anuncio
              </Button>
            </div>
          </div>
        </AdminCard>
        <AdminCard title="Anuncios cargados" eyebrow="Carrusel comercial">
          <div className="space-y-3">
            {announcements.length === 0 ? <EmptyState text="No hay anuncios cargados." /> : announcements.map((item) => (
              <div key={item.id} className="grid gap-3 rounded-xl border border-white/10 bg-black/25 p-3 sm:grid-cols-[1fr_auto] sm:items-center">
                <div className="flex min-w-0 items-center gap-3">
                  {item.image && <Image src={item.image} alt={item.title || item.text || "Anuncio"} width={112} height={58} className="h-14 w-28 rounded-lg object-cover" unoptimized={item.image.startsWith("data:")} />}
                  <div className="min-w-0">
                    <p className="truncate font-bold text-white">{item.icon ? `${item.icon} ` : ""}{item.title ? `${item.title} / ` : ""}{item.text || "Sin texto"}</p>
                    <p className="text-xs text-white/45">Orden {item.order} / {item.showOnHome ? "Home" : ""} {item.showOnCatalog ? "Catalogo" : ""}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {item.featured && <Badge className="bg-[#ffcc00] text-black">Destacado</Badge>}
                  {!item.active && <Badge variant="secondary">Inactivo</Badge>}
                  <Button size="icon" variant="secondary" onClick={() => setAnnouncementForm(item)}><Edit3 /></Button>
                  <Button size="icon" variant="secondary" onClick={() => patchAnnouncement(item, { active: !item.active })}>{item.active ? <Eye /> : <EyeOff />}</Button>
                  <Button size="icon" variant="secondary" onClick={() => patchAnnouncement(item, { featured: !item.featured })}><Star /></Button>
                  <Button size="icon" variant="secondary" onClick={() => patchAnnouncement(item, { order: Math.max(1, item.order - 1) })}><ArrowUp /></Button>
                  <Button size="icon" variant="secondary" onClick={() => patchAnnouncement(item, { order: item.order + 1 })}><ArrowDown /></Button>
                  <Button size="icon" variant="destructive" onClick={() => deleteAnnouncement(item)}><Trash2 /></Button>
                </div>
              </div>
            ))}
          </div>
        </AdminCard>
      </div>
    );
  }

  function renderLeads() {
    return (
      <AdminCard title="Consultas recibidas" eyebrow={`${leads.length} registros`}>
        {leads.length === 0 ? <EmptyState text="Todavia no hay consultas registradas." /> : (
          <div className="grid gap-3 lg:grid-cols-2">
            {leads.map((lead) => <LeadRow lead={lead} key={lead.id} />)}
          </div>
        )}
      </AdminCard>
    );
  }

  function renderSettings() {
    return (
      <AdminCard title="Datos del negocio" eyebrow="Configuracion general">
        <div className="grid gap-4 lg:grid-cols-2">
          <Input placeholder="Nombre comercial" value={settingsForm.businessName} onChange={(e) => setSetting("businessName", e.target.value)} />
          <Input placeholder="WhatsApp" value={settingsForm.whatsapp} onChange={(e) => setSetting("whatsapp", e.target.value)} />
          <Input placeholder="Instagram" value={settingsForm.instagram} onChange={(e) => setSetting("instagram", e.target.value)} />
          <Input placeholder="Horarios" value={settingsForm.openingHours} onChange={(e) => setSetting("openingHours", e.target.value)} />
          <Textarea placeholder="Direccion" value={settingsForm.address} onChange={(e) => setSetting("address", e.target.value)} />
          <div className="grid gap-3">
            <Input placeholder="Color primario" value={settingsForm.primaryColor} onChange={(e) => setSetting("primaryColor", e.target.value)} />
            <Input placeholder="Color secundario" value={settingsForm.secondaryColor} onChange={(e) => setSetting("secondaryColor", e.target.value)} />
          </div>
        </div>
        <div className="mt-5 flex justify-end">
          <Button disabled={settingsSaving} onClick={saveSettings} className="h-11 bg-[#ffcc00] px-6 font-black text-black hover:bg-white">
            {settingsSaving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Guardar configuracion
          </Button>
        </div>
      </AdminCard>
    );
  }
}

function MotoRow({ moto, compact, actions, onEdit }: { moto: Motorcycle; compact?: boolean; actions?: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="grid gap-3 rounded-xl border border-white/10 bg-black/28 p-3 sm:grid-cols-[104px_1fr_auto] sm:items-center">
      <Image src={moto.images[0] ?? "/assets/showroom-hero.png"} alt={`${moto.brand} ${moto.model}`} width={140} height={96} className={`${compact ? "h-16" : "h-24 sm:h-20"} w-full rounded-lg object-cover`} unoptimized={moto.images[0]?.startsWith("data:")} />
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-black text-white">{moto.brand} {moto.model} {moto.year}</p>
          {moto.featured && <Badge className="bg-[#ffcc00] text-black">Destacada</Badge>}
          {moto.offer && <Badge>Oferta</Badge>}
          {!moto.published && <Badge variant="secondary">Pausada</Badge>}
        </div>
        <p className="mt-1 text-sm text-white/55">{moto.status} / {formatPrice(moto.price, moto.showPrice)} / {moto.cc} cc</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button size="icon" variant="secondary" onClick={onEdit}><Edit3 /></Button>
        {actions}
      </div>
    </div>
  );
}

function LeadRow({ lead }: { lead: Lead }) {
  return (
    <div className="rounded-xl border border-white/10 bg-black/28 p-4">
      <p className="font-bold text-white">{lead.name} / {lead.phone}</p>
      <p className="mt-1 text-sm text-white/55">{lead.type}: {lead.message}</p>
      <p className="mt-2 text-xs text-white/35">{new Date(lead.createdAt).toLocaleString("es-AR")}</p>
    </div>
  );
}

function AdminCard({ title, eyebrow, children }: { title: string; eyebrow: string; children: React.ReactNode }) {
  return (
    <section className="rounded-[1.35rem] border border-white/10 bg-white/[0.045] p-6 shadow-[0_22px_70px_rgba(0,0,0,.18)] backdrop-blur-sm sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ffcc00]">{eyebrow}</p>
        <h2 className="mt-1 text-2xl font-black text-white">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function ToggleRow({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex min-h-11 items-center justify-between gap-3 rounded-xl border border-white/10 bg-black/22 px-3 py-2 text-sm font-semibold text-white">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

function EmptyState({ text }: { text: string }) {
  return <p className="rounded-xl border border-white/10 bg-black/22 p-5 text-sm text-white/55">{text}</p>;
}

function sectionTitle(section: AdminSection) {
  const titles: Record<AdminSection, string> = {
    dashboard: "Resumen operativo",
    publicaciones: "Gestion de motos",
    hero: "Portada y branding",
    anuncios: "Promociones y carrusel",
    consultas: "Consultas recibidas",
    configuracion: "Datos del negocio",
  };
  return titles[section];
}

function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}
