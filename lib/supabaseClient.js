import { createClient } from "@supabase/supabase-js";

export function makeClient(accessToken) {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_PUBLISHABLE_KEY,
    {
      auth: { persistSession: false, autoRefreshToken: false },
      ...(accessToken && {
        global: { headers: { Authorization: `Bearer ${accessToken}` } },
      }),
    },
  );
}

export function makeAdminClient() {
  return createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SECRET_KEY,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
