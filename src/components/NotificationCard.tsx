import { useState } from "react";
import { Check, X } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { NotificationItem } from "../services/notifications-api";
import { markNotificationRead } from "../services/notifications-api";
import { acceptSparRequest, declineSparRequest } from "../services/spars-api";
import {
  EVENT_CONFIG,
  timeAgo,
  notificationMessage,
  ACTIONABLE_EVENTS,
} from "../utils/notificationHelpers";

interface Props {
  notification: NotificationItem;
  currentUserId: string;
}

export function NotificationCard({ notification: n, currentUserId: _currentUserId }: Props) {
  const queryClient = useQueryClient();
  const [actionTaken, setActionTaken] = useState<"accepted" | "declined" | null>(null);

  const config = EVENT_CONFIG[n.eventType] ?? EVENT_CONFIG.INVITE_RECEIVED;
  const Icon = config.icon;
  const isUnread = !n.readAt;
  const sparId = (n.payload?.spar_room_id as string) ?? n.referenceId;
  const hasActions = ACTIONABLE_EVENTS.has(n.eventType) && !actionTaken && isUnread;

  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  const acceptMutation = useMutation({
    mutationFn: async () => {
      if (!sparId) return;
      if (n.eventType === "INVITE_RECEIVED") {
        // Invited user accepts their own invite (no targetUserId)
        await acceptSparRequest(sparId);
      } else if (n.eventType === "JOIN_REQUEST_RECEIVED") {
        // Host accepts a join request (need the requester's userId from payload)
        // The requester's ID isn't in the notification payload — use referenceId + requester info
        // For now, accept without targetUserId which handles the "self-accept" flow
        // The host flow needs targetUserId which we don't have in the notification
        await acceptSparRequest(sparId);
      }
    },
    onSuccess: () => {
      setActionTaken("accepted");
      readMutation.mutate(n.id);
      queryClient.invalidateQueries({ queryKey: ["spars"] });
    },
  });

  const declineMutation = useMutation({
    mutationFn: async () => {
      if (!sparId) return;
      if (n.eventType === "INVITE_RECEIVED") {
        await declineSparRequest(sparId);
      } else if (n.eventType === "JOIN_REQUEST_RECEIVED") {
        await declineSparRequest(sparId);
      }
    },
    onSuccess: () => {
      setActionTaken("declined");
      readMutation.mutate(n.id);
      queryClient.invalidateQueries({ queryKey: ["spars"] });
    },
  });

  const isLoading = acceptMutation.isPending || declineMutation.isPending;

  return (
    <div
      className={`flex items-start gap-4 p-4 rounded-2xl border transition-all ${
        isUnread
          ? "bg-white border-primary-100 shadow-sm"
          : "bg-primary-50/30 border-transparent"
      }`}
    >
      {/* Icon */}
      <div className={`p-3 rounded-xl shrink-0 ${config.color}`}>
        <Icon size={18} />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p
              className={`text-sm leading-relaxed ${
                isUnread
                  ? "text-primary-600 font-semibold"
                  : "text-primary-400"
              }`}
            >
              {notificationMessage(n)}
            </p>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[10px] font-bold text-primary-300 bg-primary-50 px-2 py-0.5 rounded-lg">
                {config.label}
              </span>
              <span className="text-xs text-primary-300">
                {timeAgo(n.createdAt)}
              </span>
            </div>
          </div>

          {/* Unread dot */}
          {isUnread && !hasActions && (
            <button
              onClick={() => readMutation.mutate(n.id)}
              className="shrink-0 mt-1 group"
              title="Mark as read"
            >
              <div className="w-2.5 h-2.5 rounded-full bg-primary-400 group-hover:bg-primary-600 transition-colors" />
            </button>
          )}
        </div>

        {/* Action taken feedback */}
        {actionTaken && (
          <p className={`text-xs font-semibold mt-2 ${
            actionTaken === "accepted" ? "text-green-500" : "text-red-400"
          }`}>
            {actionTaken === "accepted" ? "Accepted" : "Declined"}
          </p>
        )}

        {/* Action buttons */}
        {hasActions && (
          <div className="flex items-center gap-2 mt-3">
            <button
              onClick={() => acceptMutation.mutate()}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white text-xs font-bold rounded-xl hover:bg-green-600 transition-colors disabled:opacity-50"
            >
              <Check size={14} />
              Accept
            </button>
            <button
              onClick={() => declineMutation.mutate()}
              disabled={isLoading}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-400 text-xs font-bold rounded-xl hover:bg-red-50 hover:text-red-500 transition-colors disabled:opacity-50"
            >
              <X size={14} />
              Decline
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
