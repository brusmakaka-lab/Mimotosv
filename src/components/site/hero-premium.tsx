"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useMotionValue, useTransform, type Variants } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { siteSettings, whatsappUrl } from "@/lib/data";
import { WhatsAppIcon } from "@/components/site/whatsapp-icon";

type Settings = typeof siteSettings;

export function HeroPremium({ settings }: { settings: Settings }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const imageX = useTransform(x, [-1, 1], [-12, 12]);
  const imageY = useTransform(y, [-1, 1], [-8, 8]);

  return (
    <section
      className="relative min-h-[100svh] overflow-hidden pt-20 md:pt-28"
      onMouseMove={(event) => {
        const rect = event.currentTarget.getBoundingClientRect();
        x.set(((event.clientX - rect.left) / rect.width - 0.5) * 2);
        y.set(((event.clientY - rect.top) / rect.height - 0.5) * 2);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.15, ease: [0.22, 1, 0.36, 1] }}
        style={{ x: imageX, y: imageY }}
        className="absolute inset-[-24px]"
      >
        <Image
          src={settings.heroImage || "/assets/hero-showroom-premium.png"}
          alt="Showroom premium de motos Mi Moto San Vicente"
          fill
          priority
          sizes="100vw"
          className="object-cover object-[70%_center] contrast-[1.08] saturate-[1.08] sm:object-[66%_center] lg:object-center"
          unoptimized={settings.heroImage?.startsWith("data:")}
        />
      </motion.div>
      {settings.heroOverlayEnabled !== false && (
        <>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_73%_42%,rgba(255,204,0,.22),transparent_24rem),radial-gradient(circle_at_83%_66%,rgba(255,204,0,.10),transparent_18rem),linear-gradient(90deg,#040506_0%,rgba(4,5,6,.96)_31%,rgba(4,5,6,.72)_55%,rgba(4,5,6,.30)_100%)]" />
          <div className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-[#08090b] via-[#08090b]/86 to-transparent" />
          <div className="absolute right-[18%] top-[27%] h-72 w-72 rounded-full bg-[#ffcc00]/12 blur-3xl" />
          <div className="absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,.035),transparent_18%,transparent_78%,rgba(255,204,0,.045))]" />
        </>
      )}
      <div className="absolute inset-0 backdrop-blur-[0.6px]" />
      <div className="relative mx-auto flex min-h-[calc(100svh-5rem)] max-w-7xl items-center px-4 py-14 sm:px-6 md:min-h-[calc(100svh-7rem)] md:py-16">
        <motion.div
          initial="hidden"
          animate="show"
          variants={{ hidden: {}, show: { transition: { staggerChildren: 0.11, delayChildren: 0.18 } } }}
          className="max-w-3xl"
        >
          <motion.div variants={fadeUp}>
            <Badge className="mb-5 border border-[#ffcc00]/40 bg-black/55 px-4 py-1.5 text-sm font-black text-[#ffcc00] shadow-[0_0_28px_rgba(255,204,0,.16)] backdrop-blur-md">
              Concesionaria de motos en San Vicente
            </Badge>
          </motion.div>
          <motion.h1 variants={fadeUp} className="max-w-[12ch] text-5xl font-black leading-[0.96] tracking-tight text-white [text-shadow:0_10px_36px_rgba(0,0,0,.72)] sm:max-w-[11ch] sm:text-7xl lg:text-[5.6rem]">
            {renderHeroTitle(settings.heroTitle)}
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 max-w-[31rem] text-base leading-7 text-white/82 sm:max-w-2xl sm:text-xl sm:leading-8">
            {settings.heroSubtitle}
          </motion.p>
          <motion.div variants={fadeUp} className="mt-9 flex flex-col gap-3 sm:flex-row">
            <motion.div whileHover={{ y: -2, scale: 1.015 }} whileTap={{ scale: 0.98 }}>
              <Button asChild size="lg" className="h-14 w-full rounded-lg bg-[#ffcc00] px-8 text-base font-black text-black shadow-[0_0_34px_rgba(255,204,0,.28)] hover:bg-white sm:w-auto">
                <Link href="/catalogo">{settings.heroPrimaryCta || "Ver catalogo"}</Link>
              </Button>
            </motion.div>
            <motion.div whileHover={{ y: -2, scale: 1.015 }} whileTap={{ scale: 0.98 }}>
              <Button asChild size="lg" variant="outline" className="h-14 w-full rounded-lg border-white/25 bg-white/[0.065] px-8 text-base font-black text-white shadow-[inset_0_1px_0_rgba(255,255,255,.10)] backdrop-blur-md hover:border-[#25D366]/60 hover:bg-[#25D366] hover:text-black sm:w-auto">
                <a target="_blank" href={whatsappUrl("Hola, quiero consultar por una moto en Mi Moto San Vicente.")}>
                  <WhatsAppIcon className="size-5" /> {settings.heroSecondaryCta || "Consultar por WhatsApp"}
                </a>
              </Button>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function renderHeroTitle(title: string) {
  const marker = "San Vicente";
  if (!title.includes(marker)) return title;
  const [before, after] = title.split(marker);

  return (
    <>
      {before}
      <span className="block text-[#ffcc00] [text-shadow:0_0_28px_rgba(255,204,0,.22)]">{marker}</span>
      {after}
    </>
  );
}

const fadeUp: Variants = {
  hidden: { y: 24, opacity: 0 },
  show: { y: 0, opacity: 1, transition: { duration: 0.72, ease: "easeOut" } },
};
