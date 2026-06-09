"use client";

import React from "react";
import { Box, Typography } from "@mui/material";
import InboxIcon from "@mui/icons-material/Inbox";

export default function EmptyState({ message = "Nothing to show" }: { message?: string }) {
  return (
    <Box textAlign="center" py={10} color="text.secondary">
      <InboxIcon sx={{ fontSize: 56, mb: 1.5, opacity: 0.4 }} />
      <Typography variant="h6" fontWeight={400}>{message}</Typography>
    </Box>
  );
}
