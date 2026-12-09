"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getCurrentSession,
  SMENET_AUTH_CHANGED_EVENT,
} from "./service";
import type { AuthSession } from "./types";

export function useAuthSession(): {
  session: AuthSession | null;
  loading: boolean;
  refresh: () => Promise<void>;
} {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const current = await getCurrentSession();
    setSession(current);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    const sync = async () => {
      const current = await getCurrentSession();
      if (active) {
        setSession(current);
        setLoading(false);
      }
    };

    void sync();

    const handleChange = () => {
      void sync();
    };

    window.addEventListener(SMENET_AUTH_CHANGED_EVENT, handleChange);
    window.addEventListener("storage", handleChange);
    return () => {
      active = false;
      window.removeEventListener(SMENET_AUTH_CHANGED_EVENT, handleChange);
      window.removeEventListener("storage", handleChange);
    };
  }, []);

  return { session, loading, refresh: load };
}
