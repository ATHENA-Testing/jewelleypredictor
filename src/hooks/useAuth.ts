import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { User, Session } from "@supabase/supabase-js";

export const SUPER_ADMIN_EMAIL = "p.sridhar557@gmail.com";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  useEffect(() => {
    let disposed = false;
    let revision = 0;
    const resolveSession = async (nextSession: Session | null) => {
      const current = ++revision;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setIsAdmin(false);
      setIsSuperAdmin(false);
      setIsLoading(true);
      if (nextSession?.user) {
        const [admin, superAdmin] = await Promise.all([
          supabase.rpc("is_admin", { _user_id: nextSession.user.id }),
          supabase.rpc("is_super_admin", { _user_id: nextSession.user.id }),
        ]);
        if (disposed || current !== revision) return;
        setIsAdmin(admin.data === true);
        setIsSuperAdmin(superAdmin.data === true);
      }
      if (!disposed && current === revision) setIsLoading(false);
    };
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        // Database work must run outside the auth callback's session lock.
        setTimeout(() => { if (!disposed) void resolveSession(nextSession); }, 0);
      }
    );

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!disposed) void resolveSession(session);
    });

    return () => { disposed = true; subscription.unsubscribe(); };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
  }, []);

  return { user, session, isLoading, isAdmin: isAdmin || isSuperAdmin, isSuperAdmin, signOut };
};
