"use client";

import { FEATURE_DISPLAY_NAMES } from "@/lib/constants";

interface FeatureMatrixProps {
  features: Record<string, string | number | boolean>;
}

export function FeatureMatrix({ features }: FeatureMatrixProps) {
  const getFeatureColor = (key: string, value: string | number | boolean) => {
    if (typeof value === "boolean") {
      if (key === "has_https") return value ? "text-success" : "text-danger";
      return value ? "text-danger" : "text-success";
    }
    return "text-accent-amber";
  };

  const getFeatureIcon = (value: string | number | boolean) => {
    if (typeof value === "boolean") {
      return value ? "check_circle" : "cancel";
    }
    return "info";
  };

  return (
    <div className="p-4 rounded-xl dark:bg-white/5 bg-gray-50 border border-gray-200 dark:border-white/10 space-y-3 shadow-sm dark:shadow-none">
      <div className="text-[10px] font-mono text-gray-600 dark:text-gray-500 tracking-widest uppercase font-bold">Feature Extraction Matrix</div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {Object.entries(features).map(([key, value]) => (
          <div key={key} className="flex justify-between items-center p-2 rounded bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:border-primary/20 transition-colors shadow-sm dark:shadow-none">
            <span className="text-xs text-gray-600 dark:text-gray-400 font-medium">{FEATURE_DISPLAY_NAMES[key] || key}</span>
            <div className={`flex items-center gap-1 text-xs font-mono font-bold ${getFeatureColor(key, value)}`}>
              <span className="material-symbols-outlined text-sm">{getFeatureIcon(value)}</span>
              <span>{typeof value === "boolean" ? (value ? "TRUE" : "FALSE") : String(value)}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
