"use client";

interface ThreatBannerProps {
  isPhishing: boolean;
  threatLevel: string;
  prediction: string;
  confidenceLabel?: string;
}

export function ThreatBanner({ isPhishing, threatLevel, prediction, confidenceLabel }: ThreatBannerProps) {
  const icon = isPhishing ? "warning" : "verified_user";
  const colorClass = isPhishing ? "bg-danger/20 border-danger/50 text-danger glow-red" : "bg-success/20 border-success/50 text-success glow-green";
  const label = isPhishing ? "THREAT DETECTED" : "URL VERIFIED SAFE";

  return (
    <div className={`flex items-center gap-4 p-4 rounded-xl border-2 slide-up ${colorClass} shadow-md`}>
      <div className="flex-shrink-0">
        <span className="material-symbols-outlined text-4xl">{icon}</span>
      </div>
      <div>
        <div className="text-[10px] font-mono tracking-widest opacity-80 font-bold">{label}</div>
        <div className="text-2xl font-display font-black leading-tight tracking-tight">
          {prediction.toUpperCase()}
          {confidenceLabel && <span className="ml-2 text-sm font-mono opacity-70">[{confidenceLabel} CONFIDENCE]</span>}
        </div>
      </div>
    </div>
  );
}
