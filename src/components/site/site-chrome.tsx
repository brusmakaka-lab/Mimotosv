"use client";

import { usePathname } from "next/navigation";
import { Nav } from "@/components/site/nav";
import { WhatsappFloat } from "@/components/site/whatsapp-float";

export function SiteChrome() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin");

  if (isAdmin) return null;

  return (
    <>
      <Nav />
      <WhatsappFloat />
    </>
  );
}
