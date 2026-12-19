// useSession — base hook: username and login state from /v1/me (react-query)
import React from "react";
import { useQuery } from "@tanstack/react-query";

let currentUser = null;

async function fetchMe() {
  const res = await fetch("/api/v1/me", {
    credentials: "include",
    headers: { Accept: "application/json" },
  });
  if (res.status === 401) return null; // no session → null, not an error
  if (!res.ok) throw new Error("me failed");
  return res.json();
}

/** Logged-in user state ({ username }) or null */
export function useSession() {
  const q = useQuery({ queryKey: ["mz-session"], queryFn: fetchMe, retry: false, staleTime: 30_000 });
  const session = q.data ?? currentUser;
  if (session?.username) currentUser = null; // to detect revoke instantly
  if (q.data?.username) {
    currentUser = q.data;
  } else if (!q.isLoading && !q.data) {
    currentUser = null;
  }
  return currentUser;
}

/** Non-React version (for places that do not need a hook) */
export async function getSession() {
  return fetchMe();
}
