import supabase from "../../../config/supabaseClient";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

export async function POST(request) {
  const { email, password } = await request.json();

  const normalizedEmail = email.trim().toLowerCase();

  const { data, error } = await supabase
    .from("storeit_users")
    .select("user_id, password_hash")
    .eq("email", normalizedEmail)
    .maybeSingle();

  if (error) {
    return Response.json(
      { message: "Could not check email." },
      { status: 500 },
    );
  }

  if (!data) {
    return Response.json(
      { message: "Invalid email or password!" },
      { status: 401 },
    );
  }

  const isMatch = await bcrypt.compare(password, data.password_hash);

  if (!isMatch) {
    return Response.json(
      { message: "Invalid email or password!" },
      { status: 401 },
    );
  }

  const signInClient = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
  );

  let { data: auth, error: authError } =
    await signInClient.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });

  if (authError) {
    const { error: createError } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
    });

    if (createError) {
      console.error("Create auth user failed:", createError.message);
    }

    ({ data: auth, error: authError } =
      await signInClient.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      }));
  }

  if (authError || !auth.session) {
    console.error("Sign in failed:", authError?.message);
    return Response.json(
      { message: "Could not log in, please try again." },
      { status: 500 },
    );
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
    user: { id: data.user_id, email: auth.user.email },
  });
}
