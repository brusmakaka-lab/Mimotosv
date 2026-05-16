import type { Metadata } from "next";

export const metadata: Metadata = { title: "Preguntas frecuentes", description: "Preguntas frecuentes sobre compra, permuta, financiacion y reservas de motos." };

const faqs = [
  ["Toman motos usadas?", "Si. Evaluamos estado, documentacion y valor para usarla como parte de pago."],
  ["Ofrecen financiacion?", "Si. Armamos una propuesta segun entrega inicial, plazo y moto elegida."],
  ["Puedo reservar una moto?", "Si. La reserva se coordina por WhatsApp luego de confirmar disponibilidad."],
  ["Donde estan ubicados?", "Estamos en San Vicente, Buenos Aires."],
  ["Las motos usadas se entregan revisadas?", "Si. Cada usada publicada se revisa antes de entregar."],
  ["Puedo consultar por WhatsApp?", "Si. Todos los botones de la web abren WhatsApp con el mensaje listo."],
];

export default function FaqPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 pb-20 pt-28 sm:px-6">
      <h1 className="text-5xl font-black text-white">FAQ</h1>
      <div className="mt-8 space-y-3">{faqs.map(([q, a]) => <details key={q} className="rounded-lg border border-white/10 bg-white/[0.04] p-5"><summary className="cursor-pointer font-black text-white">{q}</summary><p className="mt-3 text-white/65">{a}</p></details>)}</div>
    </main>
  );
}
