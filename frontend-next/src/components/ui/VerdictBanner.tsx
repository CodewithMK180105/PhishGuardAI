"use client";

import { verdictStyle, mediaTypeBadgeClass } from "@/lib/utils";

interface VerdictBannerProps {
  verdict: "LIKELY FAKE" | "LIKELY AUTHENTIC" | "UNCERTAIN";
  mediaType: "image" | "video" | "audio";
  filename?: string;
}

export function VerdictBanner({ verdict, mediaType, filename }: VerdictBannerProps) {
  const emoji = verdict === "LIKELY AUTHENTIC" ? "🟢" : verdict === "LIKELY FAKE" ? "🔴" : "🟡";
  const styleClass = verdictStyle(verdict);
  const badgeClass = mediaTypeBadgeClass(mediaType);

  return (
    <div className="p-6 rounded-2xl dark:bg-white/5 bg-gray-50 border border-gray-200 dark:border-white/10 space-y-4 fade-in shadow-sm dark:shadow-none">
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="text-[10px] font-mono text-gray-600 dark:text-gray-500 tracking-widest font-bold">ANALYSIS VERDICT</div>
          <div className={`text-3xl font-display font-black flex items-center gap-3 ${styleClass}`}>
            <span>{emoji} {verdict}</span>
          </div>
        </div>
        <div className={`px-2 py-1 rounded border text-[10px] font-bold tracking-widest bg-white dark:bg-transparent ${badgeClass}`}>
          {mediaType.toUpperCase()}
        </div>
      </div>
      {filename && (
        <div className="text-xs font-mono text-gray-600 dark:text-gray-500 truncate flex items-center gap-2">
          <span className="opacity-70">SOURCE:</span> 
          <span className="text-gray-900 dark:text-gray-300 font-bold">{filename}</span>
        </div>
      )}
    </div>
  );
}
