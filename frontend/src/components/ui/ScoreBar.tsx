"use client";

import { scoreColor } from "@/lib/utils";

interface ScoreBarProps {
  label: string;
  sublabel?: string;
  percentage: number;
  verdictText?: string;
}

export function ScoreBar({ label, sublabel, percentage, verdictText }: ScoreBarProps) {
  const color = scoreColor(percentage);
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <div>
          <div className="text-xs font-mono text-gray-600 dark:text-gray-400 uppercase tracking-tighter font-bold">{label}</div>
          {sublabel && <div className="text-[10px] text-gray-500 dark:text-gray-500">{sublabel}</div>}
        </div>
        <div className={`text-sm font-mono font-bold text-${color}`}>{percentage}%</div>
      </div>
      <div className="h-2 w-full bg-gray-200 dark:bg-white/5 rounded-full overflow-hidden border border-gray-100 dark:border-white/5">
        <div 
          className={`h-full bg-${color} score-bar-fill`}
          style={{ width: `${percentage}%` }}
        />
      </div>
      {verdictText && (
        <div className="text-[10px] text-gray-500 italic text-right">{verdictText}</div>
      )}
    </div>
  );
}
