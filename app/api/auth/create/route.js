import supabase from "../../../config/supabaseClient";
import bcrypt from "bcryptjs";

export async function POST(request) {
  const { email, password } = await request.json();

  const normalizedEmail = email.trim().toLowerCase();

  const { data: created, error: createError } =
    await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
    });

  if (createError) {
    return Response.json({ message: createError.message }, { status: 400 });
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = {
    user_id: created.user.id,
    username: "Njabulo",
    email: normalizedEmail,
    password_hash: password_hash,
    profile: {
      first_name: "Njabulo",
      last_name: "Nhlengethwa",
      avatar_url: "https://api.dicebear.com/10.x/critters/svg",
    },
    role: "ADMIN",
  };

  const { data, error } = await supabase
    .from("storeit_users")
    .insert(user)
    .select("user_id, email")
    .single();

  if (error) {
    await supabase.auth.admin.deleteUser(created.user.id);
    return Response.json({ message: error.message }, { status: 400 });
  }

  return Response.json({ msg: data });
}
