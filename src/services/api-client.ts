const VITE_MODE = import.meta.env.VITE_MODE;
export const API_BASE = VITE_MODE === "prod"
  ? "https://api.debatium.org"
  : "http://localhost:4000";


// ── Error Handling ──

export interface ApiError {
  code: string;
  message: string;
}

export class ApiException extends Error {
  status: number;
  code: string;

  constructor(status: number, error: ApiError) {
    super(error.message);
    this.status = status;
    this.code = error.code;
  }
}

export const handleResponse = async <T>(res: Response): Promise<T> => {
  const data = await res.json();
  if (!res.ok) {
    throw new ApiException(
      res.status,
      data.error || { code: "UNKNOWN_ERROR", message: "An unexpected error occurred." },
    );
  }
  return data as T;
};

// ── Request Helper ──

export const request = async (
  method: string,
  path: string,
  body?: unknown,
): Promise<Response> => {
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  let res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    credentials: "include",
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });

  // Auto-refresh on 401
  if (res.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      res = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        credentials: "include",
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
    }
  }

  return res;
};

async function tryRefresh(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });
    return res.ok;
  } catch {
    return false;
  }
}
