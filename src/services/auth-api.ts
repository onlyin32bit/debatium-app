import { request, handleResponse, API_BASE } from "./api-client";
export { ApiException } from "./api-client";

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

export interface LoginResponse {
  user: {
    id: string;
    fullName: string;
    username: string;
    email: string;
    avatarURL: string;
  };
}

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  return handleResponse<LoginResponse>(res);
};

export const logout = async (): Promise<{ message: string }> => {
  const res = await request("POST", "/auth/logout");
  return handleResponse<{ message: string }>(res);
};

export const register = async (
  payload: RegisterPayload,
): Promise<{ success: { message: string } }> => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};
