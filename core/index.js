// @mz/core — کلاینت HTTP کوچک با گارد مرکزی ۴۰۱
//
// چرا اینجا؟ چون همه‌ی اپ‌ها (app-one, app-two و غیره) از همین یک کلاینت
// استفاده می‌کنند؛ اگر سشن باطل شد، همه‌ی‌جا یک‌جور هدایت می‌شوند (مثلاً به login).
//
// آدرس سرویس فقط از env می‌آید (قانون: آدرس‌ها از env). هیچ ادرس ثابتی اینجا نیست.
// در Next.js این را از server-side تن‌ظیم می‌کنیم تا در مرورگر لو نرود.

const validLoginPaths = ["/v1/auth/login", "/v1/chat/stream"];

/**
 * یک کلاینت API می‌سازد.
 * @param {object} options
 * @param {string} options.serviceUrl  پایه‌ی آدرس (مثلاً از process.env)
 * @param {string} options.basePath    پیشوند مسیرِ اپ (برنامه‌نویسِ هر اپ توی خودش set می‌کند)
 * @param {(code:number, next:()=>void)=>void} options.onUnauthorized  عمل مرکزی روی ۴۰۱
 * @param {(url:string, init?:object, o?:object)=>Promise<Response>} $fetch  برای تست‌پذیری
 */
export function createServiceClient({ serviceUrl, basePath = "", onUnauthorized, $fetch = fetch }) {
  if (!serviceUrl) throw new Error("createServiceClient: serviceUrl is required (set from env)");

  const base = serviceUrl.replace(/\/+$/, ""); // بدون اسلش انتهایی

  function pathOf(url, init) {
    return basePath + (init?.query && Object.keys(init.query).length
      ? "/" + url + "?" + new URLSearchParams(init.query).toString()
      : "/" + url);
  }

  async function request(method, url, { body, query } = {}) {
    const headers = { Accept: "application/json", ...(body !== undefined ? { "Content-Type": "application/json" } : {}) };
    // credentials: "include" → کوکی sessionId را می‌فرستد (برای گارد ۴۰۱ لازم است)
    const res = await $fetch(base + pathOf(url, { query }), {
      method,
      headers,
      credentials: "include",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (res.status === 401) {
      // گارد مرکزی: هر جا ۴۰۱ بیاید، این یک‌جا اجرا می‌شود
      if (onUnauthorized) onUnauthorized(res.status, () => goLogin(basePath));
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

/** قبلاً از shared==> در نسخه‌ی نهایی، به /login برمی‌گردیم (گام ۴: اپ‌ها) */
function goLogin(basePath) {
  if (typeof window !== "undefined") {
    // آدرس login را در گام ۴ که صفحه‌ی auth را داریم تکمیل می‌کنیم
    console.warn("[mz-core] 401 — redirect to login (not yet wired)");
  }
}
