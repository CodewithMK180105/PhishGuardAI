"use client";

interface ConfidenceBarProps {
  confidence: number;
  isPhishing: boolean;
  threatLevel: string;
  riskScore: number;
}

export function ConfidenceBar({ confidence, isPhishing, threatLevel, riskScore }: ConfidenceBarProps) {
  const colorClass = isPhishing ? "bg-danger" : "bg-success";
  const textClass = isPhishing ? "text-danger" : "text-success";
  
  return (
    <div className="p-4 rounded-xl dark:bg-white/5 bg-gray-50 border border-gray-200 dark:border-white/10 space-y-4 shadow-sm dark:shadow-none">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-600 dark:text-gray-400 uppercase font-bold">Neural Confidence:</span>
          <span className={`text-lg font-mono font-bold ${textClass}`}>{(confidence * 100).toFixed(1)}%</span>
        </div>
        <div className={`px-2 py-0.5 rounded text-[10px] font-bold border ${isPhishing ? "border-danger/30 text-danger bg-danger/10" : "border-success/30 text-success bg-success/10"}`}>
          {threatLevel}
        </div>
      </div>
      
      <div className="space-y-1">
        <div className="flex justify-between text-[10px] font-mono text-gray-600 dark:text-gray-500 font-bold">
          <span>THREAT PROBABILITY</span>
          <span>RISK SCORE: {riskScore}/100</span>
        </div>
        <div className="h-3 w-full bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden p-[2px] border border-gray-100 dark:border-none">
          <div 
            className={`h-full rounded-full ${colorClass} transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(0,0,0,0.1)]`}
            style={{ width: `${confidence * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}
