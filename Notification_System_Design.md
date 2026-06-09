# Notification Priority System Design

## Vision

Students often miss the updates that matter most because the current feed behaves like a plain, time-ordered list. A critical Placement opportunity can easily get buried beneath a long stream of low-value Event alerts. The solution is a smarter, intent-aware notification experience: a **Priority Inbox** that highlights what truly deserves attention first.

---

## Why Priority Matters

Not every notification carries the same urgency. A hiring opportunity, an exam result, or a campus event all belong to different levels of importance. To make the feed useful in real life, the system must rank notifications using two simple but powerful signals:

1. **Category weight** — Placement is more important than Result, and Result is more important than Event.
2. **Freshness** — among notifications of the same type, newer items should be preferred.

This creates a ranking that feels natural, fair, and practical for students who are trying to act quickly.

---

## Priority Scoring Model

Each notification is assigned a single score:

```text
score = category_base + unix_timestamp_seconds
```

With the following category base values:

- Placement → 3,000,000,000
- Result → 2,000,000,000
- Event → 1,000,000,000

This design ensures that **category always outweighs recency**. Even if a Placement notification is older than a Result notification, the Placement still ranks higher because its base weight is stronger. In other words, importance is preserved before freshness.

---

## Why a Min-Heap Is the Right Choice

A full sort of all notifications works, but it is expensive. Sorting every item every time costs $O(N \log N)$ time and uses $O(N)$ memory. For a live notification system, that becomes wasteful very quickly.

A **bounded min-heap of size K** is more elegant and efficient:

- the root always stores the weakest item currently in the top-K set
- every new notification is compared against that root
- only stronger items replace weaker ones
- the heap never grows beyond K items

This reduces the cost to **$O(N \log K)$** time and **$O(K)$** memory.

### Heap Behavior

```text
BoundedMinHeap(K)
  ├── push(item)    → O(log K)
  └── topK()        → returns the best K items in descending order
```

For example, with $K = 10$ and $N = 10,000$, the heap-based approach avoids unnecessary work and keeps the system responsive even as the feed grows.

---

## Handling Live Notifications

Notifications do not arrive all at once; they arrive continuously. The design should support that flow smoothly.

### Option 1: Polling

- fetch the latest page every few seconds
- compare timestamps with the last seen point
- process only new notifications through the heap
- keep the top-K set in memory between polls

This is simple and effective for a first version.

### Option 2: Event-driven Streaming

- the server pushes new notifications immediately
- the client scores each item instantly
- the heap updates in real time with $O(\log K)$ work per notification

This is the more scalable approach for long-term use because each event remains lightweight and independent of the total notification volume.

---

## Running the Code

```bash
# Run with the default top-10 ranking
npx ts-node stage1/priority_inbox.ts

# Run with a custom top-K value
npx ts-node stage1/priority_inbox.ts 15
```

Before running, make sure `CONFIG.clientId` and `CONFIG.clientSecret` are set correctly in `priority_inbox.ts`.

---

## Complexity Summary


### Interpretation

- As $N$ grows, the heap method remains much more scalable.
- The main advantage is that memory stays bounded, which is ideal for live feeds.
- For real-time use, the heap approach is significantly better than repeatedly sorting all notifications.

---

## Final Outcome

This approach transforms a noisy, flat notification feed into a focused and meaningful experience. It ensures that important updates rise to the top, less urgent items stay available but do not dominate the screen, and the system remains efficient even as data grows.
