"use client";

import { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
);

export function useAuth({ redirectIfUnauthenticated = true } = {}) {
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // 1. Get the current session immediately
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setToken(session.access_token);
        setUserId(session.user.id);
      } else if (redirectIfUnauthenticated) {
        router.replace("/login");
      }
      setLoading(false);
    });

    // 2. Keep token fresh — Supabase auto-refreshes it, we just listen
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setToken(session.access_token);
        setUserId(session.user.id);
      } else {
        setToken(null);
        setUserId(null);
        if (redirectIfUnauthenticated) router.replace("/login");
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signOut() {
    await supabase.auth.signOut();
    router.replace("/login");
  }

  return { token, userId, loading, signOut };
}
