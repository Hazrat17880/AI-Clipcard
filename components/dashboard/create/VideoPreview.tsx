"use client";

import { Play } from "lucide-react";

type Props = {
  previewUrl: string;
};

export default function VideoPreview({ previewUrl }: Props) {
  if (!previewUrl) return null;

  return (
    <div className="mt-6">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Play size={16} className="text-violet-600" />
        Video Preview
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black">
        <video
          key={previewUrl}
          src={previewUrl}
          controls
          className="mx-auto max-h-[420px] w-full"
        />
      </div>
    </div>
  );
}