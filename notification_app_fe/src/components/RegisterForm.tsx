"use client";

import React, { useState } from "react";
import {
  Box, Paper, Typography, TextField, Button,
  Alert, CircularProgress, Divider, InputAdornment,
} from "@mui/material";
import EmailIcon from "@mui/icons-material/Email";
import PersonIcon from "@mui/icons-material/Person";
import PhoneIcon from "@mui/icons-material/Phone";
import GitHubIcon from "@mui/icons-material/GitHub";
import BadgeIcon from "@mui/icons-material/Badge";
import VpnKeyIcon from "@mui/icons-material/VpnKey";
import HowToRegIcon from "@mui/icons-material/HowToReg";
import { registerUser, RegisterPayload } from "@/lib/authService";

interface Props {
  onSuccess: () => void;
}

const EMPTY: RegisterPayload = {
  email:           "",
  name:            "",
  mobileNo:        "",
  githubUsername:  "",
  rollNo:          "",
  accessCode:      "",
};

export default function RegisterForm({ onSuccess }: Props) {
  const [form,    setForm]    = useState<RegisterPayload>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState("");
  const [done,    setDone]    = useState(false);
  const [result,  setResult]  = useState<{ clientID: string; clientSecret: string } | null>(null);

  const handleChange = (field: keyof RegisterPayload) =>
    (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = async () => {
    setError("");

    // Basic validation
    if (!form.email || !form.name || !form.mobileNo || !form.githubUsername || !form.rollNo || !form.accessCode) {
      setError("All fields are required.");
      return;
    }

    setLoading(true);
    try {
      const creds = await registerUser(form);
      setResult({ clientID: creds.clientID, clientSecret: creds.clientSecret });
      setDone(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  if (done && result) {
    return (
      <Paper elevation={3} sx={{ p: 4, borderRadius: 3, maxWidth: 480, mx: "auto" }}>
        <Box textAlign="center" mb={2}>
          <HowToRegIcon sx={{ fontSize: 48, color: "success.main" }} />
          <Typography variant="h5" fontWeight={700} mt={1}>Registered!</Typography>
          <Typography variant="body2" color="text.secondary">
            Save your credentials — you cannot retrieve them again.
          </Typography>
        </Box>

        <Alert severity="warning" sx={{ mb: 2 }}>
          ⚠️ Copy and store these credentials safely before continuing.
        </Alert>

        <Box sx={{ bgcolor: "#F3F4F6", borderRadius: 2, p: 2, fontFamily: "monospace", fontSize: 13 }}>
          <Box><strong>clientID:</strong> {result.clientID}</Box>
          <Box mt={1}><strong>clientSecret:</strong> {result.clientSecret}</Box>
        </Box>

        <Button
          fullWidth
          variant="contained"
          size="large"
          sx={{ mt: 3, borderRadius: 2, textTransform: "none", fontWeight: 700 }}
          onClick={onSuccess}
        >
          Continue to App →
        </Button>
      </Paper>
    );
  }

  const fields: Array<{
    key: keyof RegisterPayload;
    label: string;
    type?: string;
    icon: React.ReactNode;
    helper?: string;
  }> = [
    { key: "email",          label: "University Email",   icon: <EmailIcon />,  type: "email" },
    { key: "name",           label: "Full Name",          icon: <PersonIcon /> },
    { key: "mobileNo",       label: "Mobile Number",      icon: <PhoneIcon />,  type: "tel" },
    { key: "githubUsername", label: "GitHub Username",    icon: <GitHubIcon />, helper: "Only username, e.g. johndoe" },
    { key: "rollNo",         label: "Roll Number",        icon: <BadgeIcon /> },
    { key: "accessCode",     label: "Access Code",        icon: <VpnKeyIcon />, helper: "Shared via your registered email" },
  ];

  return (
    <Paper elevation={3} sx={{ p: 4, borderRadius: 3, maxWidth: 480, mx: "auto" }}>
      <Box textAlign="center" mb={3}>
        <HowToRegIcon sx={{ fontSize: 44, color: "primary.main" }} />
        <Typography variant="h5" fontWeight={700} mt={1}>Register</Typography>
        <Typography variant="body2" color="text.secondary">
          One-time registration with the evaluation server
        </Typography>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Box display="flex" flexDirection="column" gap={2}>
        {fields.map(({ key, label, type = "text", icon, helper }) => (
          <TextField
            key={key}
            label={label}
            type={type}
            value={form[key]}
            onChange={handleChange(key)}
            helperText={helper}
            size="small"
            fullWidth
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ color: "text.secondary" }}>
                  {icon}
                </InputAdornment>
              ),
            }}
          />
        ))}
      </Box>

      <Button
        fullWidth
        variant="contained"
        size="large"
        disabled={loading}
        onClick={handleSubmit}
        sx={{ mt: 3, borderRadius: 2, textTransform: "none", fontWeight: 700 }}
      >
        {loading ? <CircularProgress size={22} color="inherit" /> : "Register"}
      </Button>
    </Paper>
  );
}
