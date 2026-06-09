"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AppBar, Toolbar, Typography, Button, Box,
  Container, Avatar, Tooltip, IconButton, Menu,
  MenuItem, Divider,
} from "@mui/material";
import CampaignIcon from "@mui/icons-material/Campaign";
import FormatListBulletedIcon from "@mui/icons-material/FormatListBulleted";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import LogoutIcon from "@mui/icons-material/Logout";
import { useAuth } from "@/lib/useAuth";

const NAV_LINKS = [
  { href: "/notifications", label: "All Notifications", Icon: FormatListBulletedIcon },
  { href: "/priority",      label: "Priority Inbox",    Icon: TrendingUpIcon },
];

export default function TopBar() {
  const currentPath = usePathname();
  const { status, creds, logout } = useAuth();
  const [anchor, setAnchor] = React.useState<null | HTMLElement>(null);

  if (currentPath === "/register") return null; // hide nav on register page

  return (
    <AppBar position="sticky" elevation={2} sx={{ bgcolor: "#0D47A1" }}>
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ gap: 2 }}>
          {/* Logo */}
          <CampaignIcon sx={{ color: "#FFD54F" }} />
          <Typography
            variant="h6"
            sx={{ color: "#fff", fontWeight: 800, flexGrow: 1, letterSpacing: -0.3 }}
          >
            Campus Notify
          </Typography>

          {/* Nav links */}
          {status === "registered" && (
            <Box display="flex" gap={0.5}>
              {NAV_LINKS.map(({ href, label, Icon }) => {
                const active = currentPath === href;
                return (
                  <Button
                    key={href}
                    component={Link}
                    href={href}
                    startIcon={<Icon fontSize="small" />}
                    size="small"
                    sx={{
                      color: "#fff",
                      px: 1.5,
                      borderRadius: 2,
                      textTransform: "none",
                      fontWeight: active ? 700 : 400,
                      bgcolor: active ? "rgba(255,255,255,0.18)" : "transparent",
                      "&:hover": { bgcolor: "rgba(255,255,255,0.12)" },
                      display: { xs: "none", sm: "flex" },
                    }}
                  >
                    {label}
                  </Button>
                );
              })}
            </Box>
          )}

          {/* User avatar + menu */}
          {status === "registered" && creds && (
            <>
              <Tooltip title={`${creds.name} · ${creds.rollNo}`}>
                <IconButton onClick={(e) => setAnchor(e.currentTarget)} sx={{ p: 0.5 }}>
                  <Avatar sx={{ width: 32, height: 32, bgcolor: "#FFD54F", color: "#0D47A1", fontSize: 14, fontWeight: 700 }}>
                    {creds.name.charAt(0).toUpperCase()}
                  </Avatar>
                </IconButton>
              </Tooltip>

              <Menu
                anchorEl={anchor}
                open={Boolean(anchor)}
                onClose={() => setAnchor(null)}
                PaperProps={{ elevation: 3, sx: { borderRadius: 2, mt: 1, minWidth: 200 } }}
              >
                <Box px={2} py={1}>
                  <Typography variant="subtitle2" fontWeight={700}>{creds.name}</Typography>
                  <Typography variant="caption" color="text.secondary">{creds.email}</Typography>
                  <br />
                  <Typography variant="caption" color="text.secondary">Roll: {creds.rollNo}</Typography>
                </Box>
                <Divider />
                {/* Mobile nav links */}
                {NAV_LINKS.map(({ href, label, Icon }) => (
                  <MenuItem
                    key={href}
                    component={Link}
                    href={href}
                    onClick={() => setAnchor(null)}
                    sx={{ display: { sm: "none" } }}
                  >
                    <Icon fontSize="small" sx={{ mr: 1 }} /> {label}
                  </MenuItem>
                ))}
                <Divider sx={{ display: { sm: "none" } }} />
                <MenuItem onClick={() => { setAnchor(null); logout(); }} sx={{ color: "error.main" }}>
                  <LogoutIcon fontSize="small" sx={{ mr: 1 }} /> Logout
                </MenuItem>
              </Menu>
            </>
          )}
        </Toolbar>
      </Container>
    </AppBar>
  );
}
