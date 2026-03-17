import ReactMarkdown from "react-markdown";

interface ExplanationPanelProps {
  summary: string;
  sentences: string[];
}

export function ExplanationPanel({ summary, sentences }: ExplanationPanelProps) {
  return (
    <div className="p-6 rounded-2xl dark:bg-white/5 bg-white border border-gray-200 dark:border-white/10 space-y-5 shadow-xl transition-all hover:shadow-glow-blue/20">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-accent-amber/10 flex items-center justify-center">
            <span className="material-symbols-outlined text-accent-amber text-xl">psychology</span>
          </div>
          <div className="space-y-0.5">
            <span className="text-[10px] font-mono text-gray-500 dark:text-gray-400 tracking-[0.2em] uppercase font-black">Neural Engine Analysis</span>
            <div className="text-xs font-display font-black text-gray-900 dark:text-gray-100 uppercase tracking-wider">Reasoning Logic [XAI]</div>
          </div>
        </div>
        <div className="px-2 py-1 rounded text-[10px] font-mono bg-accent-amber/10 text-accent-amber border border-accent-amber/20 font-bold">
          ACTIVE_INFERENCE
        </div>
      </div>
      
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-accent-amber/20 to-transparent rounded-lg blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        <div className="relative text-sm text-gray-900 dark:text-gray-200 leading-relaxed font-display italic bg-gray-50/50 dark:bg-white/5 p-4 rounded-xl border border-gray-100 dark:border-white/5 backdrop-blur-sm">
          <span className="text-2xl text-accent-amber/40 font-serif absolute -top-1 -left-1">&quot;</span>
          <div className="markdown-content">
            <ReactMarkdown>
              {summary}
            </ReactMarkdown>
          </div>
          <span className="text-2xl text-accent-amber/40 font-serif absolute -bottom-4 -right-1">&quot;</span>
        </div>
      </div>
      
      <div className="space-y-4 pt-2">
        {sentences.map((sentence, idx) => (
          <div key={idx} className="flex gap-4 items-start group">
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-mono text-accent-amber font-black py-1 px-1.5 rounded bg-accent-amber/5 border border-accent-amber/10 group-hover:bg-accent-amber/20 transition-all">
                {String(idx + 1).padStart(2, '0')}
              </span>
              {idx !== sentences.length - 1 && (
                <div className="w-px h-full bg-gradient-to-b from-accent-amber/20 to-transparent mt-2"></div>
              )}
            </div>
            <div className="text-xs text-gray-700 dark:text-gray-400 group-hover:text-gray-900 dark:group-hover:text-gray-200 transition-colors pt-1 leading-relaxed">
              <div className="markdown-content">
                <ReactMarkdown>
                  {sentence}
                </ReactMarkdown>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
