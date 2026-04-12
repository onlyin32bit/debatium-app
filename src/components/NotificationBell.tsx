import { useState, useRef, useEffect } from "react";
import { Bell } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getNotifications,
  getUnreadCount,
  markNotificationRead,
} from "../services/notifications-api";
import { supabase } from "../services/supabase";
import { useUser } from "../hooks/useUser";
import {
  EVENT_CONFIG,
  timeAgo,
  notificationMessage,
} from "../utils/notificationHelpers";

const REALTIME_ALLOWED_USERS = new Set([
  "1f1304ab-11d8-6110-884e-a95fd28dcb8e", // noti@gmail.com - Noti123@
  "1e7d6a00-0000-6000-8000-000000000002", // bob@test.com - TestPassword123@
]);

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const user = useUser();
  const navigate = useNavigate();

  const hasRealtime =
    !!supabase && !!user?.id && REALTIME_ALLOWED_USERS.has(user.id);

  const { data: unreadCount = 0 } = useQuery({
    queryKey: ["notifications", "unread-count", user?.id],
    queryFn: getUnreadCount,
    enabled: !!user?.id,
    refetchInterval: hasRealtime ? false : 30000,
  });

  const { data: notifData } = useQuery({
    queryKey: ["notifications", "list", user?.id],
    queryFn: () => getNotifications(5, 0),
    enabled: open && !!user?.id,
  });

  const notifications = notifData?.data ?? [];

  const readMutation = useMutation({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });

  // Supabase Realtime
  useEffect(() => {
    if (!supabase || !user?.id) return;
    if (!REALTIME_ALLOWED_USERS.has(user.id)) return;

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `customer_id=eq.${user.id}`,
        },
        () => {
          queryClient.invalidateQueries({ queryKey: ["notifications"] });
        },
      )
      .subscribe();

    const handleVisibility = () => {
      if (document.hidden) channel.unsubscribe();
      else channel.subscribe();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      channel.unsubscribe();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [user?.id, queryClient]);

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node))
        setOpen(false);
    };
    if (open) document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="relative p-2.5 text-primary-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] flex items-center justify-center bg-red-500 text-white text-[10px] font-bold rounded-full px-1 animate-pulse">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-primary-50 z-50 overflow-hidden">
          <div className="px-5 py-3 border-b border-primary-50 flex items-center justify-between">
            <h3 className="font-bold text-primary-600 text-sm">
              Notifications
            </h3>
            {unreadCount > 0 && (
              <span className="text-[10px] font-bold text-primary-300 bg-primary-50 px-2 py-0.5 rounded-lg">
                {unreadCount} new
              </span>
            )}
          </div>

          <div className="max-h-64 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <Bell size={24} className="mx-auto text-primary-200 mb-2" />
                <p className="text-xs text-primary-300">No notifications yet</p>
              </div>
            ) : (
              notifications.map((n) => {
                const config =
                  EVENT_CONFIG[n.eventType] ?? EVENT_CONFIG.INVITE_RECEIVED;
                const Icon = config.icon;
                const isUnread = !n.readAt;

                return (
                  <button
                    key={n.id}
                    onClick={() => {
                      if (isUnread) readMutation.mutate(n.id);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-start gap-3 hover:bg-primary-50/50 transition-colors border-b border-primary-50/50 last:border-0 ${isUnread ? "bg-primary-50/30" : ""}`}
                  >
                    <div className={`p-2 rounded-xl shrink-0 ${config.color}`}>
                      <Icon size={14} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs leading-relaxed ${isUnread ? "text-primary-600 font-semibold" : "text-primary-400"}`}
                      >
                        {notificationMessage(n)}
                      </p>
                      <p className="text-[10px] text-primary-300 mt-0.5">
                        {timeAgo(n.createdAt)}
                      </p>
                    </div>
                    {isUnread && (
                      <div className="shrink-0 mt-1">
                        <div className="w-2 h-2 rounded-full bg-primary-400" />
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* View All */}
          <button
            onClick={() => {
              setOpen(false);
              navigate("/notifications");
            }}
            className="w-full px-5 py-3 text-center text-xs font-bold text-primary-400 hover:text-primary-600 hover:bg-primary-50/50 border-t border-primary-50 transition-colors"
          >
            View all notifications
          </button>
        </div>
      )}
    </div>
  );
}
