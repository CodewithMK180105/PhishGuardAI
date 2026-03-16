"use client";

interface ExplanationPanelProps {
  summary: string;
  sentences: string[];
}

export function ExplanationPanel({ summary, sentences }: ExplanationPanelProps) {
  return (
    <div className="p-5 rounded-xl dark:bg-white/5 bg-gray-50 border border-gray-200 dark:border-white/10 space-y-4 shadow-sm dark:shadow-none">
      <div className="flex items-center gap-2">
        <span className="material-symbols-outlined text-accent-amber">psychology</span>
        <span className="text-xs font-mono text-gray-600 dark:text-gray-400 tracking-widest uppercase font-bold">Neural Explanation [XAI]</span>
      </div>
      
      <div className="text-sm text-gray-900 dark:text-gray-300 leading-relaxed font-display italic bg-white dark:bg-transparent p-3 rounded-lg border border-gray-100 dark:border-none shadow-sm dark:shadow-none">
        "{summary}"
      </div>
      
      <div className="space-y-3 pt-2">
        {sentences.map((sentence, idx) => (
          <div key={idx} className="flex gap-3 items-start group">
            <span className="text-[10px] font-mono text-accent-amber mt-1 group-hover:glow-amber transition-all font-bold">
              [{String(idx + 1).padStart(2, '0')}]
            </span>
            <p className="text-xs text-gray-700 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors">{sentence}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
