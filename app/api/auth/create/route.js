import supabase from "../../../config/supabaseClient";
import bcrypt from "bcryptjs";

export async function POST(request) {
  const { email, password } = await request.json();

  // const normalizedEmail = email.trim().toLowerCase();

  // const password_hash = await bcrypt.hash(password, 10);

  //   const user = {
  //     username: "John",
  //     email: email,
  //     password_hash: password_hash,
  //     profile: {
  //       first_name: "John",
  //       last_name: "Doe",
  //       avatar_url: "https://api.dicebear.com/10.x/croodles/svg",
  //     },
  //     role: "USER",
  //   };

  // const { data, error } = await supabase
  //   .from("storeit_users")
  //   .insert(user)
  //   .single();

  const { data, error } = await supabase.auth.admin.createUser({
    email: email.trim().toLowerCase(),
    password,
    email_confirm: true,
  });

  if (error) {
    return Response.json({ message: error.message }, { status: 400 });
  }

  return Response.json({ msg: data.user });
}
