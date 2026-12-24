"use client";

import { UploadCloud, FileVideo, X } from "lucide-react";
import type { ChangeEvent, RefObject } from "react";

type Props = {
  file: File | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemove: () => void;
};

export default function VideoUpload({
  file,
  inputRef,
  onChange,
  onRemove,
}: Props) {
  return (
    <div className="mt-5">
      <input
        ref={inputRef}
        type="file"
        accept="video/*"
        onChange={onChange}
        className="hidden"
        aria-label="Choose a video file"
      />

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex min-h-40 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/50 px-5 py-8 text-center transition hover:border-violet-500 hover:bg-violet-50"
      >
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
          <UploadCloud size={29} />
        </div>

        <p className="text-sm font-semibold text-slate-800">
          {file ? "Choose another video" : "Click to browse your video"}
        </p>

        <p className="mt-2 text-xs text-slate-500">
          Select a video file from your computer.
        </p>

        <span className="mt-4 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-violet-700 shadow-sm">
          Browse Files
        </span>
      </button>

      {file && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <FileVideo size={22} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-800">
              {file.name}
            </p>

            <p className="mt-1 text-xs text-slate-500">
              {(file.size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>

          <button
            type="button"
            onClick={onRemove}
            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-500"
            aria-label="Remove selected video"
          >
            <X size={18} />
          </button>
        </div>
      )}
    </div>
  );
}