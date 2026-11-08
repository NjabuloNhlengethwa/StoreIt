import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import supabase from "@/app/config/supabaseClient";

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(
    process.env.SUPABASE_ACC_TKN_STRING,
  )?.value;
  const refreshToken = cookieStore.get(
    process.env.SUPABASE_REFR_TKN_STRING,
  )?.value;

  if (accessToken) {
    const { data, error } = await supabase.auth.getUser(accessToken);
    if (!error && data.user) {
      return Response.json({
        user: { id: data.user.id, email: data.user.email },
      });
    }
  }

  if (refreshToken) {
    const { data, error } = await supabase.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (!error && data.session) {
      cookieStore.set(
        process.env.SUPABASE_ACC_TKN_STRING,
        data.session.access_token,
        {
          ...cookieOptions,
          maxAge: data.session.expires_in,
        },
      );
      cookieStore.set(
        process.env.SUPABASE_REFR_TKN_STRING,
        data.session.refresh_token,
        {
          ...cookieOptions,
          maxAge: 60 * 60 * 24 * 30,
        },
      );
      return Response.json({
        user: { id: data.user.id, email: data.user.email },
      });
    }
  }

  return Response.json({ message: "Not authenticated." }, { status: 401 });
}
