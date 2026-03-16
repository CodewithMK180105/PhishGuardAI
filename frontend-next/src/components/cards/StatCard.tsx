"use client";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  trend?: string;
  color?: "primary" | "danger" | "success" | "warning" | "accent-cyan" | "accent-amber";
}

export function StatCard({ label, value, icon, trend, color = "primary" }: StatCardProps) {
  const colorMap = {
    primary: "text-primary bg-primary/10 border-primary/20",
    danger: "text-danger bg-danger/10 border-danger/20",
    success: "text-success bg-success/10 border-success/20",
    warning: "text-warning bg-warning/10 border-warning/20",
    "accent-cyan": "text-accent-cyan bg-accent-cyan/10 border-accent-cyan/20",
    "accent-amber": "text-accent-amber bg-accent-amber/10 border-accent-amber/20",
  };

  return (
    <div className="p-6 rounded-2xl bg-white/5 dark:bg-white/5 bg-gray-50 border border-gray-200 dark:border-white/10 space-y-4 hover:border-primary/30 transition-all group overflow-hidden relative shadow-sm dark:shadow-none">
      <div className="flex justify-between items-start">
        <div className={`p-3 rounded-xl border ${colorMap[color]}`}>
          <span className="material-symbols-outlined">{icon}</span>
        </div>
        {trend && (
          <div className="text-[10px] font-mono text-gray-500 dark:text-gray-500 uppercase flex items-center gap-1 bg-white dark:bg-transparent px-1.5 py-0.5 rounded border border-gray-100 dark:border-none">
            <span className="material-symbols-outlined text-xs">trending_up</span>
            {trend}
          </div>
        )}
      </div>
      
      <div className="space-y-1">
        <div className="text-[10px] font-mono text-gray-600 dark:text-gray-500 tracking-widest uppercase">{label}</div>
        <div className="text-3xl font-display font-black tracking-tighter text-gray-900 dark:text-gray-100">{value}</div>
      </div>

      <div className={`absolute -right-4 -bottom-4 opacity-5 group-hover:opacity-10 transition-opacity text-gray-400 dark:text-white`}>
        <span className="material-symbols-outlined text-8xl">{icon}</span>
      </div>
    </div>
  );
}
