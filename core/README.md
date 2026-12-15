# @mz/core

کلاینت API مشترک با گارد مرکزی ۴۰۱ و پیکربندی آدرس از env.

```ts
import { createServiceClient } from "@mz/core";

export const api = createServiceClient({
  serviceUrl: process.env.SERVICE_URL!, // ← فقط از env
  basePath: "/app-one",                 // ← پیشوند خود اپ
  onUnauthorized: (code, next) => { /* redirect به login */ },
});
```
