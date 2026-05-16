import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const password = typeof body.password === "string" ? body.password : "";
  const configuredPassword = process.env.ADMIN_PASSWORD;
  const isDevelopment = process.env.NODE_ENV !== "production";
  const expected = configuredPassword || (isDevelopment ? "admin123" : "");

  if (!expected) {
    return NextResponse.json(
      { ok: false, error: "ADMIN_PASSWORD no esta configurada.", passwordConfigured: false },
      { status: 500 },
    );
  }

  if (password !== expected) {
    return NextResponse.json(
      { ok: false, error: "Clave incorrecta.", passwordConfigured: Boolean(configuredPassword), status: 401 },
      { status: 401 },
    );
  }

  const res = NextResponse.json({ ok: true, passwordConfigured: Boolean(configuredPassword) });
  res.cookies.set("admin_session", "1", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 8,
    path: "/",
  });
  return res;
}
