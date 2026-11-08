import { createClient } from "@supabase/supabase-js";

const supabaseURL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKEY = process.env.SUPABASE_PUBLISHABLE_KEY;

const supabase = createClient(supabaseURL, supabaseKEY, {
  auth: { persistSession: false, autoRefreshToken: false },
});

export default supabase;
