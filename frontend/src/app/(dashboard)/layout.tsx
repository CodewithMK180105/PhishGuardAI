import { TopNav } from "@/components/layout/TopNav";
import { BottomNav } from "@/components/layout/BottomNav";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <div className="min-h-screen flex flex-col bg-background-light dark:bg-background-dark text-gray-900 dark:text-gray-100 transition-colors duration-300">
        <TopNav />
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 pt-4 pb-28">
          {children}
        </main>
        <ThemeToggle />
        <BottomNav />
      </div>
    </ProtectedRoute>
  );
}
