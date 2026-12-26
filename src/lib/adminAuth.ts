import { cookies } from "next/headers";

export const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "Harsh@9675";
// SHA-256 hash of "Harsh@9675"
export const ADMIN_AUTH_TOKEN =
  process.env.ADMIN_AUTH_TOKEN ||
  "bbf30c70edfabaa2b35e7da106ad810724e4e3baebb45049a10b2990a66d55dd";

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = cookieStore.get("admin_session");
  return Boolean(session && session.value === ADMIN_AUTH_TOKEN);
}
