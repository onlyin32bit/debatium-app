import { request, handleResponse } from "./api-client";

export const getProfile = async (): Promise<Record<string, unknown>> => {
  const res = await request("GET", "/users/profile");
  return handleResponse(res);
};

export const updateProfile = async (
  payload: Record<string, unknown>,
): Promise<{ success: { message: string } }> => {
  const res = await request("PUT", "/users/profile", payload);
  return handleResponse(res);
};
