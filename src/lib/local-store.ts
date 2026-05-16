import "server-only";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { announcements, motorcycles, siteSettings, type Announcement, type Motorcycle } from "@/lib/data";

type LeadRow = {
  id: string;
  name: string;
  phone: string;
  message: string;
  type: string;
  motorcycleId?: string | null;
  createdAt: string;
};

type Store = {
  motorcycles: Motorcycle[];
  announcements: Announcement[];
  leads: LeadRow[];
  settings: typeof siteSettings;
};

const storePath = path.join(process.cwd(), "data", "local-store.json");

async function ensureStore(): Promise<Store> {
  try {
    const raw = await readFile(storePath, "utf8");
    const parsed = JSON.parse(raw) as Store;
    if (!parsed.announcements) parsed.announcements = announcements;
    return parsed;
  } catch {
    const initial: Store = { motorcycles, announcements, leads: [], settings: siteSettings };
    await saveStore(initial);
    return initial;
  }
}

async function saveStore(store: Store) {
  await mkdir(path.dirname(storePath), { recursive: true });
  await writeFile(storePath, JSON.stringify(store, null, 2), "utf8");
}

export async function readLocalMotorcycles(includeHidden = false) {
  const store = await ensureStore();
  return includeHidden ? store.motorcycles : store.motorcycles.filter((m) => m.published);
}

export async function readLocalMotorcycleBySlug(slug: string) {
  const store = await ensureStore();
  const moto = store.motorcycles.find((m) => m.slug === slug && m.published);
  if (!moto) return null;
  moto.views = (moto.views ?? 0) + 1;
  await saveStore(store);
  return moto;
}

export async function upsertLocalMotorcycle(input: Partial<Motorcycle>) {
  const store = await ensureStore();
  const now = new Date();
  const existingIndex = input.id ? store.motorcycles.findIndex((m) => m.id === input.id) : -1;
  const current = existingIndex >= 0 ? store.motorcycles[existingIndex] : null;
  const moto: Motorcycle = {
    id: current?.id ?? input.id ?? crypto.randomUUID(),
    brand: input.brand?.trim() || current?.brand || "Honda",
    model: input.model?.trim() || current?.model || "Wave S",
    slug: input.slug || current?.slug || slugify(`${input.brand || "moto"}-${input.model || "san-vicente"}-${input.year || 2026}`),
    year: Number(input.year || current?.year || 2026),
    condition: input.condition || current?.condition || "0km",
    category: input.category || current?.category || "Cub",
    engine: input.engine || current?.engine || "Monocilindrico 4T",
    cc: Number(input.cc || current?.cc || 110),
    mileage: Number(input.mileage ?? current?.mileage ?? 0),
    price: input.showPrice === false ? input.price ?? current?.price ?? null : input.price === undefined ? current?.price ?? null : Number(input.price) || null,
    showPrice: input.showPrice ?? current?.showPrice ?? true,
    financingText: input.financingText || current?.financingText || "Financiacion flexible con entrega inicial y cuotas a medida.",
    description: input.description || current?.description || "Moto seleccionada por Mi Moto San Vicente, lista para consultar disponibilidad por WhatsApp.",
    color: input.color || current?.color || "Negro",
    transmission: input.transmission || current?.transmission || "Manual",
    status: input.status || current?.status || "disponible",
    featured: input.featured ?? current?.featured ?? false,
    offer: input.offer ?? current?.offer ?? false,
    recent: input.recent ?? current?.recent ?? true,
    published: input.published ?? current?.published ?? true,
    images: input.images?.length ? input.images : current?.images?.length ? current.images : ["/assets/showroom-hero.png"],
    whatsappClicks: current?.whatsappClicks ?? 0,
    views: current?.views ?? 0,
    createdAt: current?.createdAt ? new Date(current.createdAt) : now,
    updatedAt: now,
  };
  if (existingIndex >= 0) store.motorcycles[existingIndex] = moto;
  else store.motorcycles.unshift(moto);
  await saveStore(store);
  return moto;
}

export async function patchLocalMotorcycle(id: string, patch: Partial<Motorcycle>) {
  const store = await ensureStore();
  const index = store.motorcycles.findIndex((m) => m.id === id);
  if (index < 0) throw new Error("Moto no encontrada");
  store.motorcycles[index] = { ...store.motorcycles[index], ...patch, updatedAt: new Date() };
  await saveStore(store);
  return store.motorcycles[index];
}

export async function deleteLocalMotorcycle(id: string) {
  const store = await ensureStore();
  store.motorcycles = store.motorcycles.filter((m) => m.id !== id);
  await saveStore(store);
  return { ok: true };
}

export async function addLocalLead(input: Omit<LeadRow, "id" | "createdAt">) {
  const store = await ensureStore();
  const lead = { ...input, id: crypto.randomUUID(), createdAt: new Date().toISOString() };
  store.leads.unshift(lead);
  await saveStore(store);
  return lead;
}

export async function readLocalLeads() {
  const store = await ensureStore();
  return store.leads;
}

export async function readLocalSettings() {
  const store = await ensureStore();
  store.settings = { ...siteSettings, ...store.settings };
  if (store.settings.heroImage === "/assets/showroom-hero.png") {
    store.settings.heroImage = siteSettings.heroImage;
  }
  await saveStore(store);
  return store.settings;
}

export async function patchLocalSettings(input: Partial<typeof siteSettings>) {
  const store = await ensureStore();
  store.settings = { ...siteSettings, ...store.settings, ...input };
  await saveStore(store);
  return store.settings;
}

export async function readLocalAnnouncements(scope?: "home" | "catalog", includeInactive = false) {
  const store = await ensureStore();
  return store.announcements
    .filter((item) => includeInactive || item.active)
    .filter((item) => !scope || (scope === "home" ? item.showOnHome : item.showOnCatalog))
    .sort((a, b) => Number(b.featured) - Number(a.featured) || a.order - b.order);
}

export async function upsertLocalAnnouncement(input: Partial<Announcement>) {
  const store = await ensureStore();
  const now = new Date();
  const existingIndex = input.id ? store.announcements.findIndex((item) => item.id === input.id) : -1;
  const current = existingIndex >= 0 ? store.announcements[existingIndex] : null;
  const nextOrder = store.announcements.length ? Math.max(...store.announcements.map((item) => item.order)) + 1 : 1;
  const announcement: Announcement = {
    id: current?.id ?? input.id ?? crypto.randomUUID(),
    title: input.title ?? current?.title ?? null,
    text: input.text?.trim() || current?.text || "Nuevo anuncio comercial",
    image: input.image ?? current?.image ?? null,
    link: input.link ?? current?.link ?? null,
    icon: input.icon ?? current?.icon ?? null,
    active: input.active ?? current?.active ?? true,
    featured: input.featured ?? current?.featured ?? false,
    showOnHome: input.showOnHome ?? current?.showOnHome ?? true,
    showOnCatalog: input.showOnCatalog ?? current?.showOnCatalog ?? true,
    order: Number(input.order ?? current?.order ?? nextOrder),
    createdAt: current?.createdAt ? new Date(current.createdAt) : now,
    updatedAt: now,
  };
  if (existingIndex >= 0) store.announcements[existingIndex] = announcement;
  else store.announcements.push(announcement);
  await saveStore(store);
  return announcement;
}

export async function patchLocalAnnouncement(id: string, patch: Partial<Announcement>) {
  const store = await ensureStore();
  const index = store.announcements.findIndex((item) => item.id === id);
  if (index < 0) throw new Error("Anuncio no encontrado");
  store.announcements[index] = { ...store.announcements[index], ...patch, updatedAt: new Date() };
  await saveStore(store);
  return store.announcements[index];
}

export async function deleteLocalAnnouncement(id: string) {
  const store = await ensureStore();
  store.announcements = store.announcements.filter((item) => item.id !== id);
  await saveStore(store);
  return { ok: true };
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
