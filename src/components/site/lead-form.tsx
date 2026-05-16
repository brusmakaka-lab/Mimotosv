"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { whatsappUrl } from "@/lib/data";

export function LeadForm({ type = "permuta", motorcycleId, title = "Consultar" }: { type?: string; motorcycleId?: string; title?: string }) {
  const [sent, setSent] = useState(false);
  async function submit(formData: FormData) {
    const payload = Object.fromEntries(formData.entries());
    await fetch("/api/leads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...payload, type, motorcycleId }) });
    setSent(true);
    const message = `Hola, soy ${payload.name}. Quiero consultar por ${type}. ${payload.message ?? ""}`;
    window.open(whatsappUrl(message), "_blank");
  }

  return (
    <motion.form action={submit} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 rounded-lg border border-white/10 bg-white/[0.04] p-5">
      <h3 className="text-xl font-black text-white">{title}</h3>
      <div className="grid gap-2"><Label>Nombre</Label><Input name="name" required placeholder="Tu nombre" /></div>
      <div className="grid gap-2"><Label>Telefono</Label><Input name="phone" required placeholder="WhatsApp" /></div>
      {type === "permuta" && <div className="grid gap-3 sm:grid-cols-2"><Input name="brand" placeholder="Marca" /><Input name="model" placeholder="Modelo" /><Input name="year" placeholder="Ano" /><Input name="km" placeholder="Kilometros" /></div>}
      <div className="grid gap-2"><Label>Comentario</Label><Textarea name="message" placeholder="Contanos que moto estas buscando o que moto queres entregar" /></div>
      <Input name="photos" type="file" multiple className="file:text-[#ffcc00]" />
      <Button className="bg-[#ffcc00] text-black hover:bg-white"><Send className="size-4" /> Enviar y abrir WhatsApp</Button>
      {sent && <p className="text-sm text-[#ffcc00]">Consulta registrada. Te derivamos a WhatsApp para continuar la atencion.</p>}
    </motion.form>
  );
}
