import { announcements, motorcycles, siteSettings, type Announcement, type Motorcycle } from "@/lib/data";
import { getDb } from "@/lib/db";
import { readLocalAnnouncements, readLocalMotorcycleBySlug, readLocalMotorcycles, readLocalSettings } from "@/lib/local-store";

export async function getSettings() {
  const db = getDb();
  if (!db) return readLocalSettings();
  try {
    return (await db.siteSettings.upsert({
      where: { id: "site" },
      update: {},
      create: siteSettings,
    })) as typeof siteSettings;
  } catch {
    return siteSettings;
  }
}

export async function getMotorcycles(): Promise<Motorcycle[]> {
  const db = getDb();
  if (!db) return readLocalMotorcycles();
  try {
    const rows = await db.motorcycle.findMany({ where: { published: true }, orderBy: [{ featured: "desc" }, { createdAt: "desc" }] });
    return rows as Motorcycle[];
  } catch {
    return motorcycles;
  }
}

export async function getMotorcycleBySlug(slug: string) {
  const db = getDb();
  if (db) {
    try {
      const moto = await db.motorcycle.update({ where: { slug }, data: { views: { increment: 1 } } });
      return moto as Motorcycle;
    } catch {
      const row = await db.motorcycle.findUnique({ where: { slug } }).catch(() => null);
      if (row) return row as Motorcycle;
    }
  }
  return (await readLocalMotorcycleBySlug(slug)) ?? motorcycles.find((m) => m.slug === slug) ?? null;
}

export async function getAnnouncements(scope: "home" | "catalog"): Promise<Announcement[]> {
  const db = getDb();
  if (!db) return readLocalAnnouncements(scope);
  try {
    const rows = await db.announcement.findMany({
      where: { active: true, ...(scope === "home" ? { showOnHome: true } : { showOnCatalog: true }) },
      orderBy: [{ featured: "desc" }, { order: "asc" }],
    });
    return rows as Announcement[];
  } catch {
    return announcements.filter((item) => item.active && (scope === "home" ? item.showOnHome : item.showOnCatalog));
  }
}
