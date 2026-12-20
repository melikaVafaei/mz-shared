// @mz/core — shared HTTP client with a central 401 guard.
// All apps use this client; the address only comes from env.
//
// 401 handling: try ONE session refresh (single-flight, shared across all calls),
// then retry the original request once; if that fails, run the central guard
// (redirect to /login?next=...).

/** POST {base}/auth/refresh — single-flight: concurrent 401s share one refresh. */
let refreshPromise = null;
async function refreshOnce(base, $fetch) {
  if (refreshPromise) return refreshPromise;
  refreshPromise = $fetch(`${base.replace(/\/+$/, "")}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
  })
    .then((r) => r.ok)
    .catch(() => false)
    .finally(() => { refreshPromise = null; });
  return refreshPromise;
}

/** API client with a central guard. On 401: refresh once, retry once, else central guard. */
export function createServiceClient({ serviceUrl, basePath = "", onUnauthorized, $fetch = fetch }) {
  if (!serviceUrl) throw new Error("createServiceClient: serviceUrl is required (set from env)");

  const base = serviceUrl.replace(/\/+$/, ""); // strip trailing slash

  function pathOf(url, init) {
    const clean = "/" + String(url).replace(/^\/+/, "");
    const qs = init?.query && Object.keys(init.query).length
      ? "?" + new URLSearchParams(init.query).toString()
      : "";
    return basePath + clean + qs;
  }

  async function request(method, url, { body, query } = {}, retry = false) {
    const headers = { Accept: "application/json", ...(body !== undefined ? { "Content-Type": "application/json" } : {}) };
    const res = await $fetch(base + pathOf(url, { query }), {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (res.status === 401) {
      // one refresh attempt (single-flight), then retry the request once
      if (!retry && (await refreshOnce(base, $fetch))) {
        return request(method, url, { body, query }, true);
      }
      // central guard: any 401 is handled in one place (base default; app can override)
      if (onUnauthorized) onUnauthorized(res.status, () => goLogin(basePath));
      else goLogin(basePath);
      throw { status: 401, message: "unauthorized" };
    }
    if (!res.ok) throw { status: res.status, message: "request failed" };

    return res.json();
  }

  return {
    get: (url, opts) => request("GET", url, opts),
    post: (url, opts) => request("POST", url, opts),
    base,
  };
}

/** Central login/logout (in the platform). Apps only call these. */
export async function login({ serviceUrl = "/api/v1", username, password, $fetch = fetch } = {}) {
  const res = await $fetch(`${serviceUrl.replace(/\/+$/, "")}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ username, password }),
  });
  if (!res.ok) throw new Error("login failed");
  return res.json();
}

export async function logout({ serviceUrl = "/api/v1", $fetch = fetch } = {}) {
  try {
    await $fetch(`${serviceUrl.replace(/\/+$/, "")}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } finally {
    // even if the server does not respond, clear the cookie locally so logout is definitive
    if (typeof document !== "undefined") {
      document.cookie = "sessionId=; Max-Age=0; Path=/";
    }
  }
}

/** Central 401 guard: go to /login and keep the current path in ?next= */
function goLogin(basePath) {
  if (typeof window !== "undefined") {
    const next = encodeURIComponent(window.location.pathname + window.location.search);
    window.location.href = "/login?next=" + next;
  }
}

// createInstance — the company's microservice pattern: each project defines its own services.
// No domainUrl given → relative address → the central gateway routes to that service's backend.

const ENV = typeof process !== "undefined" ? process.env ?? {} : {};

/** A microservice client; microAddress required, domainUrl optional. */
export function createInstance({
  protocol = ENV.PROTOCOL ?? "http:",
  domainUrl,
  microAddress = "/",
} = {}) {
  const micro = "/" + String(microAddress).replace(/^\/+/, "");
  let prefix = micro;
  if (domainUrl) {
    const proto = /^https?:$/.test(protocol) ? protocol : protocol.replace(/:$/, "") + ":";
    if (/^https?:\/\//.test(domainUrl)) prefix = domainUrl + micro; // full address already includes proto
    else prefix = `${proto}//${domainUrl}${micro}`;
  }

  async function request(method, pathname, bodyOrOpts, retry = false) {
    let opts = {};
    let body;
    if (arguments.length > 2) {
      if (bodyOrOpts !== null && typeof bodyOrOpts === "object" && !Array.isArray(bodyOrOpts) && ("params" in bodyOrOpts || "headers" in bodyOrOpts || "body" in bodyOrOpts)) opts = bodyOrOpts;
      else body = bodyOrOpts;
    }
    const qs = opts.params ? "?" + new URLSearchParams(opts.params).toString() : "";
    const path = "/" + String(pathname).replace(/^\/+/, "");
    const url = prefix + path + qs;

    const headers = { "Content-Type": "application/json", ...(opts.headers ?? {}) };
    const init = {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    };
    const res = await fetch(url, init);

    if (res.status === 401) {
      if (!retry && (await refreshOnce(prefix, fetch))) {
        return request(method, pathname, bodyOrOpts, true);
      }
      goLogin(micro);
    }
    if (!res.ok && !(res.status === 401)) throw { status: res.status, message: "request failed" };
    return res.json();
  }

  return {
    get: (pathname, options) => request("GET", pathname, options),
    post: (pathname, body, options) => request("POST", pathname, body, options),
    put: (pathname, body, options) => request("PUT", pathname, body, options),
    patch: (pathname, body, options) => request("PATCH", pathname, body, options),
    delete: (pathname, options) => request("DELETE", pathname, options),
  };
}

// bus — base↔zone communication without shared live memory: "store and re-read".
// emit → stores in sessionStorage + BroadcastChannel; on → listens in the same and other tabs.

const chan = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("mz-bus") : null;
const listeners = new Map();

if (chan) {
  chan.onmessage = (e) => {
    const { type, payload } = e.data ?? {};
    if (type) emit(type, payload, true); // local dispatch without re-sending to the channel
  };
}

function emit(type, payload, fromChannel) {
  const data = payload ?? {};
  try {
    if (!fromChannel) sessionStorage.setItem(`mz:${type}`, JSON.stringify(data));
    if (chan && !fromChannel) chan.postMessage({ type, payload: data });
  } catch {}
  const set = listeners.get(type);
  if (set) for (const cb of [...set]) {
    try { cb(data); } catch {}
  }
}
function on(type, cb) {
  if (!listeners.has(type)) listeners.set(type, new Set());
  listeners.get(type).add(cb);
  return () => listeners.get(type)?.delete(cb);
}
function read(type) {
  try {
    const raw = sessionStorage.getItem(`mz:${type}`);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

export const bus = {
  emit,
  on,
  read,
};

