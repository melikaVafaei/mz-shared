// AppFrame — اسکلت ظاهری اپ: هدر با نام برند + اپشنال سایدبار + ناحیه‌ی محتوا
import React from "react";

/**
 * @param {object}  p
 * @param {string}  [p.brand]       متنی که در هدر نمایش داده می‌شود
 * @param {React.ReactNode} [p.sidebar]  محتوای سایدبار (هر اپ خودش می‌دهد یا نمی‌دهد)
 * @param {React.ReactNode} [p.user]     معمولاً <UserMenu/> — نمایش و خروج کاربر
 * @param {React.ReactNode} p.children   محتوای اصلی صفحه
 * @param {string}  [p.basePath]     پیشوند مسیر اپ (برای لینک داخل قاب)
 */
export function AppFrame({ brand = "mz", sidebar, user, children, basePath = "" }) {
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", fontFamily: "sans-serif" }}>
      <header style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 16px",
                       background: "#111", color: "#fff" }}>
        <a href={basePath + "/"} style={{ color: "#fff", fontWeight: 700, textDecoration: "none" }}>
          {brand}
        </a>
        <span style={{ marginLeft: "auto" }}>{user}</span>
      </header>
      <div style={{ display: "flex", flex: 1 }}>
        {sidebar ? <aside style={{ width: 220, padding: 16, borderRight: "1px solid #ddd" }}>{sidebar}</aside> : null}
        <main style={{ flex: 1, padding: 24 }}>{children}</main>
      </div>
    </div>
  );
}
