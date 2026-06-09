"use client";

import React, { useEffect, useState, type SyntheticEvent } from "react";
import {
  Container,
  Typography,
  Box,
  Paper,
  Slider,
  Alert,
  Skeleton,
  Divider,
  Stack,
  Chip,
} from "@mui/material";
import LeaderboardIcon from "@mui/icons-material/Leaderboard";
import { getAllNotifs, buildPriorityList } from "@/lib/notifService";
import { NotifItem } from "@/lib/types";
import NotifTile from "@/components/NotifTile";
import CategoryFilter from "@/components/CategoryFilter";
import EmptyState from "@/components/EmptyState";
import { useReadTracker } from "@/lib/useReadTracker";
import { useRouter, useSearchParams } from "next/navigation";

const MARKS = [5, 10, 15, 20, 25, 30].map((v) => ({
  value: v,
  label: String(v),
}));

type Status = "idle" | "loading" | "error" | "done";

export default function PriorityPage() {
  const router = useRouter();
  const params = useSearchParams();

  const topK = parseInt(params.get("k") ?? "10", 10);
  const category = params.get("type") ?? "All";

  const [ranked, setRanked] = useState<NotifItem[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [errMsg, setErrMsg] = useState("");
  const [sliderK, setSliderK] = useState(topK);

  const { isRead, markRead } = useReadTracker();

  useEffect(() => {
    setStatus("loading");

    const typeParam =
      category !== "All" ? category : undefined;

    let timer: ReturnType<typeof setTimeout>;

    getAllNotifs(typeParam)
      .then((all) => {
        const top = buildPriorityList(all, topK);

        setRanked(top);
        setStatus("done");

        timer = setTimeout(() => {
          markRead(top.map((n) => n.ID));
        }, 2000);
      })
      .catch((e: Error) => {
        setErrMsg(e.message);
        setStatus("error");
      });

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [topK, category, markRead]);

  const navigate = (updates: Record<string, string>) => {
    const sp = new URLSearchParams(params.toString());

    Object.entries(updates).forEach(([key, val]) => {
      if (val) {
        sp.set(key, val);
      } else {
        sp.delete(key);
      }
    });

    router.push(`/priority?${sp.toString()}`);
  };

  const handleSliderChange = (
    _event: Event | SyntheticEvent<Element, Event>,
    value: number | number[],
  ) => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    setSliderK(nextValue);
  };

  const handleSliderCommit = (
    _event: Event | SyntheticEvent<Element, Event>,
    value: number | number[],
  ) => {
    const nextValue = Array.isArray(value) ? value[0] : value;
    navigate({ k: String(nextValue) });
  };

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      {/* Header */}
      <Box display="flex" alignItems="center" gap={1.5} mb={3}>
        <LeaderboardIcon
          sx={{ fontSize: 34, color: "#E65100" }}
        />

        <Box>
          <Typography
            variant="h5"
            color="primary.main"
          >
            Priority Inbox
          </Typography>

          <Typography
            variant="caption"
            color="text.secondary"
          >
            Ranked by importance · Placement &gt;
            Result &gt; Event · then by recency
          </Typography>
        </Box>
      </Box>

      {/* Controls */}
      <Paper
        variant="outlined"
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 2,
        }}
      >
        <Stack spacing={3}>
          {/* Slider */}
          <Box>
            <Box
              display="flex"
              alignItems="center"
              gap={1}
              mb={1}
            >
              <Typography variant="subtitle2">
                Show Top
              </Typography>

              <Chip
                label={sliderK}
                color="primary"
                size="small"
                sx={{ fontWeight: 700 }}
              />

              <Typography variant="subtitle2">
                Notifications
              </Typography>
            </Box>

            <Slider
              value={sliderK}
              min={5}
              max={30}
              step={5}
              marks={MARKS}
              valueLabelDisplay="auto"
              onChange={handleSliderChange}
              onChangeCommitted={handleSliderCommit}
              sx={{ maxWidth: 380 }}
            />
          </Box>

          {/* Category Filter */}
          <CategoryFilter
            value={category}
            onChange={(val) =>
              navigate({
                type:
                  val === "All" ? "" : val,
                k: String(sliderK),
              })
            }
          />
        </Stack>
      </Paper>

      {/* Legend */}
      <Box
        display="flex"
        gap={1}
        mb={2}
        flexWrap="wrap"
      >
        <Chip
          label="Placement — highest priority"
          color="success"
          size="small"
        />

        <Chip
          label="Result — medium"
          color="primary"
          size="small"
        />

        <Chip
          label="Event — lowest"
          color="warning"
          size="small"
        />
      </Box>

      <Divider sx={{ mb: 2.5 }} />

      {/* Error */}
      {status === "error" && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errMsg}
        </Alert>
      )}

      {/* Loading */}
      {status === "loading" &&
        Array.from({ length: 5 }).map((_, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={72}
            sx={{
              mb: 1.2,
              borderRadius: 2,
            }}
          />
        ))}

      {/* Empty */}
      {status === "done" &&
        ranked.length === 0 && (
          <EmptyState message="No notifications match your selection." />
        )}

      {/* Ranked Notifications */}
      {status === "done" &&
        ranked.map((item, idx) => (
          <NotifTile
            key={item.ID}
            item={item}
            unread={!isRead(item.ID)}
            rank={idx + 1}
          />
        ))}
    </Container>
  );
}