"use client";

import { useState } from "react";

interface UrlInputProps {
  onScan: (url: string) => void;
  isScanning: boolean;
}

export function UrlInput({ onScan, isScanning }: UrlInputProps) {
  const [url, setUrl] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = url.trim();
    if (trimmedUrl) {
      onScan(trimmedUrl);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group">
      <div className={`flex items-center dark:bg-white/5 bg-gray-50 border-2 rounded-xl transition-all duration-300 border-gray-200 dark:border-white/10 focus-within:border-primary focus-within:glow-blue`}>
        <div className="pl-4 text-gray-400 dark:text-gray-500 pointer-events-none">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>
        </div>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={isScanning}
          placeholder="TARGET SOURCE URL (https://...)"
          className="flex-1 bg-transparent border-none py-4 px-4 text-sm font-mono text-gray-900 dark:text-gray-200 focus:ring-0 placeholder:text-gray-500"
        />
        <button
          type="submit"
          disabled={isScanning || !url.trim()}
          className="m-2 px-6 py-2 bg-primary hover:bg-primary/80 disabled:bg-gray-700 disabled:opacity-50 text-white font-display font-medium rounded-lg transition-all flex items-center gap-2"
        >
          {isScanning ? (
            <span className="material-symbols-outlined animate-spin">refresh</span>
          ) : (
            <span className="material-symbols-outlined">search</span>
          )}
          <span>{isScanning ? "SCANNING..." : "SCAN URL"}</span>
        </button>
      </div>
    </form>
  );
}
