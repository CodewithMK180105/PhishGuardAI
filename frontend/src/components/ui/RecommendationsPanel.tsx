import ReactMarkdown from "react-markdown";

interface RecommendationsPanelProps {
  primaryActions: string[];
  secondaryActions: string[];
  isPhishing: boolean;
}

export function RecommendationsPanel({ primaryActions, secondaryActions, isPhishing }: RecommendationsPanelProps) {
  return (
    <div className={`p-6 rounded-2xl border-l-4 ${isPhishing ? "bg-red-50 dark:bg-red-900/10 border-red-500" : "bg-emerald-50 dark:bg-emerald-900/10 border-emerald-500"} space-y-6 shadow-xl`}>
       <div className="flex items-center gap-3">
        <div className={`h-10 w-10 rounded-full flex items-center justify-center ${isPhishing ? "bg-red-500/10" : "bg-emerald-500/10"}`}>
          <span className={`material-symbols-outlined ${isPhishing ? "text-red-500" : "text-emerald-500"}`}>
            {isPhishing ? "report_problem" : "verified_user"}
          </span>
        </div>
        <div className="space-y-0.5">
          <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 tracking-widest uppercase font-black px-2 py-0.5 bg-gray-100 dark:bg-white/5 rounded-full">Protocol: {isPhishing ? "DEFENSE" : "ADVISORY"}</span>
          <div className="text-sm font-display font-black text-gray-900 dark:text-gray-100 uppercase tracking-wider">Security Countermeasures</div>
        </div>
      </div>
 
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
            <div className="text-[10px] font-mono text-primary uppercase font-black tracking-widest">Immediate Actions</div>
          </div>
          <div className="space-y-4">
            {primaryActions.map((action, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-white dark:bg-white/5 border border-gray-100 dark:border-white/5 hover:border-primary/30 transition-all group shadow-sm">
                <span className="material-symbols-outlined text-sm text-primary mt-0.5 group-hover:scale-110 transition-transform">bolt</span>
                <div className="text-xs text-gray-800 dark:text-gray-300 font-medium leading-relaxed">
                  <ReactMarkdown>{action}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        </div>
 
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-gray-400 opacity-50" />
            <div className="text-[10px] font-mono text-gray-500 uppercase font-black tracking-widest">Secondary Precautions</div>
          </div>
          <div className="space-y-3">
            {secondaryActions.map((action, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-gray-50/50 dark:bg-transparent border border-gray-100 dark:border-white/5 opacity-80 hover:opacity-100 transition-opacity">
                <span className="material-symbols-outlined text-sm text-gray-400 mt-0.5">info</span>
                <div className="text-xs text-gray-600 dark:text-gray-400 leading-relaxed font-mono">
                  <ReactMarkdown>{action}</ReactMarkdown>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
