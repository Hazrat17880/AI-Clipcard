
import { Sidebar } from "@/components/dashboard/layout/Sidebar";
import { TopBar } from "@/components/dashboard/layout/Topbar";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-slate-50/50">
      {/* Persistent Sidebar */}
      <Sidebar />

      {/* Main Dashboard Area */}
      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <TopBar />

        <main className="min-w-0 flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}
