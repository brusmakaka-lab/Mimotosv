import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MotoCard } from "@/components/site/moto-card";
import { Reveal } from "@/components/site/motion";
import { getMotorcycleBySlug, getMotorcycles } from "@/lib/repos";
import { formatPrice, whatsappUrl } from "@/lib/data";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";
export const dynamicParams = true;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const moto = await getMotorcycleBySlug(slug);
  if (!moto) return {};
  return {
    title: `${moto.brand} ${moto.model} ${moto.year} en San Vicente`,
    description: `${moto.brand} ${moto.model} ${moto.year}. ${moto.condition}, ${moto.cc} cc. Consulta disponibilidad en Mi Moto San Vicente.`,
    openGraph: { images: [moto.images[0]] },
  };
}

export default async function MotoDetail({ params }: Props) {
  const { slug } = await params;
  const [moto, motos] = await Promise.all([getMotorcycleBySlug(slug), getMotorcycles()]);
  if (!moto) notFound();
  const title = `${moto.brand} ${moto.model} ${moto.year}`;
  const msg = `Hola, vi en la web de Mi Moto San Vicente la moto ${title}${moto.price && moto.showPrice ? `, precio ${formatPrice(moto.price)}` : ""} y quiero consultar disponibilidad. Link: ${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/motos/${moto.slug}`;
  const related = motos.filter((m) => m.slug !== moto.slug && (m.category === moto.category || m.brand === moto.brand)).slice(0, 3);
  const schema = { "@context": "https://schema.org", "@type": "Product", name: title, image: moto.images, brand: moto.brand, offers: { "@type": "Offer", priceCurrency: "ARS", price: moto.price ?? undefined, availability: moto.status === "disponible" ? "https://schema.org/InStock" : "https://schema.org/LimitedAvailability" } };

  return (
    <main className="mx-auto max-w-7xl px-4 pb-28 pt-28 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <div className="grid gap-8 lg:grid-cols-[1.1fr_.9fr]">
        <Reveal><div className="flex snap-x gap-3 overflow-x-auto rounded-lg border border-white/10 bg-black p-3 lg:grid lg:grid-cols-2 lg:overflow-visible">
          {moto.images.map((img, i) => <div className={`relative min-w-[86%] snap-center overflow-hidden rounded-md bg-[#111] ${i === 0 ? "lg:col-span-2 aspect-[16/9]" : "aspect-[4/3]"}`} key={i}><Image src={img} alt={`${title} imagen ${i + 1}`} fill priority={i === 0} className="object-cover" unoptimized={img.startsWith("data:")} /></div>)}
        </div></Reveal>
        <Reveal delay={0.1}><aside className="top-24 h-fit rounded-lg border border-white/10 bg-white/[0.04] p-5 lg:sticky">
          <div className="mb-4 flex flex-wrap gap-2"><Badge className="bg-[#ffcc00] text-black">{moto.status}</Badge>{moto.offer && <Badge>Oferta</Badge>}{moto.recent && <Badge variant="secondary">Ingreso reciente</Badge>}</div>
          <h1 className="text-4xl font-black text-white">{title}</h1>
          <p className="mt-4 text-4xl font-black text-[#ffcc00]">{formatPrice(moto.price, moto.showPrice)}</p>
          <p className="mt-4 text-white/65">{moto.description}</p>
          <div className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {[["Categoria", moto.category], ["Cilindrada", `${moto.cc} cc`], ["Condicion", moto.condition], ["Kilometros", `${moto.mileage.toLocaleString("es-AR")} km`], ["Color", moto.color], ["Transmision", moto.transmission]].map(([k, v]) => <div className="rounded-md bg-black/45 p-3" key={k}><p className="text-white/45">{k}</p><p className="font-bold text-white">{v}</p></div>)}
          </div>
          <div className="mt-6 rounded-md border border-[#ffcc00]/25 p-4"><p className="font-black text-white">Financiacion</p><p className="text-sm text-white/60">{moto.financingText}</p></div>
          <Button asChild size="lg" className="mt-6 w-full bg-[#ffcc00] text-black hover:bg-white"><a target="_blank" href={whatsappUrl(msg)}><MessageCircle className="size-5" /> Consultar esta moto</a></Button>
        </aside></Reveal>
      </div>
      <section className="mt-16"><h2 className="mb-6 text-3xl font-black text-white">Motos relacionadas</h2><div className="grid gap-5 md:grid-cols-3">{related.map((m) => <MotoCard key={m.id} moto={m} />)}</div></section>
      <div className="fixed inset-x-4 bottom-4 z-40 md:hidden"><Button asChild className="w-full bg-[#ffcc00] text-black"><a target="_blank" href={whatsappUrl(msg)}>Consultar esta moto por WhatsApp</a></Button></div>
    </main>
  );
}

export async function generateStaticParams() {
  const motos = await getMotorcycles();
  return motos.map((m) => ({ slug: m.slug }));
}
