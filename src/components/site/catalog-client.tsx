"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Filter, Search, SlidersHorizontal, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { MotoCard } from "@/components/site/moto-card";
import { categories, type Motorcycle } from "@/lib/data";

const ccRanges = [
  { value: "todas", label: "Todas las cilindradas" },
  { value: "hasta-110", label: "Hasta 110 cc" },
  { value: "111-150", label: "111 a 150 cc" },
  { value: "151-200", label: "151 a 200 cc" },
  { value: "mas-200", label: "Mas de 200 cc" },
];

export function CatalogClient({ motos }: { motos: Motorcycle[] }) {
  const [items, setItems] = useState(motos);
  const [q, setQ] = useState("");
  const [brand, setBrand] = useState("todas");
  const [category, setCategory] = useState("todas");
  const [ccRange, setCcRange] = useState("todas");
  const [condition, setCondition] = useState("todas");
  const [status, setStatus] = useState("todos");
  const [sort, setSort] = useState("destacadas");
  const [loading, setLoading] = useState(false);
  const brands = Array.from(new Set(items.map((m) => m.brand))).sort();

  useEffect(() => {
    fetch("/api/motos", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : motos))
      .then((data: Motorcycle[]) => setItems(data.filter((m) => m.published)))
      .catch(() => null);
  }, [motos]);

  const filtered = useMemo(() => {
    let list = items.filter((m) => {
      const haystack = `${m.brand} ${m.model} ${m.year} ${m.cc}`.toLowerCase();
      const ccMatch =
        ccRange === "todas" ||
        (ccRange === "hasta-110" && m.cc <= 110) ||
        (ccRange === "111-150" && m.cc >= 111 && m.cc <= 150) ||
        (ccRange === "151-200" && m.cc >= 151 && m.cc <= 200) ||
        (ccRange === "mas-200" && m.cc > 200);
      return haystack.includes(q.toLowerCase()) && ccMatch && (brand === "todas" || m.brand === brand) && (category === "todas" || m.category === category) && (condition === "todas" || m.condition === condition) && (status === "todos" || m.status === status);
    });
    list = [...list].sort((a, b) => {
      if (sort === "menor") return (a.price ?? 999999999) - (b.price ?? 999999999);
      if (sort === "mayor") return (b.price ?? 0) - (a.price ?? 0);
      if (sort === "recientes") return Number(b.recent) - Number(a.recent);
      return Number(b.featured) - Number(a.featured);
    });
    return list;
  }, [items, q, brand, category, ccRange, condition, status, sort]);

  const activeFilters = [
    q ? { label: q, clear: () => setQ("") } : null,
    brand !== "todas" ? { label: brand, clear: () => setBrand("todas") } : null,
    category !== "todas" ? { label: category, clear: () => setCategory("todas") } : null,
    ccRange !== "todas" ? { label: ccRanges.find((r) => r.value === ccRange)?.label ?? ccRange, clear: () => setCcRange("todas") } : null,
    condition !== "todas" ? { label: condition === "0km" ? "0km" : "Usadas", clear: () => setCondition("todas") } : null,
    status !== "todos" ? { label: status, clear: () => setStatus("todos") } : null,
  ].filter(Boolean) as Array<{ label: string; clear: () => void }>;

  function pulse(cb: (value: string) => void, value: string | null) {
    if (!value) return;
    setLoading(true);
    cb(value);
    window.setTimeout(() => setLoading(false), 180);
  }

  const filters = (
    <div className="grid gap-3">
      <div className="grid gap-3 lg:grid-cols-[minmax(320px,1.5fr)_minmax(220px,.85fr)_minmax(220px,.85fr)]">
        <SearchInput q={q} setQ={setQ} />
        <PremiumSelect displayValue={brand === "todas" ? "Todas las marcas" : brand} value={brand} onValueChange={(v) => pulse(setBrand, v)}>
          <SelectItem value="todas">Todas las marcas</SelectItem>
          {brands.map((b) => <SelectItem key={b} value={b}>{b}</SelectItem>)}
        </PremiumSelect>
        <PremiumSelect displayValue={category === "todas" ? "Todas las categorias" : category} value={category} onValueChange={(v) => pulse(setCategory, v)}>
          <SelectItem value="todas">Todas las categorias</SelectItem>
          {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
        </PremiumSelect>
      </div>
      <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_minmax(460px,1.35fr)_minmax(220px,1fr)]">
        <PremiumSelect displayValue={ccRanges.find((range) => range.value === ccRange)?.label ?? "Todas las cilindradas"} value={ccRange} onValueChange={(v) => pulse(setCcRange, v)}>
          {ccRanges.map((range) => <SelectItem key={range.value} value={range.value}>{range.label}</SelectItem>)}
        </PremiumSelect>
        <div className="grid gap-3 sm:grid-cols-2">
          <PremiumSelect displayValue={condition === "todas" ? "Todas las condiciones" : condition === "0km" ? "0km" : "Usadas"} value={condition} onValueChange={(v) => pulse(setCondition, v)}>
            <SelectItem value="todas">Todas las condiciones</SelectItem>
            <SelectItem value="0km">0km</SelectItem>
            <SelectItem value="usada">Usadas</SelectItem>
          </PremiumSelect>
          <PremiumSelect displayValue={status === "todos" ? "Todas disponibles" : capitalize(status)} value={status} onValueChange={(v) => pulse(setStatus, v)}>
            <SelectItem value="todos">Todas disponibles</SelectItem>
            <SelectItem value="disponible">Disponible</SelectItem>
            <SelectItem value="reservada">Reservada</SelectItem>
            <SelectItem value="vendida">Vendida</SelectItem>
          </PremiumSelect>
        </div>
        <PremiumSelect displayValue={sortLabels[sort] ?? "Destacadas"} value={sort} onValueChange={(v) => pulse(setSort, v)}>
          <SelectItem value="destacadas">Destacadas</SelectItem>
          <SelectItem value="menor">Menor precio</SelectItem>
          <SelectItem value="mayor">Mayor precio</SelectItem>
          <SelectItem value="recientes">Mas recientes</SelectItem>
        </PremiumSelect>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-white/10 bg-white/[0.035] p-4 shadow-[0_22px_80px_rgba(0,0,0,.22)] backdrop-blur-xl sm:p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#ffcc00]">Inventario</p>
            <motion.p key={filtered.length} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="mt-1 text-sm text-white/65">
              {filtered.length} {filtered.length === 1 ? "moto encontrada" : "motos encontradas"}
            </motion.p>
          </div>
          <Sheet>
            <SheetTrigger className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-4 text-sm font-bold text-white transition hover:border-[#ffcc00]/35 hover:bg-[#ffcc00]/10 md:hidden">
              <SlidersHorizontal className="size-4 text-[#ffcc00]" /> Filtros
            </SheetTrigger>
            <SheetContent side="bottom" className="max-h-[86svh] overflow-y-auto border-white/10 bg-[#0e0f11] p-0 text-white">
              <SheetHeader className="border-b border-white/10 p-5">
                <SheetTitle className="flex items-center gap-2 text-white"><Filter className="size-4 text-[#ffcc00]" /> Filtros</SheetTitle>
              </SheetHeader>
              <div className="p-5">{filters}</div>
            </SheetContent>
          </Sheet>
        </div>
        <div className="md:hidden"><SearchInput q={q} setQ={setQ} /></div>
        <div className="hidden md:block">{filters}</div>
        <AnimatePresence>
          {activeFilters.length > 0 && (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="mt-4 flex flex-wrap gap-2">
              {activeFilters.map((filter) => (
                <button key={filter.label} onClick={filter.clear} className="inline-flex items-center gap-2 rounded-full border border-[#ffcc00]/25 bg-[#ffcc00]/10 px-3 py-1.5 text-xs font-bold text-[#ffcc00] transition hover:bg-[#ffcc00] hover:text-black">
                  <X className="size-3" /> {filter.label}
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      {loading ? <div className="grid gap-5 md:grid-cols-3">{[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-96 rounded-lg bg-white/10" />)}</div> : (
        <motion.div layout className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>{filtered.map((m) => <motion.div layout key={m.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: .96 }}><MotoCard moto={m} /></motion.div>)}</AnimatePresence>
        </motion.div>
      )}
    </div>
  );
}

function SearchInput({ q, setQ }: { q: string; setQ: (value: string) => void }) {
  return (
    <label className="group relative block">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-white/35 transition group-focus-within:text-[#ffcc00]" />
      <Input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Buscar marca, modelo o cilindrada"
        className="h-12 rounded-lg border-white/10 bg-black/35 pl-11 text-white shadow-inner shadow-black/25 transition hover:border-white/20 focus-visible:border-[#ffcc00]/60 focus-visible:ring-[#ffcc00]/20"
      />
    </label>
  );
}

function PremiumSelect({ displayValue, value, onValueChange, children }: { displayValue: string; value: string; onValueChange: (value: string | null) => void; children: React.ReactNode }) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="h-12 min-w-[210px] rounded-lg border-white/10 bg-black/35 px-4 text-sm font-semibold tracking-[0.01em] text-white shadow-inner shadow-black/25 transition hover:border-white/20 hover:bg-white/[0.06] hover:shadow-[0_0_24px_rgba(255,204,0,.08)] focus:border-[#ffcc00]/60 focus:ring-[#ffcc00]/20 data-popup-open:border-[#ffcc00]/55 data-popup-open:shadow-[0_0_28px_rgba(255,204,0,.10)]">
        <span data-slot="select-value" className="min-w-0 flex-1 truncate text-left leading-none">
          {displayValue}
        </span>
      </SelectTrigger>
      <SelectContent>{children}</SelectContent>
    </Select>
  );
}

const sortLabels: Record<string, string> = {
  destacadas: "Destacadas",
  menor: "Menor precio",
  mayor: "Mayor precio",
  recientes: "Mas recientes",
};

function capitalize(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}
