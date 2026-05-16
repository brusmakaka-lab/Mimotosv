import type { Metadata } from "next";
import { CatalogClient } from "@/components/site/catalog-client";
import { AnnouncementTicker } from "@/components/site/announcement-ticker";
import { getAnnouncements, getMotorcycles } from "@/lib/repos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Catalogo de motos en San Vicente",
  description: "Catalogo de motos 0km y usadas en Mi Moto San Vicente. Filtra por marca, categoria, cilindrada, precio, condicion y estado.",
};

export default async function CatalogoPage() {
  const [motos, catalogAnnouncements] = await Promise.all([getMotorcycles(), getAnnouncements("catalog")]);
  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <div className="mb-8 max-w-3xl">
        <p className="text-[#ffcc00]">Encontrá tu próxima moto</p>
        <h1 className="text-4xl font-black text-white sm:text-5xl">Motos para comprar en San Vicente</h1>
        <p className="mt-4 text-white/65">Compará opciones 0km y usadas, filtrá rápido desde el celular y consultá disponibilidad por WhatsApp.</p>
      </div>
      <div className="mb-8 overflow-hidden rounded-lg border border-white/10">
        <AnnouncementTicker announcements={catalogAnnouncements} />
      </div>
      <CatalogClient motos={motos} />
    </main>
  );
}
