"use client";

import Image from "next/image";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

const links = [
  ["Inicio", "/"],
  ["Catalogo", "/catalogo"],
  ["Financiacion", "/financiacion"],
  ["Permuta", "/permuta"],
  ["FAQ", "/faq"],
  ["Contacto", "/contacto"],
];

const logoSrc = "/brand/mimoto-logo-navbar.png";
const logoLightSrc = "/brand/mimoto-logo-light.png";

export function Logo() {
  return (
    <Link
      href="/"
      data-light-logo={logoLightSrc}
      className="group flex h-20 items-center justify-center rounded-[12px] border border-transparent bg-transparent px-0 opacity-100 transition duration-300 hover:border-[#ffd600]/18 md:h-28"
      aria-label="Mi Moto San Vicente"
    >
      <Image
        src={logoSrc}
        alt="Mi Moto San Vicente"
        width={980}
        height={520}
        priority
        sizes="(max-width: 640px) 148px, 210px"
        className="h-[68px] w-auto max-w-[148px] rounded-[10px] object-contain object-center opacity-100 shadow-[0_10px_26px_rgba(0,0,0,.28)] sm:max-w-[176px] md:h-[92px] md:max-w-[210px]"
      />
    </Link>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-50 border-b border-[#f6c400]/15 bg-[#030405]/88 shadow-[0_16px_44px_rgba(0,0,0,.34)] backdrop-blur-2xl"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#f6c400]/40 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 md:h-28">
        <Logo />
        <nav className="hidden items-center gap-3 text-[18px] font-bold uppercase tracking-[0.01em] text-[#f4efe4]/76 md:flex xl:gap-5 xl:text-[19px]">
          {links.map(([label, href]) => {
            const active = pathname === href;
            return (
              <Link className={`group relative rounded-full px-4 py-3 transition duration-300 hover:bg-[#ffcc00]/[0.07] hover:text-[#ffcc00] xl:px-5 ${active ? "bg-[#ffcc00]/[0.08] text-[#ffcc00]" : ""}`} href={href} key={href}>
                {label}
                <span className={`absolute inset-x-4 bottom-1.5 h-[3px] origin-left rounded-full bg-[#f6c400] shadow-[0_0_14px_rgba(246,196,0,.42)] transition-transform duration-300 xl:inset-x-5 ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
              </Link>
            );
          })}
        </nav>
        <button className="grid size-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-[#fffaf0] shadow-inner shadow-white/5 backdrop-blur transition hover:border-[#f6c400]/35 md:hidden" onClick={() => setOpen(true)} aria-label="Abrir menu">
          <Menu className="size-5" />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm md:hidden">
            <motion.aside initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 28, stiffness: 260 }} className="ml-auto h-full w-[84%] max-w-sm border-l border-white/10 bg-[#090a0c] p-5 shadow-2xl">
              <div className="mb-10 flex items-center justify-between"><Logo /><button className="grid size-10 place-items-center rounded-full border border-white/10 text-[#fffaf0]" onClick={() => setOpen(false)} aria-label="Cerrar menu"><X className="size-5" /></button></div>
              <div className="grid gap-3 text-lg font-semibold">
                {links.map(([label, href]) => {
                  const active = pathname === href;
                  return <Link onClick={() => setOpen(false)} className={`rounded-lg border px-4 py-3.5 text-[#fffaf0] transition hover:border-[#f6c400]/40 ${active ? "border-[#f6c400]/35 bg-[#f6c400]/10" : "border-white/10 bg-white/[0.03]"}`} href={href} key={href}>{label}</Link>;
                })}
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
