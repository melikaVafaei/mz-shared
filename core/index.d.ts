// Typings for @mz/core used by TypeScript apps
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

// ---------- central auth (login/logout live in the platform) ----------
export interface LoginInput {
  serviceUrl?: string;    // default "/api/v1"
  username: string;
  password: string;
  $fetch?: typeof fetch;
}
export interface LogoutInput {
  serviceUrl?: string;
  $fetch?: typeof fetch;
}
export function login(input: LoginInput): Promise<{ ok: boolean; user: { username: string } }>;
export function logout(input?: LogoutInput): Promise<void>;

// ---------- createInstance (microservice pattern) ----------
export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
export type Pathname = `/${string}`;

export interface CreateInstanceInit {
  protocol?: string;            // e.g. "http:"
  domainUrl?: string;           // if omitted → relative path (central proxy)
  microAddress?: Pathname | string; // e.g. "/task-manager"
}

export interface InstanceClient {
  get<T = unknown>(pathname: Pathname, options?: Record<string, unknown>): Promise<T>;
  post<T = unknown>(pathname: Pathname, body?: unknown, options?: Record<string, unknown>): Promise<T>;
  put<T = unknown>(pathname: Pathname, body?: unknown, options?: Record<string, unknown>): Promise<T>;
  patch<T = unknown>(pathname: Pathname, body?: unknown, options?: Record<string, unknown>): Promise<T>;
  delete<T = unknown>(pathname: Pathname, options?: Record<string, unknown>): Promise<T>;
}

export function createInstance(init?: CreateInstanceInit): InstanceClient;
