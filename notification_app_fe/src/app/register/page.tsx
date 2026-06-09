"use client";

import React from "react";
import { Container, Box, Typography } from "@mui/material";
import CampaignIcon from "@mui/icons-material/Campaign";
import RegisterForm from "@/components/RegisterForm";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Box textAlign="center" mb={4}>
        <CampaignIcon sx={{ fontSize: 52, color: "#0D47A1" }} />
        <Typography variant="h4" fontWeight={800} color="primary.main">
          Campus Notify
        </Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>
          Real-time campus updates — Placements, Results & Events
        </Typography>
      </Box>

      <RegisterForm onSuccess={() => router.push("/notifications")} />
    </Container>
  );
}
