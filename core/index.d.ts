// تایپ‌ها برای استفاده‌ی برنامه‌های TypeScript از این پکیج
export interface APIClient {
  base: string;
  get<T = unknown>(url: string, opts?: { query?: Record<string, string> }): Promise<T>;
  post<T = unknown>(url: string, opts?: { query?: Record<string, string>; body?: unknown }): Promise<T>;
}

export interface CreateOptions {
  serviceUrl: string;
  basePath?: string;
  onUnauthorized?: (code: number, next: () => void) => void;
  $fetch?: typeof fetch;
}

export function createServiceClient(options: CreateOptions): APIClient;
