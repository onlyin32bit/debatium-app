import { useState, useEffect } from "react";
import { Info, AlertCircle, CheckCircle, X } from "lucide-react";

type AlertType = "info" | "error" | "confirm";

interface AlertBadgeProps {
  type: AlertType;
  message: string;
  duration?: number;
  onClose?: () => void;
}

const config: Record<AlertType, { icon: typeof Info; bg: string; border: string; text: string; iconColor: string }> = {
  info: {
    icon: Info,
    bg: "bg-secondary-50",
    border: "border-secondary-100",
    text: "text-secondary-400",
    iconColor: "text-secondary-200",
  },
  error: {
    icon: AlertCircle,
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    iconColor: "text-red-400",
  },
  confirm: {
    icon: CheckCircle,
    bg: "bg-accent-50/30",
    border: "border-accent-100",
    text: "text-accent-400",
    iconColor: "text-accent-100",
  },
};

export function AlertBadge({ type, message, duration = 5000, onClose }: AlertBadgeProps) {
  const [visible, setVisible] = useState(true);
  const c = config[type];
  const Icon = c.icon;

  useEffect(() => {
    if (duration <= 0) return;
    const timer = setTimeout(() => {
      setVisible(false);
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!visible) return null;

  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${c.bg} ${c.border} animate-[slideDown_0.3s_ease-out]`}>
      <Icon size={18} className={`${c.iconColor} shrink-0`} />
      <p className={`text-sm font-medium flex-1 ${c.text}`}>{message}</p>
      <button
        onClick={() => { setVisible(false); onClose?.(); }}
        className={`${c.iconColor} hover:opacity-70 transition-opacity shrink-0`}
      >
        <X size={14} />
      </button>
    </div>
  );
}
