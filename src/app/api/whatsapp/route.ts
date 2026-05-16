import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";

export async function POST(request: Request) {
  const { motorcycleId } = await request.json();
  const db = getDb();
  if (db && motorcycleId) await db.motorcycle.update({ where: { id: motorcycleId }, data: { whatsappClicks: { increment: 1 } } }).catch(() => null);
  return NextResponse.json({ ok: true });
}
