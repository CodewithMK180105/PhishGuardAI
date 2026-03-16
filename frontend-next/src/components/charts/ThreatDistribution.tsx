"use client";

interface Category {
  label: string;
  percentage: number;
  color: string;
}

interface ThreatDistributionProps {
  categories: Category[];
}

export function ThreatDistribution({ categories }: ThreatDistributionProps) {
  return (
    <div className="p-6 rounded-2xl dark:bg-white/5 bg-gray-50 border border-gray-200 dark:border-white/10 space-y-6 shadow-sm dark:shadow-none">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-accent-cyan">bar_chart</span>
        <span className="text-xs font-mono text-gray-600 dark:text-gray-400 tracking-widest uppercase font-bold">Threat Type Distribution</span>
      </div>

      <div className="space-y-5">
        {categories.map((cat, i) => (
          <div key={i} className="space-y-2">
            <div className="flex justify-between items-end text-[10px] font-mono">
              <span className="text-gray-600 dark:text-gray-400">{cat.label.toUpperCase()}</span>
              <span className="text-gray-900 dark:text-gray-200 font-bold">{cat.percentage}%</span>
            </div>
            <div className="h-1.5 w-full bg-gray-200 dark:bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full rounded-full transition-all duration-1000 ease-out"
                style={{ width: `${cat.percentage}%`, backgroundColor: cat.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
