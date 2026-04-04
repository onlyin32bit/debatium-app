import { request, handleResponse } from "./api-client";

export interface NotificationItem {
  id: string;
  eventType: string;
  referenceId: string | null;
  referenceType: string | null;
  payload: Record<string, unknown> | null;
  status: string;
  createdAt: string;
  readAt: string | null;
}

interface NotificationsResponse {
  data: NotificationItem[];
  pagination: { limit: number; offset: number };
}

interface UnreadCountResponse {
  data: { count: number };
}

export const getNotifications = async (
  limit = 20,
  offset = 0,
): Promise<NotificationsResponse> => {
  const res = await request("GET", `/notifications?limit=${limit}&offset=${offset}`);
  return handleResponse(res);
};

export const markNotificationRead = async (id: string): Promise<void> => {
  const res = await request("PATCH", `/notifications/${id}/read`);
  await handleResponse(res);
};

export const getUnreadCount = async (): Promise<number> => {
  const res = await request("GET", `/notifications/unread-count`);
  const data = await handleResponse<UnreadCountResponse>(res);
  return data.data.count;
};
