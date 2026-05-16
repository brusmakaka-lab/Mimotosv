import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { addLocalLead, readLocalLeads } from "@/lib/local-store";

export async function POST(request: Request) {
  const body = await request.json();
  const db = getDb();
  const message = [body.message, body.brand && `Moto: ${body.brand} ${body.model ?? ""} ${body.year ?? ""}`, body.km && `Km: ${body.km}`].filter(Boolean).join("\n");
  if (!db) return NextResponse.json(await addLocalLead({ name: body.name, phone: body.phone, message: message || "Consulta desde la web", type: body.type || "consulta", motorcycleId: body.motorcycleId || null }));
  const lead = await db.lead.create({ data: { name: body.name, phone: body.phone, message: message || "Consulta desde la web", type: body.type || "consulta", motorcycleId: body.motorcycleId || null } });
  return NextResponse.json(lead);
}

export async function GET() {
  const db = getDb();
  if (!db) return NextResponse.json(await readLocalLeads());
  return NextResponse.json(await db.lead.findMany({ orderBy: { createdAt: "desc" }, include: { motorcycle: true } }));
}
