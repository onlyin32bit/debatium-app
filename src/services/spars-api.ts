import { request, handleResponse } from "./api-client";

export interface InviteEntry {
  email?: string;
  username?: string;
}

export interface CreateSparPayload {
  name: string;
  time: string;
  rule: string;
  role: string;
  expectedDebaterLevel: string;
  expectedJudgeLevel?: string;
  motion?: string;
  invites?: InviteEntry[];
}

export const createSpar = async (
  payload: CreateSparPayload,
): Promise<{ message: string; sparId: string }> => {
  const res = await request("POST", "/spars/", payload);
  return handleResponse(res);
};

export interface UpdateSparPayload {
  sparId: string;
  name: string;
  time: string;
  expectedDebaterLevel: string;
  expectedJudgeLevel?: string;
  motion?: string;
}

export const updateSpar = async (
  payload: UpdateSparPayload,
): Promise<{ message: string }> => {
  const res = await request("PUT", "/spars/", payload);
  return handleResponse(res);
};

export const getAvailableSpars = async (): Promise<Record<string, unknown>[]> => {
  const res = await request("GET", "/spars/");
  return handleResponse(res);
};

export const getMySpars = async (): Promise<Record<string, unknown>[]> => {
  const res = await request("GET", "/spars/me");
  return handleResponse(res);
};

export const getSparHistory = async (): Promise<Record<string, unknown>[]> => {
  const res = await request("GET", "/spars/me/history");
  return handleResponse(res);
};

export const requestJoinSpar = async (
  sparId: string,
  role: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/request", { sparId, role });
  return handleResponse(res);
};

export const inviteUserToSpar = async (
  sparId: string,
  userId: string,
  role: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/invite", { sparId, userId, role });
  return handleResponse(res);
};

export const startMatching = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/matching", { sparId });
  return handleResponse(res);
};

export const cancelMatching = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/cancel-matching", { sparId });
  return handleResponse(res);
};

export const acceptSparRequest = async (
  sparId: string,
  targetUserId?: string,
): Promise<{ message: string }> => {
  const payload: Record<string, string> = { sparId };
  if (targetUserId) payload.targetUserId = targetUserId;
  const res = await request("POST", "/spars/accept", payload);
  return handleResponse(res);
};

export const declineSparRequest = async (
  sparId: string,
  targetUserId?: string,
): Promise<{ message: string }> => {
  const payload: Record<string, string> = { sparId };
  if (targetUserId) payload.targetUserId = targetUserId;
  const res = await request("POST", "/spars/decline", payload);
  return handleResponse(res);
};

export const leaveSpar = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/leave", { sparId });
  return handleResponse(res);
};

export const kickSparMember = async (
  sparId: string,
  targetUserId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/kick", { sparId, targetUserId });
  return handleResponse(res);
};

export const cancelSpar = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("DELETE", "/spars/", { sparId });
  return handleResponse(res);
};

export const startDebate = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/start-debate", { sparId });
  return handleResponse(res);
};

export const startEvaluation = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/start-evaluation", { sparId });
  return handleResponse(res);
};

export const completeSpar = async (
  sparId: string,
): Promise<{ message: string }> => {
  const res = await request("POST", "/spars/complete", { sparId });
  return handleResponse(res);
};
