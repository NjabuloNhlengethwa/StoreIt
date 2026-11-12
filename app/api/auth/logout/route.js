import supabase from "../../../config/supabaseClient";
import { cookies } from "next/headers";

export async function POST(request) {
  const cookieStore = await cookies();
  cookieStore.delete(process.env.SUPABASE_ACC_TKN_STRING);
  cookieStore.delete(process.env.SUPABASE_REFR_TKN_STRING);

  return Response.json({
    logged: true,
  });
}
