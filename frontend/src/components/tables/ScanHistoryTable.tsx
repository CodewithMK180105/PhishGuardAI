"use client";

import { ScanEntry } from "@/types";
import { formatDate } from "@/lib/utils";

interface ScanHistoryTableProps {
  history: ScanEntry[];
  onClear?: () => void;
}

export function ScanHistoryTable({ history, onClear }: ScanHistoryTableProps) {
  return (
    <div className="rounded-2xl dark:bg-white/5 bg-white border border-gray-200 dark:border-white/10 overflow-hidden shadow-sm dark:shadow-none">
      <div className="p-4 border-b border-gray-100 dark:border-white/10 flex justify-between items-center bg-gray-50/50 dark:bg-white/[0.02]">
        <div className="text-xs font-mono text-gray-600 dark:text-gray-400 tracking-widest uppercase font-bold">Recent Neural Scans</div>
        {onClear && history.length > 0 && (
          <button 
            onClick={onClear}
            className="text-[10px] font-mono text-gray-400 hover:text-danger flex items-center gap-1 transition-colors"
          >
            <span className="material-symbols-outlined text-xs">delete_sweep</span>
            PURGE HISTORY
          </button>
        )}
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left font-mono">
          <thead>
            <tr className="text-[10px] text-gray-600 dark:text-gray-500 border-b border-gray-100 dark:border-white/5">
              <th className="px-6 py-4 font-normal">TIMESTAMP</th>
              <th className="px-6 py-4 font-normal">TARGET URL</th>
              <th className="px-6 py-4 font-normal">RESULT</th>
              <th className="px-6 py-4 font-normal text-right">CONFIDENCE</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50 dark:divide-white/[0.03]">
            {history.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-12 text-center text-xs text-gray-400 italic">
                  No scan logs found in current sector memory.
                </td>
              </tr>
            ) : (
              history.map((scan, i) => (
                <tr key={i} className="hover:bg-gray-50 dark:hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-4 text-[10px] text-gray-500 font-bold">{formatDate(scan.time)}</td>
                  <td className="px-6 py-4 text-xs text-gray-800 dark:text-gray-300 max-w-[200px] truncate">{scan.url}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      scan.is_phishing 
                        ? "bg-danger/10 border-danger/30 text-danger" 
                        : "bg-success/10 border-success/30 text-success"
                    }`}>
                      {scan.threat_level}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right text-xs font-bold text-gray-600 dark:text-gray-400">
                    {Math.round(scan.confidence * 100)}%
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
