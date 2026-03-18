"use client";
import { API_BASE } from "@/lib/constants";

export default function DebugPage() {
  return (
    <div className="p-8 font-mono">
      <h1 className="text-2xl font-bold mb-4">API Debugger</h1>
      <div className="space-y-2">
        <p><strong>API_BASE:</strong> &quot;{API_BASE}&quot;</p>
        <p><strong>NEXT_PUBLIC_API_URL:</strong> &quot;{process.env.NEXT_PUBLIC_API_URL}&quot;</p>
      </div>
    </div>
  );
}
