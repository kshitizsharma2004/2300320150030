/**
 * notifService.ts
 * Fetches notifications using token from authService.
 */

import { getAccessToken } from "./authService";
import { NotifItem, FetchOptions } from "./types";

const SERVER = "http://4.224.186.213/evaluation-service";

/** Fetch one page of notifications */
export async function getNotifPage(opts: FetchOptions = {}): Promise<NotifItem[]> {
  const token = await getAccessToken();

  const params = new URLSearchParams();
  if (opts.page)     params.set("page",              String(opts.page));
  if (opts.limit)    params.set("limit",             String(opts.limit));
  if (opts.category) params.set("notification_type", opts.category);

  const res = await fetch(`${SERVER}/notifications?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!res.ok) throw new Error(`Notifications fetch failed (${res.status})`);

  const json = await res.json();
  return (json.notifications ?? []) as NotifItem[];
}

/** Walk all pages and return every notification */
export async function getAllNotifs(category?: string): Promise<NotifItem[]> {
  const PAGE_LIMIT = 50;
  const result: NotifItem[] = [];
  let pg = 1;

  for (;;) {
    const batch = await getNotifPage({ page: pg, limit: PAGE_LIMIT, category });
    result.push(...batch);
    if (batch.length < PAGE_LIMIT) break;
    pg++;
  }

  return result;
}

// ── Priority ranking ──────────────────────────────────────────────────────────

const WEIGHT: Record<string, number> = {
  Placement: 3_000_000_000,
  Result:    2_000_000_000,
  Event:     1_000_000_000,
};

function calcScore(item: NotifItem): number {
  const base = WEIGHT[item.Type] ?? 0;
  const secs = new Date(item.Timestamp.replace(" ", "T")).getTime() / 1000;
  return base + secs;
}

/** Return top K notifications by priority using a min-heap */
export function buildPriorityList(items: NotifItem[], k: number): NotifItem[] {
  const heap: [number, NotifItem][] = [];

  const up = (i: number) => {
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (heap[p][0] <= heap[i][0]) break;
      [heap[p], heap[i]] = [heap[i], heap[p]];
      i = p;
    }
  };

  const down = (i: number) => {
    for (;;) {
      let s = i;
      const l = 2 * i + 1, r = l + 1;
      if (l < heap.length && heap[l][0] < heap[s][0]) s = l;
      if (r < heap.length && heap[r][0] < heap[s][0]) s = r;
      if (s === i) break;
      [heap[s], heap[i]] = [heap[i], heap[s]];
      i = s;
    }
  };

  for (const item of items) {
    const sc = calcScore(item);
    if (heap.length < k) {
      heap.push([sc, item]);
      up(heap.length - 1);
    } else if (sc > heap[0][0]) {
      heap[0] = [sc, item];
      down(0);
    }
  }

  return heap.sort((a, b) => b[0] - a[0]).map(([, item]) => item);
}
