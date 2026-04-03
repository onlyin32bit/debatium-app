import { request, handleResponse, setTokens, clearTokens } from "./api-client";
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
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    fullName: string;
    username: string;
    email: string;
    avatarURL: string;
  };
}

export const login = async (payload: LoginPayload): Promise<LoginResponse> => {
  const res = await fetch("http://localhost:4000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await handleResponse<LoginResponse>(res);
  setTokens(data.accessToken, data.refreshToken);
  return data;
};

export const logout = async (): Promise<{ message: string }> => {
  const res = await request("POST", "/auth/logout");
  const data = await handleResponse<{ message: string }>(res);
  clearTokens();
  return data;
};

export const register = async (
  payload: RegisterPayload,
): Promise<{ success: { message: string } }> => {
  const res = await fetch("http://localhost:4000/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};
