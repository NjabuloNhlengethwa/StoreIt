import supabase from "../../../config/supabaseClient";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";

import { useApp } from "@/app/context/AppContex";

export async function POST(request) {

    
  return Response.json({
    user: { id: data.user_id, email: auth.user.email },
  });
}
