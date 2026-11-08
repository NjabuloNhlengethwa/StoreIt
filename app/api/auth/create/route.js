import supabase from "../../../config/supabaseClient";
import bcrypt from "bcryptjs";

export async function POST(request) {
  const { email, password } = await request.json();

  const normalizedEmail = email.trim().toLowerCase();

  const password_hash = await bcrypt.hash(password, 10);

  const user = {
    created_at: "2026-11-07 22:09:51.568418+00",
    username: "Njabulo",
    email: email,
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
    .single();

  return Response.json({ msg: data });
}
