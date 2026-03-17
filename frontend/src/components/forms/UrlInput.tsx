"use client";

import { useState } from "react";

interface UrlInputProps {
  onScan: (url: string) => void;
  isScanning: boolean;
}

export function UrlInput({ onScan, isScanning }: UrlInputProps) {
  const [url, setUrl] = useState("");
  const [errorType, setErrorType] = useState<"empty" | "invalid" | "unsupported" | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setErrorType("empty");
      setTimeout(() => setErrorType(null), 3000);
      return;
    }

    // Strict URL validation regex
    const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;
    const isUrl = urlPattern.test(trimmedUrl);
    
    // Check for email addresses which are often mistaken for URLs
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedUrl);

    if (isEmail) {
      setErrorType("unsupported");
      setTimeout(() => setErrorType(null), 3000);
      return;
    }

    if (!isUrl) {
      setErrorType("invalid");
      setTimeout(() => setErrorType(null), 3000);
      return;
    }

    onScan(trimmedUrl);
  };

  const getErrorMessage = () => {
    switch (errorType) {
      case "empty": return "Target URL required for extraction";
      case "unsupported": return "Email addresses are not supported for scanning";
      case "invalid": return "Invalid URL format. Please enter a valid link";
      default: return "";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative group">
      <div className={`flex items-center dark:bg-white/5 bg-gray-50 border-2 rounded-xl transition-all duration-300 ${errorType ? "border-danger shake" : "border-gray-200 dark:border-white/10 focus-within:border-primary focus-within:glow-blue"}`}>
        <div className="pl-4 text-gray-400 dark:text-gray-500">
          <span className="material-symbols-outlined">link</span>
        </div>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={isScanning}
          placeholder="Enter suspicious URL for neural analysis (e.g. https://auth-secure.com)"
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
      {errorType && (
        <div className="absolute -bottom-6 left-0 text-[10px] font-mono text-danger uppercase tracking-widest fade-in font-bold">
          Error: {getErrorMessage()}
        </div>
      )}
    </form>
  );
}
