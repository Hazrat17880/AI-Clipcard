"use client";

import { Clapperboard, Film } from "lucide-react";

export type Clip = {
  id: string;
  projectId: string;
  start: number;
  end: number;
  format: string;
  title: string;
  description: string;
  hashtags: string;
  createdAt: string;
};

type Props = {
  clips: Clip[];
};

export default function ClipsList({ clips }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Film size={17} className="text-violet-600" />
        Clips ({clips.length})
      </div>

      {clips.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
            <Clapperboard size={24} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">
            No clips yet
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Use the editor above to create your first clip.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {clips.map((clip) => (
            <div
              key={clip.id}
              className="rounded-xl border border-slate-200 p-4 transition hover:border-violet-300 hover:shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-bold text-violet-700">
                  {clip.format}
                </span>
                <span className="text-[11px] text-slate-400">
                  {formatTime(clip.end - clip.start)}
                </span>
              </div>

              <p className="mt-2 text-sm font-semibold text-slate-800">
                {clip.title || "Untitled clip"}
              </p>

              <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                {clip.description || "No description"}
              </p>

              <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2 text-[11px] text-slate-400">
                <span>
                  {formatTime(clip.start)} → {formatTime(clip.end)}
                </span>
                <span>{new Date(clip.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function formatTime(seconds: number) {
  if (!isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}