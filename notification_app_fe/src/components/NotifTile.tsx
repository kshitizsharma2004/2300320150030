"use client";

import React from "react";
import {
  Box, Typography, Chip, Paper, Tooltip,
} from "@mui/material";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
import AssignmentIcon from "@mui/icons-material/Assignment";
import CelebrationIcon from "@mui/icons-material/Celebration";
import CircleIcon from "@mui/icons-material/Circle";
import { NotifItem } from "@/lib/types";

interface NotifTileProps {
  item: NotifItem;
  unread?: boolean;
  rank?: number; // optional rank badge (for priority page)
}

const CATEGORY_STYLE = {
  Placement: {
    accent:  "#1B5E20",
    bgUnread:"#F1F8E9",
    bgRead:  "#FAFAFA",
    chipColor: "success" as const,
    Icon: BusinessCenterIcon,
  },
  Result: {
    accent:  "#0D47A1",
    bgUnread:"#E8EAF6",
    bgRead:  "#FAFAFA",
    chipColor: "primary" as const,
    Icon: AssignmentIcon,
  },
  Event: {
    accent:  "#E65100",
    bgUnread:"#FFF3E0",
    bgRead:  "#FAFAFA",
    chipColor: "warning" as const,
    Icon: CelebrationIcon,
  },
};

function formatTs(ts: string): string {
  return new Date(ts.replace(" ", "T")).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function NotifTile({ item, unread = false, rank }: NotifTileProps) {
  const style = CATEGORY_STYLE[item.Type as keyof typeof CATEGORY_STYLE]
    ?? CATEGORY_STYLE.Event;
  const { Icon } = style;

  return (
    <Paper
      elevation={unread ? 2 : 0}
      variant={unread ? "elevation" : "outlined"}
      sx={{
        display: "flex",
        alignItems: "flex-start",
        gap: 1.5,
        p: 1.8,
        mb: 1.2,
        borderLeft: `5px solid ${style.accent}`,
        bgcolor: unread ? style.bgUnread : style.bgRead,
        borderRadius: 2,
        transition: "box-shadow 0.2s",
        "&:hover": { boxShadow: 4 },
        position: "relative",
      }}
    >
      {/* Category icon */}
      <Icon sx={{ color: style.accent, mt: 0.2, flexShrink: 0 }} />

      <Box flex={1} minWidth={0}>
        {/* Top row: chip + unread dot */}
        <Box display="flex" alignItems="center" gap={1} mb={0.4} flexWrap="wrap">
          <Chip label={item.Type} color={style.chipColor} size="small" />
          {unread && (
            <Tooltip title="Unread">
              <CircleIcon sx={{ fontSize: 10, color: "error.main" }} />
            </Tooltip>
          )}
        </Box>

        {/* Message */}
        <Typography
          variant="body1"
          fontWeight={unread ? 600 : 400}
          sx={{ wordBreak: "break-word", lineHeight: 1.4 }}
        >
          {item.Message}
        </Typography>

        {/* Timestamp */}
        <Typography variant="caption" color="text.secondary" mt={0.3} display="block">
          {formatTs(item.Timestamp)}
        </Typography>
      </Box>

      {/* Rank badge (priority page only) */}
      {rank !== undefined && (
        <Box
          sx={{
            position: "absolute",
            top: 8,
            right: 10,
            bgcolor: "#0D47A1",
            color: "#fff",
            borderRadius: "50%",
            width: 26,
            height: 26,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          #{rank}
        </Box>
      )}
    </Paper>
  );
}
