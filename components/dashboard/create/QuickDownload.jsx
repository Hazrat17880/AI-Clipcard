import { CheckCircle2, Download } from "lucide-react";
import { MOCK_ACTIVE_JOBS } from "@/lib/mockData";

export function ActiveJobs() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-slate-900">Active Processing</h3>
      </div>
      {MOCK_ACTIVE_JOBS.length > 0 ? (
        <div className="space-y-3">
          {MOCK_ACTIVE_JOBS.map((job) => (
            <div key={job.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                    <job.icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 line-clamp-1">{job.name}</p>
                    <p className="text-xs text-slate-500">{job.status}</p>
                  </div>
                </div>
              </div>
              <div className="mt-3">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-500">Progress</span>
                  <span className="font-medium text-slate-700">{job.progress}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100">
                  <div className="h-1.5 rounded-full bg-blue-500 transition-all duration-500" style={{ width: `${job.progress}%` }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 py-8 text-center">
          <CheckCircle2 className="h-8 w-8 text-slate-400 mb-2" />
          <p className="text-sm font-medium text-slate-600">No active jobs</p>
          <p className="text-xs text-slate-500">Your queue is empty.</p>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Download className="h-4 w-4 text-violet-500" /> Quick Downloads
        </h4>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 truncate mr-2">Clip_01_Viral.mp4</span>
            <button className="text-xs font-medium text-violet-600 hover:text-violet-700 shrink-0">Download</button>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-600 truncate mr-2">Clip_02_Highlight.mp4</span>
            <button className="text-xs font-medium text-violet-600 hover:text-violet-700 shrink-0">Download</button>
          </div>
        </div>
      </div>
    </div>
  );
}