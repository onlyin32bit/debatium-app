import { Bell } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getNotifications } from "../services/notifications-api";
import { useUser } from "../hooks/useUser";
import { NotificationCard } from "../components/NotificationCard";

export function NotificationsPage() {
  const user = useUser();
  const queryClient = useQueryClient();

  const { data: notifData, isLoading } = useQuery({
    queryKey: ["notifications", "list", user?.id],
    queryFn: () => getNotifications(50, 0),
    enabled: !!user?.id,
  });

  const notifications = notifData?.data ?? [];

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary-50 rounded-xl">
            <Bell size={20} className="text-primary-400" />
          </div>
          <div>
            <h1 className="text-xl font-black text-primary-600">
              Notifications
            </h1>
            <p className="text-xs text-primary-300 mt-0.5">
              {notifications.length} notification{notifications.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-6 h-6 border-2 border-primary-200 border-t-primary-500 rounded-full animate-spin mx-auto" />
        </div>
      ) : notifications.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-primary-50">
          <Bell size={32} className="mx-auto text-primary-200 mb-3" />
          <p className="text-sm text-primary-300 font-medium">
            No notifications yet
          </p>
          <p className="text-xs text-primary-300/60 mt-1">
            You'll see updates when someone invites you or interacts with your spars
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <NotificationCard
              key={n.id}
              notification={n}
              currentUserId={user?.id ?? ""}
            />
          ))}
        </div>
      )}
    </div>
  );
}
