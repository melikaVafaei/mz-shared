// AppFrame — visual shell: header + base default sidebar + content.
// An app can provide its own sidebar or disable it with sidebar={null}.
// After logout the base guard sends it to /login?next=current-path.
"use client";
import React from "react";
import { useSession } from "./useSession.js";
import { useMzEvent } from "./useMzEvent.js";
import { UserMenu } from "./UserMenu.jsx";
import { logout } from "@mz/core";

/** Base default sidebar — links to the zones */
function BaseSidebar({ basePath }) {
  return (
    <aside style={{ width: 220, padding: 16, borderRight: "1px solid #ddd" }}>
      <p style={{ margin: "0 0 12px", fontWeight: 700, color: "#111" }}>پلتفرم</p>
      <nav style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <a href="/app-one" style={{ color: "#2b6cb0", textDecoration: "none" }}>اپ یک</a>
        <a href="/app-two" style={{ color: "#2b6cb0", textDecoration: "none" }}>اپ دو</a>
        <a href={basePath + "/"} style={{ color: "#2b6cb0", textDecoration: "none" }}>خانه</a>
      </nav>
    </aside>
  );
}

/**
 * @param {object} p @param {string} [p.brand] @param {React.ReactNode} [p.sidebar]
 * @param {boolean} [p.noSidebar] @param {React.ReactNode} [p.user]
 * @param {React.ReactNode} p.children @param {string} [p.basePath]
 */
export function AppFrame({ brand = "mz", sidebar, noSidebar, user, onLogout, children, basePath = "" }) {
  const session = useSession();
  const greet = useMzEvent("greeting"); // child→parent: app message shown in the base header
  // central logout: after the cookie is cleared, return to the current path (with ?next=)
  const handleLogout = async () => {
    await logout();
    window.location.href = "/login?next=" + encodeURIComponent(window.location.pathname + window.location.search);
  };
  onLogout = onLogout ?? handleLogout;
  const headerUser = user ?? <UserMenu username={session?.username} onLogout={onLogout} />;
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px",
                       background: "#111", color: "#fff" }}>
        <a href={basePath + "/"} style={{ color: "#fff", fontWeight: 700, textDecoration: "none" }}>
          {brand}
        </a>
        {greet.payload ? (
          <span style={{ background: "#2f855a", borderRadius: 999, padding: "2px 10px", fontSize: 13 }}>
            📨 {greet.payload.from}: {greet.payload.msg}
          </span>
        ) : null}
        <span style={{ marginLeft: "auto" }}>{headerUser}</span>
      </header>
      <div style={{ display: "flex", flex: 1 }}>
        {!noSidebar ? (sidebar || <BaseSidebar basePath={basePath} />) : null}
        <main style={{ flex: 1, padding: 24 }}>{children}</main>
      </div>
    </div>
  );
}
