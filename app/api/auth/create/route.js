import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SECRET_KEY,
  { auth: { persistSession: false, autoRefreshToken: false } },
);

export async function POST(request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return Response.json(
      { message: "Email and password are required." },
      { status: 400 },
    );
  }

  const normalizedEmail = email.trim().toLowerCase();

  // 1. CREATE THE AUTH USER (SUPABASE STORES AND HASHES THE PASSWORD)
  const { data: created, error: createError } =
    await supabaseAdmin.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
    });

  if (createError) {
    return Response.json({ message: createError.message }, { status: 400 });
  }

  // 2. CREATE THE APP ROW, LINKED BY THE AUTH USER'S ID
  const user = {
    user_id: created.user.id,
    username: "Njabulo",
    profile: {
      first_name: "Njabulo",
      last_name: "Nhlengethwa",
      avatar_url: "https://api.dicebear.com/10.x/critters/svg",
    },
    role: "ADMIN",
  };

  const { data, error } = await supabaseAdmin
    .from("storeit_users")
    .insert(user)
    .select("user_id, username")
    .single();

  // 3. IF THE ROW FAILS, REMOVE THE AUTH USER SO NOTHING IS HALF-CREATED
  if (error) {
    await supabaseAdmin.auth.admin.deleteUser(created.user.id);
    return Response.json({ message: error.message }, { status: 400 });
  }

  return Response.json({ msg: data });
}