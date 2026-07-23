/**
 * Frontend environment configuration.
 * Values come from Next.js public env vars (see root .env.example).
 */
export const env = {
  appName: process.env.NEXT_PUBLIC_APP_NAME ?? "FlowAI Assistant",
  appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
  /** Prefer same-origin `/api/v1` so httpOnly refresh cookies work via Next rewrite. */
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "/api/v1",
} as const;
