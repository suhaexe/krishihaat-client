import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  // Same origin as the site; next.config.ts forwards /api/auth to the server
  baseURL: typeof window !== "undefined" ? window.location.origin : undefined,
});
