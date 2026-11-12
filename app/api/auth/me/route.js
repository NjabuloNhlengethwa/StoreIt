import { cookies } from "next/headers";
import { makeClient } from "@/app/config/supabaseClient";

const ACCESS_COOKIE = process.env.SUPABASE_ACC_TKN_STRING;
const REFRESH_COOKIE = process.env.SUPABASE_REFR_TKN_STRING;

const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
};

async function getProfile(client, userId) {
  const { data, error } = await client
    .from("storeit_users")
    .select("username, profile, role, max_storage")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) {
    console.error("Profile lookup failed:", error.message);
    return null;
  }

  return data;
}

export async function GET() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get(ACCESS_COOKIE)?.value;
  const refreshToken = cookieStore.get(REFRESH_COOKIE)?.value;

  if (accessToken) {
    const client = makeClient(accessToken);
    const { data, error } = await client.auth.getUser(accessToken);

    if (!error && data.user) {
      const profile = await getProfile(client, data.user.id);

      return Response.json({
        user: { id: data.user.id, email: data.user.email, profile },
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

      const authedClient = makeClient(data.session.access_token);
      const profile = await getProfile(authedClient, data.session.user.id);

      return Response.json({
        user: {
          id: data.session.user.id,
          email: data.session.user.email,
          profile,
        },
      });
    }
  }

  // 3. Both failed: clear stale cookies
  if (accessToken) cookieStore.delete(ACCESS_COOKIE);
  if (refreshToken) cookieStore.delete(REFRESH_COOKIE);

  return Response.json({ message: "Not authenticated." }, { status: 401 });
}