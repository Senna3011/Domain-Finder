"use client";

import { useEffect, useState } from "react";
import { createClientBrowser } from "@/lib/supabase/browser-client";
import { UserRole } from "@/lib/auth/rbac";

export function useUserRole() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClientBrowser();

    const getRole = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session?.user) {
          setRole(null);
          setLoading(false);
          return;
        }

        const { data: profile } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .single();

        setRole((profile?.role as UserRole) ?? "PENELITI");
      } catch {
        setRole("PENELITI");
      } finally {
        setLoading(false);
      }
    };

    getRole();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        setRole(null);
        setLoading(false);
        return;
      }
      getRole();
    });

    return () => subscription.unsubscribe();
  }, []);

  return { role, loading };
}