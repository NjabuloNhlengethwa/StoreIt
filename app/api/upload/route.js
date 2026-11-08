import supabase from "../../../config/supabaseClient";
import { cookies } from "next/headers";

export async function POST() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("sb-access-token")?.value;

  // if (accessToken) {
  //   await supabase.auth.admin.signOut(accessToken).catch(() => {});
  // }

  // cookieStore.delete("sb-access-token");
  // cookieStore.delete("sb-refresh-token");

  return Response.json({ ok: true });
}
