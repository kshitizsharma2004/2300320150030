"use client";

import React from "react";
import { Box, CircularProgress } from "@mui/material";
import { useAuth } from "@/lib/useAuth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { status } = useAuth();
  const router     = useRouter();
  const pathname   = usePathname();

  useEffect(() => {
    if (status === "unregistered" && pathname !== "/register") {
      router.replace("/register");
    }
    if (status === "registered" && pathname === "/register") {
      router.replace("/notifications");
    }
  }, [status, pathname, router]);

  if (status === "checking") {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
        <CircularProgress />
      </Box>
    );
  }

  return <>{children}</>;
}
