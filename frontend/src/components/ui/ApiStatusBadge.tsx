"use client";

import { useHealthCheck } from "@/hooks/useHealthCheck";

export function ApiStatusBadge() {
  const { status } = useHealthCheck();

  const getStatusColor = () => {
    switch (status) {
      case "online":
        return "bg-success";
      case "offline":
        return "bg-danger";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "online":
        return "SYSTEM ONLINE";
      case "offline":
        return "SYSTEM OFFLINE";
      default:
        return "CHECKING...";
    }
  };

  return (
    <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[10px] font-mono tracking-widest">
      <div className={`relative flex h-2 w-2`}>
        {status === "online" && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${getStatusColor()}`}></span>
      </div>
      <span className={status === "online" ? "text-success" : status === "offline" ? "text-danger" : "text-gray-400"}>
        {getStatusText()}
      </span>
    </div>
  );
}
