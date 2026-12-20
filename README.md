# @mz / shared — بیس مشترک / Shared base

این ریپو پایهٔ مشترکِ همهٔ زونها است: `@mz/core` (کلاینت + گارد مرکزی) و `@mz/ui-shared` (AppFrame / UserMenu / MzLogin / hooks).

> در real: پکیجهای `@mz/*` از رجیستری داخلی مصرف میشوند. در آزمایشگاه: `file:../shared/...` + `transpilePackages`.

## قرارداد آدرس (RELATIVE)

همهٔ زونها با **آدرس نسبی** با بکاند حرف میزنند:

- `serviceUrl` پیشفرض = `/api/v1` (نه آدرس absolute از زیرساخت).
- مرورگر همیشه با **همان origin اپ** درخواست میدهد.
- در **production**، ingress/gateway واقعی `/api` و `/login` را مسیردهی میکند.
- در **development**، اپ خودش `/api` را پروکسی میکند (بخش بعد).

چرا: دولوپرِ یک زون نباید چیزی از زیرساخت (آدرس gateway/auth) بداند یا اجرا کند.

## withMz() — پروکسی سازگار‑dev (از `@mz/core/next`)

```ts
// next.config.ts یک زون
import { withMz } from "@mz/core/next";
export default withMz({ basePath: "/app-one", assetPrefix: "/app-one", /* ... */ });
```

رفتار:

| شرط | نتیجه |
|---|---|
| `NODE_ENV !== "development"` | بدون تغییر (دروازهٔ واقعی مسیردهی میکند) |
| dev بدون `MZ_DEV_INFRA` | فقط هشدار؛ هیچ پروکسیای؛ اپ سالم build/start میشود |
| dev با `MZ_DEV_INFRA` | rewrites با `basePath:false` برای `/api/*`, `/login`, assets آدمها |

Env (فقط برای توسعه، روی ماشین دولوپر):

```
MZ_DEV_INFRA=http://infra.example.test    # آدرس زیرساخت (gateway)
MZ_DEV_AUTH_ASSETS=/auth-static           # اختیاری؛ پیشفرض /_next
```

### قانون basePath برای هر زون
هر زون باید `basePath` و `assetPrefix` خودش را داشته باشد (مثل `/app-one`). زونی که `basePath` **نداشته باشد**، asset هایش روی ریشه (`/_next`) سرو میشود و با `/_next` پروکسیِ withMz تداخل میکند.

**auth-zone** در این آزمایشگاه `basePath` ندارد (در پلتفرم است) و صفحهٔ لاگینش روی ریشه سرو میشود؛ در dev این را ازطریق پروکسیِ `/_next/:path*` به زیرساخت برمیگردانیم. در real، به تیم auth پیشنهاد میشود `assetPrefix` جدا (مثلاً `/auth-static`) بدهد و `MZ_DEV_AUTH_ASSETS` را با آن هماهنگ کند — این کار درون ریپوی auth است، نه یک زون محصول.

## گارد مرکزی 401 → refresh → /login

`createServiceClient` و `createInstance` در `@mz/core` روی ۴۰۱:
1. **یکبار** `POST {base}/auth/refresh` (single‑flight؛ درخواستهای همزمان یک refresh مشترک دارند).
2. اگر موفق → درخواست اصلی یکبار تکرار میشود.
3. اگر ناموفق → ریدایرکت مرکزی به `/login?next=<مسیر فعلی>`.

> **یادداشت endpoint:** `online-api` فعلاً `POST /auth/refresh` را پیاده نکرده (این روترها هست: `login`, `logout`, `me`, `notebooks`, microservices). بنابراین در تستِ واقعی، refresh با ۴۰۴/ناموفق رد میشود و منطق به `/login` میرود. پیادهسازی `auth/refresh` به عهدهٔ تیم بکاند/زیرساخت است — اینجا دست نزدیم.
