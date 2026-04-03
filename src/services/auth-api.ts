const API_BASE = "http://localhost:4000";

// ── Helper ──

const request = async (
  method: string,
  path: string,
  body?: unknown,
): Promise<Response> => {
  return fetch(`${API_BASE}${path}`, {
    method,
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
};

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

const handleResponse = async <T>(res: Response): Promise<T> => {
  const data = await res.json();
  if (!res.ok) {
    throw new ApiException(
      res.status,
      data.error || { code: "UNKNOWN_ERROR", message: "An unexpected error occurred." },
    );
  }
  return data as T;
};

// ── Auth ──

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  username: string;
  password: string;
  email: string;
  institution?: string;
  tournamentEntries?: unknown[];
}

export const login = async (
  payload: LoginPayload,
): Promise<{ message: string }> => {
  const res = await request("POST", "/auth/login", payload);
  return handleResponse(res);
};

export const logout = async (): Promise<{ message: string }> => {
  const res = await request("POST", "/auth/logout");
  return handleResponse(res);
};

export const register = async (
  payload: RegisterPayload,
): Promise<{ success: { message: string } }> => {
  const res = await request("POST", "/auth/register", payload);
  return handleResponse(res);
};

// ── Profile ──

export const getProfile = async (): Promise<Record<string, unknown>> => {
  const res = await request("GET", "/users/profile");
  return handleResponse(res);
};
