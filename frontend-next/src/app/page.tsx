"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";

export default function Home() {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isAuthenticated) {
      router.push("/scanner");
    } else {
      router.push("/login");
    }
  }, [isAuthenticated, router]);

  return (
    <div className="min-h-screen bg-background-dark flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="h-12 w-12 border-2 border-primary/20 border-t-primary rounded-full animate-spin" />
        <div className="text-[10px] font-mono text-gray-500 tracking-[0.3em] uppercase animate-pulse">Initializing Neural Link...</div>
      </div>
    </div>
  );
}
