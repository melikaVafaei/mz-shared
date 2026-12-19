// UserMenu — username from the backend session (useSession → /v1/me) and the central logout button
import React from "react";
import { useSession } from "./useSession.js";

/** @param {object} p @param {string} [p.username] @param {() => void} [p.onLogout] */
export function UserMenu({ username, onLogout }) {
  const { user: session, loading } = useSession();
  const name = session?.username ?? username ?? (loading ? "…" : "کاربر");

  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span style={{ background: "#2b6cb0", borderRadius: 999, padding: "2px 10px", fontSize: 13 }}>
        {name}
      </span>
      {onLogout ? (
        <button type="button" onClick={onLogout}
                style={{ border: 0, background: "#c53030", color: "#fff", cursor: "pointer",
                         borderRadius: 6, padding: "4px 10px", fontSize: 13 }}>
          خروج
        </button>
      ) : null}
    </span>
  );
}
