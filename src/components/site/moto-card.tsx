"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { Gauge, MessageCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, type Motorcycle, whatsappUrl } from "@/lib/data";

export function MotoCard({ moto }: { moto: Motorcycle }) {
  const title = `${moto.brand} ${moto.model} ${moto.year}`;
  const msg = `Hola, vi en la web de Mi Moto San Vicente la moto ${title}${moto.price && moto.showPrice ? `, precio ${formatPrice(moto.price)}` : ""} y quiero consultar disponibilidad.`;
  return (
    <motion.article
      whileHover={{ y: -7, rotateX: 1.5, rotateY: -1.5 }}
      transition={{ type: "spring", stiffness: 240, damping: 20 }}
      className={`group relative overflow-hidden rounded-lg border bg-[#121315] shadow-2xl ${moto.featured ? "border-[#ffcc00]/45 shadow-[#ffcc00]/10" : "border-white/10"}`}
    >
      {moto.featured && <div className="pointer-events-none absolute inset-x-[-30%] top-0 h-24 bg-[linear-gradient(100deg,transparent,rgba(255,204,0,.24),transparent)] blur-xl" />}
      <Link href={`/motos/${moto.slug}`} className="block">
        <div className="relative aspect-[4/3] overflow-hidden bg-black">
          <Image src={moto.images[0]} alt={title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-700 group-hover:scale-110" unoptimized={moto.images[0]?.startsWith("data:")} />
          <div className="absolute left-3 top-3 flex flex-wrap gap-2">
            <Badge className="bg-[#ffcc00] text-black">{moto.status}</Badge>
            {moto.offer && <Badge className="bg-white text-black">Oferta</Badge>}
            {moto.recent && <Badge variant="secondary">Ingreso reciente</Badge>}
            {moto.featured && <Badge className="bg-black/80 text-[#ffcc00]">Destacada</Badge>}
          </div>
        </div>
      </Link>
      <div className="space-y-4 p-4">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[#ffcc00]">{moto.category} / {moto.condition}</p>
          <h3 className="mt-1 text-xl font-black text-white">{moto.brand} {moto.model}</h3>
          <div className="mt-2 flex items-center gap-3 text-sm text-white/60"><span>{moto.year}</span><span className="flex items-center gap-1"><Gauge className="size-4" />{moto.cc} cc</span></div>
        </div>
        <div className="flex items-center justify-between gap-3">
          <p className="text-2xl font-black text-white">{formatPrice(moto.price, moto.showPrice)}</p>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <Button asChild variant="secondary"><Link href={`/motos/${moto.slug}`}>Ver detalle</Link></Button>
          <Button asChild className="bg-[#ffcc00] text-black hover:bg-white"><a target="_blank" href={whatsappUrl(msg)}><MessageCircle className="size-4" /> Consultar</a></Button>
        </div>
      </div>
    </motion.article>
  );
}
