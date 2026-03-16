"use client";

interface RecommendationsPanelProps {
  primaryActions: string[];
  secondaryActions: string[];
  isPhishing: boolean;
}

export function RecommendationsPanel({ primaryActions, secondaryActions, isPhishing }: RecommendationsPanelProps) {
  return (
    <div className={`p-5 rounded-xl border-t-2 ${isPhishing ? "bg-danger/5 border-danger/30" : "bg-success/5 border-success/30"} space-y-4 shadow-sm`}>
       <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-accent-cyan">gpp_good</span>
        <span className="text-xs font-mono text-gray-600 dark:text-gray-400 tracking-widest uppercase font-bold">Security Protocol Recommendations</span>
      </div>
 
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="text-[10px] font-mono text-primary dark:text-accent-cyan opacity-80 uppercase font-bold">Primary Countermeasures</div>
          <div className="space-y-2">
            {primaryActions.map((action, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-gray-800 dark:text-gray-300 font-medium">
                <span className="h-1.5 w-1.5 rounded-full bg-primary dark:bg-accent-cyan" />
                {action}
              </div>
            ))}
          </div>
        </div>
 
        <div className="space-y-3">
          <div className="text-[10px] font-mono text-gray-500 dark:text-gray-500 uppercase font-bold">Secondary Considerations</div>
          <div className="space-y-2">
            {secondaryActions.map((action, i) => (
              <div key={i} className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                <span className="material-symbols-outlined text-[10px]">info</span>
                {action}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
