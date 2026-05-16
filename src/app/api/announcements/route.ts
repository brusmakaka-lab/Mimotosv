import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { deleteLocalAnnouncement, patchLocalAnnouncement, readLocalAnnouncements, upsertLocalAnnouncement } from "@/lib/local-store";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") === "home" || searchParams.get("scope") === "catalog" ? searchParams.get("scope") as "home" | "catalog" : undefined;
  const includeInactive = searchParams.get("includeInactive") === "true";
  const db = getDb();
  if (!db) return NextResponse.json(await readLocalAnnouncements(scope, includeInactive));
  const where = {
    ...(includeInactive ? {} : { active: true }),
    ...(scope === "home" ? { showOnHome: true } : scope === "catalog" ? { showOnCatalog: true } : {}),
  };
  return NextResponse.json(await db.announcement.findMany({ where, orderBy: [{ featured: "desc" }, { order: "asc" }] }));
}

export async function POST(request: Request) {
  const body = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json(await upsertLocalAnnouncement(body));
  const data = normalizeAnnouncement(body);
  const announcement = body.id
    ? await db.announcement.upsert({ where: { id: body.id }, update: data, create: { id: body.id, ...data } })
    : await db.announcement.create({ data });
  return NextResponse.json(announcement);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json(await patchLocalAnnouncement(body.id, body));
  const { id, ...data } = body;
  return NextResponse.json(await db.announcement.update({ where: { id }, data }));
}

export async function DELETE(request: Request) {
  const { id } = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json(await deleteLocalAnnouncement(id));
  await db.announcement.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

function normalizeAnnouncement(body: Record<string, unknown>) {
  return {
    title: typeof body.title === "string" ? body.title : null,
    text: typeof body.text === "string" && body.text.trim() ? body.text.trim() : "Nuevo anuncio comercial",
    image: typeof body.image === "string" ? body.image : null,
    link: typeof body.link === "string" ? body.link : null,
    icon: typeof body.icon === "string" ? body.icon : null,
    active: typeof body.active === "boolean" ? body.active : true,
    featured: typeof body.featured === "boolean" ? body.featured : false,
    showOnHome: typeof body.showOnHome === "boolean" ? body.showOnHome : true,
    showOnCatalog: typeof body.showOnCatalog === "boolean" ? body.showOnCatalog : true,
    order: Number(body.order ?? 0),
  };
}
