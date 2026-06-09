"use client";

import { ThemeProvider, createTheme } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import React from "react";

const appTheme = createTheme({
  palette: {
    mode: "light",
    primary:    { main: "#0D47A1" },
    secondary:  { main: "#E65100" },
    success:    { main: "#2E7D32" },
    warning:    { main: "#F57F17" },
    background: { default: "#EEF2F7", paper: "#FFFFFF" },
  },
  typography: {
    fontFamily: "'Roboto', 'Helvetica', sans-serif",
    h5: { fontWeight: 700, letterSpacing: -0.5 },
    subtitle2: { fontWeight: 600 },
  },
  components: {
    MuiCard: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600 },
      },
    },
  },
});

export default function AppThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider theme={appTheme}>
      <CssBaseline />
      {children}
    </ThemeProvider>
  );
}
