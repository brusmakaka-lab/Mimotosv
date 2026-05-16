import { PrismaClient } from "@prisma/client";
import { announcements, motorcycles, siteSettings } from "../src/lib/data";

const prisma = new PrismaClient();

async function main() {
  await prisma.siteSettings.upsert({ where: { id: "site" }, update: siteSettings, create: siteSettings });
  for (const announcement of announcements) {
    const data = {
      title: announcement.title,
      text: announcement.text,
      image: announcement.image,
      link: announcement.link,
      icon: announcement.icon,
      active: announcement.active,
      featured: announcement.featured,
      showOnHome: announcement.showOnHome,
      showOnCatalog: announcement.showOnCatalog,
      order: announcement.order,
    };
    await prisma.announcement.upsert({ where: { id: announcement.id }, update: data, create: { id: announcement.id, ...data } });
  }
  for (const moto of motorcycles) {
    const data = {
      brand: moto.brand,
      model: moto.model,
      slug: moto.slug,
      year: moto.year,
      condition: moto.condition,
      category: moto.category,
      engine: moto.engine,
      cc: moto.cc,
      mileage: moto.mileage,
      price: moto.price,
      showPrice: moto.showPrice,
      financingText: moto.financingText,
      description: moto.description,
      color: moto.color,
      transmission: moto.transmission,
      status: moto.status,
      featured: moto.featured,
      offer: moto.offer,
      recent: moto.recent,
      published: moto.published,
      images: moto.images,
      whatsappClicks: moto.whatsappClicks,
      views: moto.views,
    };
    await prisma.motorcycle.upsert({ where: { slug: data.slug }, update: data, create: data });
  }
}

main().finally(async () => prisma.$disconnect());
