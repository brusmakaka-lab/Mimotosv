import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { deleteLocalMotorcycle, patchLocalMotorcycle, readLocalMotorcycles, slugify, upsertLocalMotorcycle } from "@/lib/local-store";

export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json(await readLocalMotorcycles(true));
  const motos = await db.motorcycle.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(motos);
}

export async function POST(request: Request) {
  const body = await request.json();
  const db = getDb();
  const data = {
    brand: body.brand || "Honda",
    model: body.model || "Wave S",
    slug: body.slug || slugify(`${body.brand || "moto"}-${body.model || "san-vicente"}-${body.year || 2026}`),
    year: Number(body.year || 2026),
    condition: body.condition || "0km",
    category: body.category || "Cub",
    engine: body.engine || "Monocilindrico 4T",
    cc: Number(body.cc || 110),
    mileage: Number(body.mileage || 0),
    price: body.price ? Number(body.price) : null,
    showPrice: body.showPrice ?? true,
    financingText: body.financingText || "Financiacion flexible con entrega inicial.",
    description: body.description || "Publicacion comercial de Mi Moto San Vicente lista para consultar por WhatsApp.",
    color: body.color || "Negro",
    transmission: body.transmission || "Manual",
    status: body.status || "disponible",
    featured: !!body.featured,
    offer: !!body.offer,
    recent: !!body.recent,
    published: body.published ?? true,
    images: body.images?.length ? body.images : ["/assets/showroom-hero.png"],
  };
  if (!db) return NextResponse.json(await upsertLocalMotorcycle({ id: body.id, ...data }));
  const moto = await db.motorcycle.upsert({ where: { slug: data.slug }, update: data, create: data });
  return NextResponse.json(moto);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json(await patchLocalMotorcycle(body.id, body));
  const { id, ...data } = body;
  const moto = await db.motorcycle.update({ where: { id }, data });
  return NextResponse.json(moto);
}

export async function DELETE(request: Request) {
  const { id } = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json(await deleteLocalMotorcycle(id));
  await db.motorcycle.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
