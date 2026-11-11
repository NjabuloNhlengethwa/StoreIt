import { cookies } from "next/headers";
import { makeClient } from "@/app/config/supabaseClient";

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
    const client = makeClient(accessToken);
    const { data, error } = await client.auth.getUser();
    if (!error && data.user) {
      return Response.json({
        user: { id: data.user.id, email: data.user.email },
      });
    }
  }

  if (refreshToken) {
    const refreshClient = makeClient();
    const { data, error } = await refreshClient.auth.refreshSession({
      refresh_token: refreshToken,
    });

    if (!error && data.session) {
      cookieStore.set(ACCESS_COOKIE, data.session.access_token, {
        ...cookieOptions,
        maxAge: data.session.expires_in,
      });
      cookieStore.set(REFRESH_COOKIE, data.session.refresh_token, {
        ...cookieOptions,
        maxAge: 60 * 60 * 24 * 30,
      });
      return Response.json({
        user: {
          id: data.session.user.id,
          email: data.session.user.email,
        },
      });
    }
  }

  if (accessToken) cookieStore.delete(ACCESS_COOKIE);
  if (refreshToken) cookieStore.delete(REFRESH_COOKIE);
  
  return Response.json({ message: "Not authenticated." }, { status: 401 });
}
