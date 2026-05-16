import { NextResponse } from "next/server";
import { siteSettings } from "@/lib/data";
import { getDb } from "@/lib/db";
import { patchLocalSettings, readLocalSettings } from "@/lib/local-store";

export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json(await readLocalSettings());
  const settings = await db.siteSettings.upsert({ where: { id: "site" }, update: {}, create: siteSettings });
  return NextResponse.json(settings);
}

export async function PATCH(request: Request) {
  const body = await request.json();
  const db = getDb();
  if (!db) return NextResponse.json(await patchLocalSettings(body));
  const settings = await db.siteSettings.upsert({ where: { id: "site" }, create: { ...siteSettings, ...body }, update: body });
  return NextResponse.json(settings);
}
