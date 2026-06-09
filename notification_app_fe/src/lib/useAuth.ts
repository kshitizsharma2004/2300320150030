"use client";

import { useState, useEffect, useCallback } from "react";
import { loadCreds, clearCreds, StoredCreds } from "@/lib/authService";

export type AuthStatus = "checking" | "registered" | "unregistered";

export function useAuth() {
  const [status, setStatus]   = useState<AuthStatus>("checking");
  const [creds,  setCreds]    = useState<StoredCreds | null>(null);

  const refresh = useCallback(() => {
    const stored = loadCreds();
    if (stored) {
      setCreds(stored);
      setStatus("registered");
    } else {
      setCreds(null);
      setStatus("unregistered");
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const logout = useCallback(() => {
    clearCreds();
    refresh();
  }, [refresh]);

  return { status, creds, refresh, logout };
}
