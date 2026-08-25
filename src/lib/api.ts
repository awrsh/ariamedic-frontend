const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001/api";

export const TOKEN_KEY = "medical-aria-token";

export class ApiError extends Error {
  status: number;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export function getToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (typeof window === "undefined") return;
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

export async function api<T>(
  path: string,
  options: {
    method?: string;
    body?: unknown;
    token?: string | null;
    auth?: boolean;
  } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (options.body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  const token = options.auth === false ? null : (options.token ?? getToken());
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method: options.method ?? "GET",
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const raw =
      data && typeof data === "object" && "message" in data
        ? (data as { message: unknown }).message
        : null;
    const message = Array.isArray(raw)
      ? raw.join("، ")
      : raw
        ? String(raw)
        : `Request failed (${response.status})`;
    throw new ApiError(message, response.status, data);
  }
  return data as T;
}

export type AuthUser = {
  id: string;
  phone: string;
  name: string;
  email: string | null;
  role: "USER" | "ADMIN" | "SUPPORT" | "ACCOUNTANT";
  permissions?: string[];
  isActive: boolean;
  createdAt?: string;
};

export type AuthTokens = {
  accessToken: string;
  isNewUser: boolean;
  user: AuthUser;
};
