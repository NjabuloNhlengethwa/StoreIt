import { makeClient } from "@/app/config/supabaseClient";
import { cookies } from "next/headers";

export async function POST(request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return Response.json(
      { message: "Email and password are required." },
      { status: 400 },
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  const signInClient = makeClient();

  const { data: auth, error: authError } =
    await signInClient.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

  if (authError || !auth.session) {
    console.error("Sign in failed:", authError?.message);
    return Response.json(
      { message: "Invalid email or password!" },
      { status: 401 },
    );
  }

  const authClient = makeClient(auth.session.access_token);

  const { data: profile, error: profileError } = await authClient
    .from("storeit_users")
    .select("username, profile, role, max_storage")
    .eq("user_id", auth.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Profile lookup failed:", profileError.message);
  }

  const cookieStore = await cookies();
  const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
  };

  cookieStore.set(
    process.env.SUPABASE_ACC_TKN_STRING,
    auth.session.access_token,
    {
      ...cookieOptions,
      maxAge: auth.session.expires_in,
    },
  );
  cookieStore.set(
    process.env.SUPABASE_REFR_TKN_STRING,
    auth.session.refresh_token,
    {
      ...cookieOptions,
      maxAge: 60 * 60 * 24 * 30,
    },
  );

  return Response.json({
    user: { id: auth.user.id, email: auth.user.email, profile },
  });
}
