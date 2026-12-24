"use client";

import { useRef, useState } from "react";
import {
  Video,
  UploadCloud,
  Link2,
  FileVideo,
  Play,
  X,
  Check,
} from "lucide-react";

type Props = {
  videoSrc: string;
  sourceType?: "upload" | "url";
  sourceUrl?: string;
  sourceFileName?: string;
  onVideoChange: (url: string, file?: File) => void;
  readOnly?: boolean;
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

export default function VideoSource({
  videoSrc,
  sourceType = "upload",
  sourceUrl,
  sourceFileName,
  onVideoChange,
  readOnly = false,
}: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<"upload" | "url">(sourceType);
  const [urlInput, setUrlInput] = useState(sourceUrl || "");
  const [error, setError] = useState("");

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      return;
    }

    const url = URL.createObjectURL(file);
    setError("");
    onVideoChange(url, file);
  };

  const handleUrlPreview = () => {
    if (!urlInput.trim()) {
      setError("Please enter a video URL.");
      return;
    }

    try {
      new URL(urlInput);
    } catch {
      setError("Please enter a valid URL.");
      return;
    }

    setError("");
    onVideoChange(urlInput.trim());
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Video size={17} className="text-violet-600" />
        Source Video
      </div>

      {/* Source Type Selector (only if not read-only) */}
      {!readOnly && (
        <div className="mb-5 grid gap-4 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setMode("upload");
              setError("");
            }}
            className={`rounded-2xl border-2 p-4 text-left transition ${
              mode === "upload"
                ? "border-violet-500 bg-violet-50"
                : "border-slate-200 hover:border-violet-300"
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <UploadCloud size={22} />
              </div>
              {mode === "upload" && (
                <Check size={18} className="text-violet-600" />
              )}
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Upload from Computer
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Choose a video file from your device.
            </p>
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("url");
              setError("");
            }}
            className={`rounded-2xl border-2 p-4 text-left transition ${
              mode === "url"
                ? "border-violet-500 bg-violet-50"
                : "border-slate-200 hover:border-violet-300"
            }`}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
                <Link2 size={22} />
              </div>
              {mode === "url" && <Check size={18} className="text-violet-600" />}
            </div>
            <h3 className="text-sm font-semibold text-slate-900">
              Import from URL
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Paste a supported video URL.
            </p>
          </button>
        </div>
      )}

      {/* Upload Mode */}
      {!readOnly && mode === "upload" && (
        <div className="mb-5">
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*"
            onChange={handleFileChange}
            className="hidden"
            aria-label="Choose a video file"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-32 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-violet-300 bg-violet-50/50 px-5 py-6 text-center transition hover:border-violet-500 hover:bg-violet-50"
          >
            <UploadCloud size={26} className="text-violet-600" />
            <p className="mt-2 text-sm font-semibold text-slate-800">
              {videoSrc ? "Choose another video" : "Click to browse"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Select a video file from your computer.
            </p>
          </button>

          {sourceFileName && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <FileVideo size={20} />
              </div>
              <p className="truncate text-sm font-semibold text-slate-800">
                {sourceFileName}
              </p>
            </div>
          )}
        </div>
      )}

      {/* URL Mode */}
      {!readOnly && mode === "url" && (
        <div className="mb-5">
          <label
            htmlFor="videoUrl"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Video URL
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="videoUrl"
              type="url"
              value={urlInput}
              onChange={(e) => {
                setUrlInput(e.target.value);
                setError("");
              }}
              placeholder="https://example.com/video.mp4"
              className={fieldClass}
            />
            <button
              type="button"
              onClick={handleUrlPreview}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <Play size={16} />
              Preview
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-600">
          <X size={16} />
          {error}
        </div>
      )}

      {/* Video Preview */}
      {videoSrc ? (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
          <video
            key={videoSrc}
            src={videoSrc}
            controls
            className="mx-auto max-h-[360px] w-full"
          />
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-12 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
            <FileVideo size={24} />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-700">
            No video loaded
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Add a video source to preview it here.
          </p>
        </div>
      )}
    </div>
  );
}