import { AdminClient } from "@/components/admin/admin-client";
import { getMotorcycles, getSettings } from "@/lib/repos";
import { cookies } from "next/headers";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const [motos, settings] = await Promise.all([getMotorcycles(), getSettings()]);
  const authenticated = (await cookies()).get("admin_session")?.value === "1";
  return <AdminClient initial={motos} initialSettings={settings} authenticated={authenticated} />;
}
