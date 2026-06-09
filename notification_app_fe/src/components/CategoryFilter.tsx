"use client";

import React from "react";
import { ToggleButtonGroup, ToggleButton, Box, Typography } from "@mui/material";

const CATEGORIES = ["All", "Placement", "Result", "Event"] as const;

interface CategoryFilterProps {
  value: string;
  onChange: (val: string) => void;
}

export default function CategoryFilter({ value, onChange }: CategoryFilterProps) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block" mb={0.5}>
        Filter by type
      </Typography>
      <ToggleButtonGroup
        exclusive
        size="small"
        value={value}
        onChange={(_, v) => v && onChange(v)}
        color="primary"
      >
        {CATEGORIES.map((cat) => (
          <ToggleButton key={cat} value={cat} sx={{ px: 2, textTransform: "none", fontWeight: 600 }}>
            {cat}
          </ToggleButton>
        ))}
      </ToggleButtonGroup>
    </Box>
  );
}
