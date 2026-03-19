"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const pathname = usePathname();

  const tabs = [
    { name: "SCANNER", icon: "track_changes", path: "/scanner" },
    { name: "MESSAGES", icon: "chat", path: "/message" },
    { name: "ADVERSARIAL", icon: "shield_lock", path: "/adversarial" },
    { name: "DASHBOARD", icon: "dashboard", path: "/analytics" },
    { name: "DEEPFAKE", icon: "face_retouching_off", path: "/deepfake" },
  ];


  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 pointer-events-none">
      <div className="max-w-md mx-auto pointer-events-auto">
        <div className="bg-background-dark/80 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl flex p-1 overflow-hidden">
          {tabs.map((tab) => {
            const isActive = pathname === tab.path;
            return (
              <Link 
                key={tab.path} 
                href={tab.path}
                className={`flex-1 flex flex-col items-center justify-center py-2.5 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? "text-primary bg-primary/10 glow-blue" 
                    : "text-gray-500 hover:text-gray-300"
                }`}
              >
                <span className={`material-symbols-outlined text-xl ${isActive ? "animate-pulse" : ""}`}>
                  {tab.icon}
                </span>
                <span className="text-[9px] font-mono mt-1 font-bold tracking-widest">{tab.name}</span>
                {isActive && <div className="absolute top-0 w-8 h-[2px] bg-primary rounded-full shadow-[0_0_8px_#135bec]" />}
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
