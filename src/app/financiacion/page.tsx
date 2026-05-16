import type { Metadata } from "next";
import { FinanceCalculator } from "@/components/site/finance-calculator";

export const metadata: Metadata = { title: "Financiacion de motos", description: "Financiacion para comprar tu moto en San Vicente con simulador de cuotas orientativo." };

export default function FinanciacionPage() {
  return (
    <main className="mx-auto grid max-w-7xl gap-8 px-4 pb-20 pt-28 sm:px-6 lg:grid-cols-2">
      <section><p className="text-[#ffcc00]">Compra facil</p><h1 className="text-5xl font-black text-white">Financiacion clara para salir en moto</h1><p className="mt-5 text-white/65">Elegí entrega inicial, cantidad de cuotas y consultá una propuesta personalizada por WhatsApp. La aprobacion final se confirma con el asesor comercial.</p><div className="mt-8 grid gap-3 text-white/80"><p>Entrega inicial flexible.</p><p>Cuotas estimadas segun monto y plazo.</p><p>Atencion personalizada para 0km y usadas.</p></div></section>
      <FinanceCalculator />
    </main>
  );
}
