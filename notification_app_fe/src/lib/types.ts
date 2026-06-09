// Shared type definitions across the app

export type NotifCategory = "Placement" | "Result" | "Event";

export interface NotifItem {
  ID: string;
  Type: NotifCategory;
  Message: string;
  Timestamp: string; // "YYYY-MM-DD HH:mm:ss"
}

export interface FetchOptions {
  page?: number;
  limit?: number;
  category?: string;
}
