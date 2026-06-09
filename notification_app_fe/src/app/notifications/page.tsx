"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Container, Typography, Box, Pagination,
  Alert, Skeleton, Divider, Badge,
} from "@mui/material";
import NotificationsIcon from "@mui/icons-material/Notifications";
import { getNotifPage } from "@/lib/notifService";
import { NotifItem } from "@/lib/types";
import NotifTile from "@/components/NotifTile";
import CategoryFilter from "@/components/CategoryFilter";
import EmptyState from "@/components/EmptyState";
import { useReadTracker } from "@/lib/useReadTracker";
import { useRouter, useSearchParams } from "next/navigation";

const PER_PAGE = 10;

type Status = "idle" | "loading" | "error" | "done";

export default function NotificationsPage() {
  const router      = useRouter();
  const params      = useSearchParams();

  const category    = params.get("type")  ?? "All";
  const page        = parseInt(params.get("page") ?? "1", 10);

  const [items,     setItems]     = useState<NotifItem[]>([]);
  const [status,    setStatus]    = useState<Status>("idle");
  const [errMsg,    setErrMsg]    = useState("");
  const [hasNext,   setHasNext]   = useState(false);

  const { isRead, markRead } = useReadTracker();
  const markTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    setStatus("loading");
    const typeParam = category !== "All" ? category : undefined;

    getNotifPage({ page, limit: PER_PAGE, category: typeParam })
      .then((data) => {
        setItems(data);
        setHasNext(data.length === PER_PAGE);
        setStatus("done");

        // Mark as read after 1.5s of viewing
        clearTimeout(markTimer.current);
        markTimer.current = setTimeout(() => {
          markRead(data.map((n) => n.ID));
        }, 1500);
      })
      .catch((e: Error) => {
        setErrMsg(e.message);
        setStatus("error");
      });

    return () => clearTimeout(markTimer.current);
  }, [category, page]);

  const navigate = (updates: Record<string, string>) => {
    const sp = new URLSearchParams(params.toString());
    Object.entries(updates).forEach(([k, v]) => {
      if (v) sp.set(k, v); else sp.delete(k);
    });
    router.push(`/notifications?${sp}`);
  };

  const unreadCount = items.filter((n) => !isRead(n.ID)).length;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>

      {/* Header */}
      <Box display="flex" alignItems="center" gap={1.5} mb={3}>
        <Badge badgeContent={unreadCount} color="error" max={99}>
          <NotificationsIcon sx={{ fontSize: 34, color: "primary.main" }} />
        </Badge>
        <Box>
          <Typography variant="h5" color="primary.main">All Notifications</Typography>
          <Typography variant="caption" color="text.secondary">
            New notifications are highlighted · {unreadCount} unread on this page
          </Typography>
        </Box>
      </Box>

      {/* Filters */}
      <Box mb={2.5}>
        <CategoryFilter
          value={category}
          onChange={(val) => navigate({ type: val === "All" ? "" : val, page: "1" })}
        />
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      {/* Error */}
      {status === "error" && (
        <Alert severity="error" sx={{ mb: 2 }}>{errMsg}</Alert>
      )}

      {/* Skeletons */}
      {status === "loading" && Array.from({ length: 6 }).map((_, i) => (
        <Skeleton key={i} variant="rounded" height={72} sx={{ mb: 1.2, borderRadius: 2 }} />
      ))}

      {/* List */}
      {status === "done" && items.length === 0 && (
        <EmptyState message="No notifications found for this filter." />
      )}

      {status === "done" && items.map((item) => (
        <NotifTile key={item.ID} item={item} unread={!isRead(item.ID)} />
      ))}

      {/* Pagination */}
      {status === "done" && items.length > 0 && (
        <Box display="flex" justifyContent="center" mt={3}>
          <Pagination
            page={page}
            count={hasNext ? page + 1 : page}
            shape="rounded"
            color="primary"
            onChange={(_, p) => navigate({ page: String(p) })}
          />
        </Box>
      )}
    </Container>
  );
}
