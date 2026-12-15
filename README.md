# shared

ریپوی پکیج‌های مشترک — بدون publish تا اثبات؛ با `file:` یا workspace مصرف می‌شود.

## نقش این ریپو

- **packages/core**: لایه‌ی داده مشترک
  - `createServiceClient(name, opts)` — کلاینت یکپارچه
  - گارد ۴۰۱ مرکزی (+ ریدایرکت لاگین)
  - runtime config: `serviceUrl(name)` — آدرس فقط از env
- **packages/ui-shared**: بلوک‌های ظاهری
  - `AppFrame` با slot اختیاریِ سایدبار
  - `UserMenu` با props (بدون fetch داخلی)

## چرا جدا؟

اپ‌ها (app-one, app-two) نباید کد مشترک را کپی کنند؛
اما این پکیج هم به‌عنوان source داخل اپ‌ها نصب نمی‌شود —
با نسخه‌ی منتشرشده / workspace مصرف می‌شود.
تغییر breaking در اینجا = همه‌ی اپ‌ها متأثرند (semver + انتشار آگاهانه).
