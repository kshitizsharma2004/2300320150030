/**
 * authService.ts
 * Handles Registration and Authentication with the evaluation server.
 * Credentials are stored in localStorage so user doesn't re-register.
 */

const SERVER = "http://4.224.186.213/evaluation-service";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface RegisterPayload {
  email: string;
  name: string;
  mobileNo: string;
  githubUsername: string;
  rollNo: string;
  accessCode: string;
}

export interface StoredCreds {
  email: string;
  name: string;
  rollNo: string;
  accessCode: string;
  clientID: string;
  clientSecret: string;
}

export interface TokenData {
  access_token: string;
  expires_in: number; // unix timestamp
}

const CREDS_KEY  = "campus_notify_creds";
const TOKEN_KEY  = "campus_notify_token";
const EXPIRY_KEY = "campus_notify_expiry";

// ─── Credential helpers ───────────────────────────────────────────────────────

export function saveCreds(creds: StoredCreds): void {
  localStorage.setItem(CREDS_KEY, JSON.stringify(creds));
}

export function loadCreds(): StoredCreds | null {
  try {
    const raw = localStorage.getItem(CREDS_KEY);
    return raw ? (JSON.parse(raw) as StoredCreds) : null;
  } catch {
    return null;
  }
}

export function clearCreds(): void {
  localStorage.removeItem(CREDS_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(EXPIRY_KEY);
}

// ─── Registration ─────────────────────────────────────────────────────────────

export async function registerUser(payload: RegisterPayload): Promise<StoredCreds> {
  const res = await fetch(`${SERVER}/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = await res.json();

  if (!res.ok) {
    const msg = body?.message ?? body?.error ?? `Registration failed (${res.status})`;
    throw new Error(msg);
  }

  // Response contains clientID and clientSecret
  const creds: StoredCreds = {
    email:        body.email,
    name:         body.name,
    rollNo:       body.rollNo,
    accessCode:   body.accessCode,
    clientID:     body.clientID,
    clientSecret: body.clientSecret,
  };

  saveCreds(creds);
  return creds;
}

// ─── Authentication ───────────────────────────────────────────────────────────

export async function getAccessToken(): Promise<string> {
  // Return cached token if still valid (90s buffer)
  const cached = localStorage.getItem(TOKEN_KEY);
  const expiry = parseInt(localStorage.getItem(EXPIRY_KEY) ?? "0", 10);
  if (cached && Date.now() / 1000 < expiry - 90) return cached;

  const creds = loadCreds();
  if (!creds) throw new Error("No credentials found. Please register first.");

  const res = await fetch(`${SERVER}/auth`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email:        creds.email,
      name:         creds.name,
      rollNo:       creds.rollNo,
      accessCode:   creds.accessCode,
      clientID:     creds.clientID,
      clientSecret: creds.clientSecret,
    }),
  });

  const body = await res.json();

  if (!res.ok) {
    const msg = body?.message ?? body?.error ?? `Auth failed (${res.status})`;
    throw new Error(msg);
  }

  const token: TokenData = body;
  localStorage.setItem(TOKEN_KEY,  token.access_token);
  localStorage.setItem(EXPIRY_KEY, String(token.expires_in));

  return token.access_token;
}
