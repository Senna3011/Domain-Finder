"use client";

import { useEffect, useState, useRef } from "react";
import { createClientBrowser } from "@/lib/supabase/browser-client";
import { UserRole } from "@/lib/auth/rbac";

interface Profile {
  role: UserRole;
}

export function useUserRole() {
  const [role, setRole] = useState<UserRole | null>(null);
  const [loading, setLoading] = useState(true);
  const supabaseRef = useRef<ReturnType<typeof createClientBrowser> | null>(null);

  useEffect(() => {
    const supabase = createClientBrowser();
    supabaseRef.current = supabase;
    let mounted = true;

    const fetchRole = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        console.log('[useUserRole] Session:', session?.user?.id, session?.user?.email);
        
        if (!session?.user) {
          console.log('[useUserRole] No session');
          if (mounted) {
            setRole(null);
            setLoading(false);
          }
          return;
        }

        const { data: profile, error } = await supabase
          .from("profiles")
          .select("role")
          .eq("id", session.user.id)
          .maybeSingle<Profile>();

        console.log('[useUserRole] Profile fetch result:', { profile, error });

        if (!mounted) return;

        if (error && error.code !== 'PGRST116') {
          console.error('[useUserRole] Profile fetch error:', error);
          setRole("PENELITI");
        } else {
          console.log('[useUserRole] Setting role:', profile?.role ?? "PENELITI");
          setRole(profile?.role ?? "PENELITI");
        }
      } catch (err) {
        console.error('[useUserRole] getRole error:', err);
        if (mounted) {
          setRole("PENELITI");
          setLoading(false);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      
      console.log('[useUserRole] Auth state change:', event, session?.user?.id);
      
      if (event === 'SIGNED_OUT' || !session?.user) {
        console.log('[useUserRole] Signed out or no session');
        setRole(null);
        setLoading(false);
        return;
      }
      
      if (session?.user) {
        console.log('[useUserRole] Session exists, fetching role');
        fetchRole();
      } else {
        console.log('[useUserRole] No session in fallback');
        setRole(null);
        setLoading(false);
      }
    });

    // Also listen for storage changes (cross-tab login)
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key?.includes('supabase.auth') && mounted) {
        console.log('[useUserRole] Storage change detected');
        fetchRole();
      }
    };
    window.addEventListener('storage', handleStorageChange);

    // Initial fetch
    fetchRole();

    return () => {
      mounted = false;
      subscription.unsubscribe();
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  return { role, loading };
}