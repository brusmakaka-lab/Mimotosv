"use client";

import { motion } from "framer-motion";
import { whatsappUrl } from "@/lib/data";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

export function WhatsappFloat() {
  return (
    <motion.a
      href={whatsappUrl("Hola, vi la web de Mi Moto San Vicente y quiero consultar disponibilidad.")}
      target="_blank"
      initial={{ opacity: 0, y: 18, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ y: -3, scale: 1.05 }}
      whileTap={{ scale: 0.97 }}
      className="group fixed bottom-5 right-4 z-50 grid size-14 place-items-center rounded-full border border-white/15 bg-[#25D366] text-black shadow-[0_18px_46px_rgba(0,0,0,.46),0_0_34px_rgba(37,211,102,.30)] md:bottom-7 md:right-8 md:size-15"
      aria-label="WhatsApp"
    >
      <span className="absolute inset-0 -z-10 rounded-full bg-[#25D366]/40 blur-xl transition group-hover:bg-[#25D366]/65" />
      <motion.span
        className="absolute inset-0 rounded-full"
        animate={{ boxShadow: ["0 0 0 0 rgba(37,211,102,.32)", "0 0 0 11px rgba(37,211,102,0)"] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut" }}
      />
      <WhatsAppIcon className="size-7" />
      <span className="pointer-events-none absolute bottom-full right-0 mb-3 hidden rounded-md border border-white/10 bg-[#08090b]/90 px-3 py-2 text-xs font-bold text-white opacity-0 shadow-xl backdrop-blur transition group-hover:opacity-100 md:block">
        WhatsApp
      </span>
    </motion.a>
  );
}
