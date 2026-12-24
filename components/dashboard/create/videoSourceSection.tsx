"use client";

import {
  Video,
  UploadCloud,
  Link2,
  Check,
} from "lucide-react";

import type { ChangeEvent, RefObject } from "react";
import type { SourceType } from "./project-types";

import VideoUpload from "./VideoUpload";
import VideoUrlInput from "./VideoUrlInput";
import VideoPreview from "./VideoPreview";

type Props = {
  sourceType: SourceType;
  onSourceChange: (type: SourceType) => void;
  selectedFile: File | null;
  inputRef: RefObject<HTMLInputElement | null>;
  onFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onRemoveFile: () => void;
  videoUrl: string;
  onUrlChange: (value: string) => void;
  onUrlPreview: () => void;
  previewUrl: string;
};

export default function VideoSourceSection({
  sourceType,
  onSourceChange,
  selectedFile,
  inputRef,
  onFileChange,
  onRemoveFile,
  videoUrl,
  onUrlChange,
  onUrlPreview,
  previewUrl,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Video size={17} className="text-violet-600" />
        Video Source
      </div>

      <p className="mt-2 text-sm text-slate-500">
        Choose how you want to add your original video.
      </p>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => onSourceChange("upload")}
          className={`rounded-2xl border-2 p-5 text-left transition ${
            sourceType === "upload"
              ? "border-violet-500 bg-violet-50"
              : "border-slate-200 hover:border-violet-300"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
              <UploadCloud size={25} />
            </div>
            {sourceType === "upload" && (
              <Check size={20} className="text-violet-600" />
            )}
          </div>

          <h3 className="font-semibold text-slate-900">
            Upload from Computer
          </h3>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Choose an original video file from your device.
          </p>
        </button>

        <button
          type="button"
          onClick={() => onSourceChange("url")}
          className={`rounded-2xl border-2 p-5 text-left transition ${
            sourceType === "url"
              ? "border-violet-500 bg-violet-50"
              : "border-slate-200 hover:border-violet-300"
          }`}
        >
          <div className="mb-4 flex items-center justify-between">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <Link2 size={25} />
            </div>
            {sourceType === "url" && (
              <Check size={20} className="text-violet-600" />
            )}
          </div>

          <h3 className="font-semibold text-slate-900">
            Import from URL
          </h3>

          <p className="mt-2 text-xs leading-5 text-slate-500">
            Paste a supported video URL and preview it.
          </p>
        </button>
      </div>

      {sourceType === "upload" ? (
        <VideoUpload
          file={selectedFile}
          inputRef={inputRef}
          onChange={onFileChange}
          onRemove={onRemoveFile}
        />
      ) : (
        <VideoUrlInput
          value={videoUrl}
          onChange={onUrlChange}
          onPreview={onUrlPreview}
        />
      )}

      <VideoPreview previewUrl={previewUrl} />
    </div>
  );
}