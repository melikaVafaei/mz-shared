// UserMenu — «نام کاربر + دکمه‌ی خروج»؛ رفتار خروج را اپ‌ها به شکل callback می‌دهند
import React from "react";

/**
 * @param {object} p
 * @param {string} [p.username]  نام کاربری که در هدر نمایش داده می‌شود
 * @param {() => void} [p.onLogout]  تابعی برای اتصال به «خروج» (در گام ۴ به revoke وصل می‌شود)
 */
export function UserMenu({ username, onLogout }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
      <span style={{ background: "#2b6cb0", borderRadius: 999, padding: "2px 10px", fontSize: 13 }}>
        {username ?? "کاربر"}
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
