import { createClient } from "@supabase/supabase-js";

// Server-side admin client (service role — bypasses RLS)
// Use ONLY in Route Handlers and webhook handlers, never in client components
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  { auth: { persistSession: false } },
);

// Server-side user-scoped client (respects RLS)
// Use in Route Handlers when you want RLS enforced for the calling user
export function supabaseServer(accessToken: string) {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: { Authorization: `Bearer ${accessToken}` },
      },
      auth: { persistSession: false },
    },
  );
}
