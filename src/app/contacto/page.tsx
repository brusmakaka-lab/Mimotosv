import type { Metadata } from "next";
import { Camera, MapPin, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getSettings } from "@/lib/repos";
import { whatsappUrl } from "@/lib/data";

export const metadata: Metadata = { title: "Contacto", description: "WhatsApp, Instagram, direccion, horarios y como llegar a Mi Moto San Vicente." };

export default async function ContactoPage() {
  const s = await getSettings();
  return (
    <main className="mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6">
      <h1 className="text-5xl font-black text-white">Contacto</h1>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        <a className="rounded-lg border border-white/10 bg-white/[0.04] p-6" href={whatsappUrl("Hola, quiero consultar por Mi Moto San Vicente.")} target="_blank"><MessageCircle className="mb-4 text-[#ffcc00]" /><h2 className="font-black text-white">WhatsApp</h2><p className="text-white/60">+{s.whatsapp}</p></a>
        <a className="rounded-lg border border-white/10 bg-white/[0.04] p-6" href={`https://instagram.com/${s.instagram}`} target="_blank"><Camera className="mb-4 text-[#ffcc00]" /><h2 className="font-black text-white">Instagram</h2><p className="text-white/60">@{s.instagram}</p></a>
        <div className="rounded-lg border border-white/10 bg-white/[0.04] p-6"><MapPin className="mb-4 text-[#ffcc00]" /><h2 className="font-black text-white">Direccion</h2><p className="text-white/60">{s.address}</p><p className="mt-2 text-white/60">{s.openingHours}</p></div>
      </div>
      <div className="mt-8 overflow-hidden rounded-lg border border-white/10 bg-[#171717] p-8">
        <div className="grid min-h-[340px] place-items-center bg-[linear-gradient(135deg,#202124,#0b0c0d)] text-center">
          <div><MapPin className="mx-auto mb-4 size-10 text-[#ffcc00]" /><p className="text-2xl font-black text-white">San Vicente, Buenos Aires</p><Button asChild className="mt-5 bg-[#ffcc00] text-black hover:bg-white"><a target="_blank" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.address)}`}>Como llegar</a></Button></div>
        </div>
      </div>
    </main>
  );
}
