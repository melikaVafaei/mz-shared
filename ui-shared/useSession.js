// useSession — base hook: username and login state from /v1/me (react-query).
// Uses the central client (@mz/core) so a 401 triggers the base 401 guard
// (redirect to /login?next=...) instead of silently returning null.
import React from "react";
import { useQuery } from "@tanstack/react-query";
import { createServiceClient } from "@mz/core";

// shared client — same contract as "api" in the apps (serviceUrl from env on the server,
// NEXT_PUBLIC_SERVICE_URL in the browser). The default is RELATIVE (/api/v1): the browser
// talks to the app's own origin, and the app proxies /api to the infra gateway (via
// @mz/core/next withMz in dev, or the real ingress in prod). No hard-coded infra address.
const serviceUrl =
  typeof window === "undefined"
    ? (typeof process !== "undefined" ? process.env.SERVICE_URL : undefined)
    : (typeof process !== "undefined" ? process.env.NEXT_PUBLIC_SERVICE_URL : undefined);

let client;
function getClient() {
  if (!client) {
    client = createServiceClient({
      serviceUrl: serviceUrl || "/api/v1",
      basePath: "",
    });
  }
  return client;
}

let currentUser = null;

async function fetchMe() {
  try {
    // 401 → createServiceClient runs the central guard (goLogin)
    return await getClient().get("/me");
  } catch (e) {
    if (e?.status === 401) {
      return null; // guard already redirects; do not throw
    }
    throw e; // other network errors surface normally
  }
}

/**
 * Logged-in user state: `{ user, loading }`.
 *  - user: ({ username } | null) once the request resolves
 *  - loading: true while the first /v1/me is in flight (no session decision yet)
 * Consumers can show a busy state instead of a guessed username.
 */
export function useSession() {
  const q = useQuery({ queryKey: ["mz-session"], queryFn: fetchMe, retry: false, staleTime: 30_000 });
  const loading = q.isLoading;
  const session = q.data ?? currentUser;
  if (session?.username) currentUser = null; // to detect revoke instantly
  if (q.data?.username) {
    currentUser = q.data;
  } else if (!q.isLoading && !q.data) {
    currentUser = null;
  }
  return { user: currentUser, loading };
}

/** Non-React version (for places that do not need a hook) */
export async function getSession() {
  return fetchMe();
}
