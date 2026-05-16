"use client";

import { useMemo, useState } from "react";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { formatPrice, whatsappUrl } from "@/lib/data";

export function FinanceCalculator() {
  const [price, setPrice] = useState(2800000);
  const [down, setDown] = useState(800000);
  const [months, setMonths] = useState(12);
  const cuota = useMemo(() => Math.max(0, (price - down) * 1.42 / months), [price, down, months]);
  const first = (value: number | readonly number[]) => Array.isArray(value) ? value[0] : value;
  return (
    <div className="rounded-lg border border-[#ffcc00]/25 bg-[#151515] p-5">
      <div className="grid gap-6">
        <div><p className="mb-3 text-sm text-white/60">Valor de la moto</p><Slider value={[price]} min={1200000} max={6500000} step={50000} onValueChange={(v) => setPrice(first(v))} /><p className="mt-2 font-black text-white">{formatPrice(price)}</p></div>
        <div><p className="mb-3 text-sm text-white/60">Entrega inicial</p><Slider value={[down]} min={200000} max={price - 200000} step={50000} onValueChange={(v) => setDown(first(v))} /><p className="mt-2 font-black text-white">{formatPrice(down)}</p></div>
        <div><p className="mb-3 text-sm text-white/60">Cuotas</p><Slider value={[months]} min={3} max={24} step={3} onValueChange={(v) => setMonths(first(v))} /><p className="mt-2 font-black text-white">{months} cuotas</p></div>
      </div>
      <div className="mt-6 rounded-md bg-black p-4">
        <p className="text-sm text-white/60">Cuota orientativa</p>
        <p className="text-4xl font-black text-[#ffcc00]">{formatPrice(Math.round(cuota))}</p>
        <p className="mt-2 text-xs text-white/50">Simulacion orientativa. La financiacion final se confirma por WhatsApp segun perfil y disponibilidad.</p>
      </div>
      <Button asChild className="mt-5 w-full bg-[#ffcc00] text-black hover:bg-white"><a target="_blank" href={whatsappUrl(`Hola, quiero simular financiacion con entrega de ${formatPrice(down)} y ${months} cuotas.`)}>Consultar financiacion</a></Button>
    </div>
  );
}
