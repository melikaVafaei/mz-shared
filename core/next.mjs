// @mz/core/next — a small Next.js config helper (the "withMz" wrapper).
//
// Product teams build apps that only know their own route (e.g. /app-one) and their
// own origin. When they run `npm run dev` they must NOT need the platform repo at all:
// the gateway, online-api and auth-zone live on an infra address the infra team owns.
//
// This helper wires that: in development, when the infra address is configured via
// MZ_DEV_INFRA, it proxies /api, /login and the auth-zone assets to that address.
// When it is not set, it prints a clear message and installs NO proxy (the app still
// starts and builds).
//
// In production this does nothing: routing belongs to the real ingress/gateway there.

const infra = () => process.env.MZ_DEV_INFRA;
const authAssets = () => process.env.MZ_DEV_AUTH_ASSETS || "/_next";

export function withMz(nextConfig = {}) {
  if (process.env.NODE_ENV !== "development") return nextConfig;

  const target = infra();
  if (!target) {
    console.warn(
      "\n[mz/dev-proxy] MZ_DEV_INFRA is not set — no proxy installed.\n" +
        "  The app will start and build, but /api, /login and the auth-zone assets\n" +
        "  are NOT proxied to the infra gateway. Set e.g.\n" +
        "    MZ_DEV_INFRA=http://infra.example.test\n" +
        "  (and optionally MZ_DEV_AUTH_ASSETS=/auth-static) to connect.\n"
    );
    return nextConfig;
  }

  const base = String(target).replace(/\/+$/, "");
  const assets = String(authAssets()).replace(/\/+$/, "") || "/_next";

  // basePath:false → sources match at ROOT (not under /app-one, /app-two, ...),
  // so a browser request to origin+/api/... or /login is picked up and forwarded.
  // Next appends the original query string to the destination automatically.
  const rewrites = [
    { source: "/api/:path*", destination: `${base}/api/:path*`, basePath: false },
    { source: "/login", destination: `${base}/login`, basePath: false },
    { source: `${assets}/:path*`, destination: `${base}${assets}/:path*`, basePath: false },
  ];

  const existingRewrites =
    typeof nextConfig.rewrites === "function" ? nextConfig.rewrites : Array.isArray(nextConfig.rewrites) ? nextConfig.rewrites : [];

  // Next expects rewrites as a FUNCTION (e.g. async () => ({ beforeFiles: [...] })).
  // If the app already defines rewrites, chain ours as an additional beforeFiles entry.
  const merged = async (...args) => {
    const inner = typeof nextConfig.rewrites === "function" ? await nextConfig.rewrites(...args) : [];
    const innerRows = Array.isArray(inner) ? inner : inner?.beforeFiles || [];
    return { beforeFiles: [...rewrites, ...innerRows] };
  };

  console.warn(
    `\n[mz/dev-proxy] development proxy → ${base}\n` +
      `  /api/*, /login, ${assets}/* are proxied. (from MZ_DEV_INFRA)\n`
  );

  return {
    ...nextConfig,
    rewrites: merged,
  };
}
