import {
  Bell,
  Users,
  Gavel,
  UserPlus,
  UserMinus,
  XCircle,
  RefreshCw,
} from "lucide-react";
import type { NotificationItem } from "../services/notifications-api";

export const EVENT_CONFIG: Record<
  string,
  { icon: typeof Bell; label: string; color: string }
> = {
  INVITE_RECEIVED: {
    icon: UserPlus,
    label: "Invitation",
    color: "text-blue-500 bg-blue-50",
  },
  JOIN_REQUEST_RECEIVED: {
    icon: Users,
    label: "Join Request",
    color: "text-amber-500 bg-amber-50",
  },
  REQUEST_DECISION: {
    icon: Gavel,
    label: "Decision",
    color: "text-purple-500 bg-purple-50",
  },
  ASSIGNED_AS_HOST: {
    icon: RefreshCw,
    label: "New Host",
    color: "text-green-500 bg-green-50",
  },
  REMOVED_FROM_SPAR: {
    icon: UserMinus,
    label: "Removed",
    color: "text-red-500 bg-red-50",
  },
  SPAR_CANCELLED: {
    icon: XCircle,
    label: "Cancelled",
    color: "text-gray-500 bg-gray-50",
  },
  INVITATION_RESTORED: {
    icon: RefreshCw,
    label: "Restored",
    color: "text-teal-500 bg-teal-50",
  },
};

export function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
}

export function notificationMessage(n: NotificationItem): string {
  const p = n.payload ?? {};

  // Use context from backend if available
  if (p.context) return p.context as string;

  switch (n.eventType) {
    case "INVITE_RECEIVED":
      return `${p.host_name ?? "Someone"} invited you to a spar`;
    case "JOIN_REQUEST_RECEIVED":
      return `${p.requester_name ?? "Someone"} wants to join your spar`;
    case "REQUEST_DECISION":
      if (p.requester_name) {
        // Host receiving notification about invited user's response
        return p.status === "ACCEPTED"
          ? `${p.requester_name} accepted your invitation`
          : `${p.requester_name} declined your invitation`;
      }
      // User receiving decision from host
      return p.status === "APPROVED"
        ? `${p.host_name ?? "Host"} approved your join request`
        : `${p.host_name ?? "Host"} declined your join request`;
    case "ASSIGNED_AS_HOST":
      return "You've been assigned as the new host";
    case "REMOVED_FROM_SPAR":
      return "You were removed from a spar";
    case "SPAR_CANCELLED":
      return "A spar you joined was cancelled";
    case "INVITATION_RESTORED":
      return "Your invitation has been restored";
    default:
      return "New notification";
  }
}

/** Events that have accept/decline actions */
export const ACTIONABLE_EVENTS = new Set([
  "INVITE_RECEIVED",
  "JOIN_REQUEST_RECEIVED",
]);
