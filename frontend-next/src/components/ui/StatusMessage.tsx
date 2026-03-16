"use client";

interface StatusMessageProps {
  type: "error" | "info" | "success" | "warning";
  message: string;
  icon?: string;
}

export function StatusMessage({ type, message, icon }: StatusMessageProps) {
  const styles = {
    error: "bg-danger/10 border-danger/20 text-danger",
    info: "bg-primary/10 border-primary/20 text-primary",
    success: "bg-success/10 border-success/20 text-success",
    warning: "bg-warning/10 border-warning/20 text-warning",
  };

  const defaultIcons = {
    error: "error",
    info: "info",
    success: "check_circle",
    warning: "warning",
  };

  return (
    <div className={`flex items-start gap-3 p-4 rounded-xl border ${styles[type]} fade-in`}>
      <span className="material-symbols-outlined text-lg">
        {icon || defaultIcons[type]}
      </span>
      <div className="text-sm font-medium">{message}</div>
    </div>
  );
}
