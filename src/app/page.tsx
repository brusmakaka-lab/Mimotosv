import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, CreditCard, Handshake, MapPin, ShieldCheck, Sparkles, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MotoCard } from "@/components/site/moto-card";
import { Counter, Reveal } from "@/components/site/motion";
import { FinanceCalculator } from "@/components/site/finance-calculator";
import { getMotorcycles, getSettings } from "@/lib/repos";
import { getAnnouncements } from "@/lib/repos";
import { formatPrice } from "@/lib/data";
import { HeroPremium } from "@/components/site/hero-premium";
import { AnnouncementTicker } from "@/components/site/announcement-ticker";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [motos, settings, homeAnnouncements] = await Promise.all([getMotorcycles(), getSettings(), getAnnouncements("home")]);
  const featured = motos.filter((m) => m.featured).slice(0, 3);
  const month = featured[0] ?? motos[0];
  const schema = {
    "@context": "https://schema.org",
    "@type": "MotorcycleDealer",
    name: settings.businessName,
    address: settings.address,
    telephone: `+${settings.whatsapp}`,
    url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://mimotosanvicente.com",
  };

  return (
    <main>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <HeroPremium settings={settings} />
      <AnnouncementTicker announcements={homeAnnouncements} />

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal><div className="mb-8 flex items-end justify-between gap-4"><div><p className="text-[#ffcc00]">Seleccionadas para salir andando</p><h2 className="text-3xl font-black text-white">Motos destacadas</h2></div><Button asChild variant="outline"><Link href="/catalogo">Ver todas</Link></Button></div></Reveal>
        <div className="grid gap-5 md:grid-cols-3">{featured.map((m) => <MotoCard moto={m} key={m.id} />)}</div>
      </section>

      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-10 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[["Financiacion", CreditCard], ["Usados seleccionados", ShieldCheck], ["Atencion personalizada", Handshake], ["Entrega rapida", Timer]].map(([label, Icon]) => <Reveal key={String(label)}><div className="rounded-lg border border-white/10 p-5"><Icon className="mb-4 size-7 text-[#ffcc00]" /><h3 className="font-black text-white">{String(label)}</h3><p className="mt-2 text-sm text-white/60">Gestion simple, informacion clara y acompanamiento hasta retirar la moto.</p></div></Reveal>)}
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-16 sm:grid-cols-4 sm:px-6">
        {[["motos publicadas", motos.length], ["clientes atendidos", 680], ["anos de experiencia", 9], ["consultas respondidas", 4200]].map(([label, value]) => <Reveal key={String(label)}><div className="rounded-lg bg-[#ffcc00] p-5 text-black"><p className="text-4xl font-black"><Counter value={Number(value)} />+</p><p className="text-sm font-bold uppercase">{String(label)}</p></div></Reveal>)}
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_.9fr]">
        <Reveal><div className="relative overflow-hidden rounded-lg border border-[#ffcc00]/30 bg-[#121315]">
          <Image src={month.images[0]} alt={`${month.brand} ${month.model}`} width={900} height={650} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20" />
          <div className="absolute bottom-0 p-6"><Badge className="mb-3 bg-[#ffcc00] text-black"><Sparkles className="mr-1 size-3" /> Moto destacada del mes</Badge><h2 className="text-4xl font-black text-white">{month.brand} {month.model}</h2><p className="mt-2 text-2xl font-black text-[#ffcc00]">{formatPrice(month.price, month.showPrice)}</p></div>
        </div></Reveal>
        <Reveal delay={0.1}><div className="space-y-5"><h2 className="text-3xl font-black text-white">Financiacion y permuta sin vueltas</h2><p className="text-white/65">Simula una entrega, consulta cuotas y trae tu usado para evaluar una operacion concreta.</p><FinanceCalculator /></div></Reveal>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <div className="grid gap-5 md:grid-cols-3">{["Me asesoraron por WhatsApp y retire la Wave en el dia.", "Tomaron mi usada y me explicaron cada costo antes de reservar.", "El catalogo esta claro y pude comparar modelos desde el celular."].map((t) => <Reveal key={t}><blockquote className="rounded-lg border border-white/10 bg-white/[0.04] p-5 text-white/75"><CheckCircle2 className="mb-4 text-[#ffcc00]" />{t}<footer className="mt-4 text-sm font-bold text-white">Cliente de San Vicente</footer></blockquote></Reveal>)}</div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 pb-20 sm:px-6 lg:grid-cols-2">
        <Reveal><div className="rounded-lg border border-white/10 bg-white/[0.04] p-6"><h2 className="text-3xl font-black text-white">Preguntas frecuentes</h2>{["Toman motos usadas?", "Ofrecen financiacion?", "Puedo reservar una moto?", "Las usadas se entregan revisadas?"].map((q) => <details key={q} className="mt-4 border-t border-white/10 pt-4"><summary className="cursor-pointer font-bold text-white">{q}</summary><p className="mt-2 text-white/60">Si. Te asesoramos por WhatsApp para confirmar disponibilidad, condiciones y pasos de compra.</p></details>)}</div></Reveal>
        <Reveal><div className="rounded-lg border border-white/10 bg-[#ffcc00] p-6 text-black"><MapPin className="mb-4 size-8" /><h2 className="text-3xl font-black">Estamos en San Vicente</h2><p className="mt-3 font-semibold">{settings.address}</p><p>{settings.openingHours}</p><Button asChild className="mt-6 bg-black text-white hover:bg-white hover:text-black"><Link href="/contacto">Como llegar</Link></Button></div></Reveal>
      </section>
    </main>
  );
}
