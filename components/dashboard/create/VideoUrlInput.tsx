"use client";

import { Link2, Play } from "lucide-react";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onPreview: () => void;
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

export default function VideoUrlInput({
  value,
  onChange,
  onPreview,
}: Props) {
  return (
    <div className="mt-5">
      <label
        htmlFor="videoUrl"
        className="mb-2 block text-sm font-semibold text-slate-700"
      >
        <Link2 size={15} className="mr-2 inline text-violet-600" />
        Video URL
      </label>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="videoUrl"
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://example.com/video.mp4"
          className={fieldClass}
        />

        <button
          type="button"
          onClick={onPreview}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
        >
          <Play size={16} />
          Preview
        </button>
      </div>
    </div>
  );
}