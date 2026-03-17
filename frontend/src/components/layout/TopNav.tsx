"use client";

import { useAuth } from "@/hooks/useAuth";
import { ApiStatusBadge } from "@/components/ui/ApiStatusBadge";
import Link from "next/link";

interface TopNavProps {
  showApiStatus?: boolean;
  showLogout?: boolean;
}

export function TopNav({ showApiStatus = true, showLogout = true }: TopNavProps) {
  const { logout, userEmail } = useAuth();

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-background-dark/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/scanner" className="flex items-center gap-2 group">
          <div className="p-1.5 rounded-lg bg-primary/10 border border-primary/20 group-hover:glow-blue transition-all">
            <span className="material-symbols-outlined text-primary text-xl">shield_person</span>
          </div>
          <div>
            <span className="font-display font-black tracking-tighter text-lg gradient-text">PHISHGUARD AI</span>
            <div className="text-[8px] font-mono text-gray-500 tracking-[0.2em] -mt-1 uppercase">Neural Defense</div>
          </div>
        </Link>

        <div className="flex items-center gap-4">
          {showApiStatus && <ApiStatusBadge />}
          
          {showLogout && userEmail && (
            <div className="flex items-center gap-3 pl-4 border-l border-white/10">
              <div className="hidden sm:block text-right">
                <div className="text-[10px] font-mono text-gray-500 uppercase">Registered Operator</div>
                <div className="text-xs font-medium text-gray-300 truncate max-w-[120px]">{userEmail}</div>
              </div>
              <button 
                onClick={logout}
                className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-400 hover:text-danger hover:bg-danger/10 hover:border-danger/20 transition-all"
                title="System Terminate"
              >
                <span className="material-symbols-outlined text-sm">logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
