// MzProvider — injects react-query for the base hooks; each app puts it in its own layout
"use client";
import React from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const client = new QueryClient({
  defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } },
});

export function MzProvider({ children }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
