// MzLogin — the base login form (standalone, no dependency on AppFrame/react-query).
// auth-zone in the platform renders it; after login it goes to ?next= or home.
// Default service URL is RELATIVE (/api/v1) for the same reason as useSession:
// the browser talks to the app's own origin, which proxies /api to the infra gateway.
"use client";

import React from "react";

const SERVICE_URL =
  (typeof process !== "undefined" && process.env.NEXT_PUBLIC_SERVICE_URL) || "/api/v1";

// safety: next must be a relative path of this site (not // and not a full address)
const safeNext = (next) => /^\/(?!\/)/.test(next ?? "") ? next : null;

/**
 * @param {object} p @param {string} [p.brand] @param {string} [p.home] default home (default "/")
 */
export function MzLogin({ brand = "mz", home = "/" }) {
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [error, setError] = React.useState(null);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    try {
      const res = await fetch(`${SERVICE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username, password }),
      });
      if (!res.ok) throw new Error("login failed");
      const next = new URLSearchParams(window.location.search).get("next");
      const dest = safeNext(next) || home;
      window.location.href = dest;
    } catch {
      setError("نام کاربری یا رمز اشتباه است");
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#f5f5f5", fontFamily: "sans-serif" }}>
      <div style={{ background: "#fff", border: "1px solid #ddd", borderRadius: 12, padding: "28px 32px", width: 320 }}>
        <p style={{ margin: "0 0 16px", fontWeight: 700, fontSize: 18, color: "#111" }}>ورود · {brand}</p>
        <form onSubmit={onSubmit} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="نام کاربری" required
                 style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 6 }} />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="رمز" required
                 style={{ padding: "8px 10px", border: "1px solid #ccc", borderRadius: 6 }} />
          <button type="submit" style={{ padding: "9px", background: "#2b6cb0", color: "#fff", border: 0, borderRadius: 6, cursor: "pointer" }}>
            ورود
          </button>
          {error ? <p style={{ color: "#c53030", margin: 0 }}>{error}</p> : null}
        </form>
      </div>
    </div>
  );
}
