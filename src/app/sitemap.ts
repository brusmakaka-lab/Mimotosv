import type { MetadataRoute } from "next";
import { getMotorcycles } from "@/lib/repos";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "https://mimotosanvicente.com";
  const motos = await getMotorcycles();
  return [
    "", "/catalogo", "/financiacion", "/permuta", "/contacto", "/faq",
    ...motos.map((m) => `/motos/${m.slug}`),
  ].map((path) => ({ url: `${base}${path}`, lastModified: new Date() }));
}
