import type { Metadata } from "next";
import { LeadForm } from "@/components/site/lead-form";

export const metadata: Metadata = { title: "Permuta o vende tu moto", description: "Cotiza tu moto usada para entregarla en parte de pago en Mi Moto San Vicente." };

export default function PermutaPage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-2">
      <section><p className="text-[#ffcc00]">Permuta</p><h1 className="text-5xl font-black text-white">Trae tu moto y avanzamos con una operacion concreta</h1><p className="mt-5 text-white/65">Cargá los datos principales, adjuntá fotos si querés y seguimos por WhatsApp para revisar estado, documentación y valor de toma.</p></section>
      <LeadForm type="permuta" title="Vende o permuta tu moto" />
    </main>
  );
}
