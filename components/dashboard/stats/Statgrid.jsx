import { AlertCircle } from "lucide-react";
import { MOCK_STATS, MOCK_USER } from "@/lib/mocData";

export function StatsGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {MOCK_STATS.map((stat) => (
        <div key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <stat.icon className="h-5 w-5" />
            </div>
            {stat.label === "Credits" && MOCK_USER.creditsRemaining < 50 && (
              <AlertCircle className="h-4 w-4 text-red-500" />
            )}
          </div>
          <div className="mt-4">
            <h3 className="text-sm font-medium text-slate-500">{stat.label}</h3>
            <p className="mt-1 text-2xl font-bold text-slate-900">{stat.value}</p>
            <p className="mt-1 text-xs font-medium text-slate-400">{stat.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}