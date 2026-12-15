import Link from "next/link";
import { CheckCircle2, Clock, Play, Scissors } from "lucide-react";
import { MOCK_PROJECTS } from "@/lib/mocData";

export function RecentProjects() {
  return (
    <div className="lg:col-span-2 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Recent Projects</h3>
        <Link href="/dashboard/projects" className="text-sm font-medium text-violet-600 hover:text-violet-700">
          View all
        </Link>
      </div>
      <div className="space-y-3">
        {MOCK_PROJECTS.map((project) => (
          <Link key={project.id} href={`/dashboard/editor/${project.id}`} className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm transition-all hover:border-violet-300 hover:shadow-md">
            <div className={`flex h-16 w-24 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${project.thumbGradient}`}>
              <Play className="h-6 w-6 text-white/80" />
            </div>
            <div className="flex flex-1 flex-col sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h4 className="font-semibold text-slate-900 group-hover:text-violet-700">{project.name}</h4>
                <div className="mt-1 flex items-center gap-3 text-xs text-slate-500">
                  <span>{project.date}</span>
                  <span>•</span>
                  <span>{project.duration}</span>
                  <span>•</span>
                  <span className="flex items-center gap-1"><Scissors className="h-3 w-3" /> {project.clips} clips</span>
                </div>
              </div>
              <div className="mt-3 sm:mt-0">
                <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${project.status === "Ready" ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                  {project.status === "Ready" ? <CheckCircle2 className="h-3 w-3" /> : <Clock className="h-3 w-3" />}
                  {project.status}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}