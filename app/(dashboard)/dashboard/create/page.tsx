
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clapperboard,
  CloudUpload,
  Film,
  Link as LinkIcon,
  Loader2,
  Play,
  Upload,
  Video,
  X,
  Clock3,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

type VideoSource = "youtube" | "direct" | "upload";

type VideoInfo = {
  valid: boolean;
  source?: "youtube" | "direct";
  title?: string;
  thumbnail?: string | null;
  contentType?: string;
  message?: string;
};

export default function CreatePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [source, setSource] = useState<VideoSource | null>(null);
  const [videoPreview, setVideoPreview] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [contentType, setContentType] = useState("");
  const [duration, setDuration] = useState<number | null>(null);
  const [file, setFile] = useState<File | null>(null);

  // Format video duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${mins}:${String(secs).padStart(2, "0")}`;
  };

  // Fetch and validate video information
  const fetchVideoInfo = useCallback(async (videoUrl: string) => {
    setLoading(true);
    setError("");
    setVideoPreview("");
    setVideoTitle("");
    setThumbnail("");
    setContentType("");
    setDuration(null);

    try {
      const response = await fetch("/api/video/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: videoUrl }),
      });

      const data: VideoInfo = await response.json();

      if (!response.ok || !data.valid || !data.source) {
        setError(data.message || "Unable to verify this video.");
        return;
      }

      setSource(data.source);
      setVideoTitle(data.title || "Direct Video");
      setThumbnail(data.thumbnail || "");
      setContentType(data.contentType || "");

      if (data.source === "youtube") {
        const parsedUrl = new URL(videoUrl);
        let videoId = "";

        if (parsedUrl.hostname.includes("youtu.be")) {
          videoId = parsedUrl.pathname.slice(1);
        } else {
          videoId =
            parsedUrl.searchParams.get("v") ||
            parsedUrl.pathname.split("/").filter(Boolean).pop() ||
            "";
        }

        setVideoPreview(
          `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`
        );
      } else {
        setVideoPreview(videoUrl);
      }
    } catch {
      setError("Unable to fetch video information. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Automatically receive URL from Dashboard
  useEffect(() => {
    const receivedUrl = searchParams.get("url");

    if (receivedUrl) {
      setUrl(receivedUrl);
      fetchVideoInfo(receivedUrl);
    }
  }, [searchParams, fetchVideoInfo]);

  // Manually fetch URL
  const handleUrlSubmit = () => {
    if (!url.trim()) {
      setError("Please paste a video URL first.");
      return;
    }

    try {
      const parsedUrl = new URL(url.trim());

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        setError("Only HTTP and HTTPS URLs are supported.");
        return;
      }
    } catch {
      setError("Please enter a valid URL.");
      return;
    }

    fetchVideoInfo(url.trim());
  };

  // Upload video
  const handleFileUpload = (selectedFile?: File) => {
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      return;
    }

    if (videoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreview);
    }

    const previewUrl = URL.createObjectURL(selectedFile);

    setFile(selectedFile);
    setUrl("");
    setSource("upload");
    setVideoTitle(selectedFile.name);
    setVideoPreview(previewUrl);
    setThumbnail("");
    setContentType(selectedFile.type);
    setDuration(null);
    setError("");
  };

  // Remove selected video
  const resetVideo = () => {
    if (videoPreview.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreview);
    }

    setUrl("");
    setFile(null);
    setSource(null);
    setVideoPreview("");
    setVideoTitle("");
    setThumbnail("");
    setContentType("");
    setDuration(null);
    setError("");
  };

  // Continue to next step
  



const handleContinue = async () => {
  if (!videoPreview || !source || loading) return;

  setLoading(true);
  setError("");

  try {
    let response: Response;

    if (source === "upload") {
      if (!file) {
        throw new Error("Please select a video file again.");
      }

      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", videoTitle);

      response = await fetch("/api/video/upload", {
        method: "POST",
        body: formData,
      });
    } else {
      response = await fetch("/api/video/import", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url.trim(),
          title: videoTitle,
        }),
      });
    }

    const result = await response.json();

    if (!response.ok || !result.success) {
      throw new Error(result.message || "Video import failed.");
    }

    router.push(`/dashboard/editor/${result.projectId}`);
  } catch (error) {
    setError(
      error instanceof Error
        ? error.message
        : "Unable to import video."
    );
  } finally {
    setLoading(false);
  }
};




  return (
    <div className="min-h-screen bg-slate-50/50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/dashboard")}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to Dashboard
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
              <Clapperboard size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Create New Project
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Upload your video or paste a video URL to get started.
              </p>
            </div>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">

          {!videoPreview ? (
            <>
              {/* Upload Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFileUpload(e.dataTransfer.files?.[0]);
                }}
                className="group cursor-pointer rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50/70 px-5 py-12 text-center transition hover:border-violet-400 hover:bg-violet-50/40 sm:py-16"
              >
                <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 transition group-hover:scale-105">
                  <CloudUpload size={32} />
                </div>

                <h2 className="text-lg font-semibold text-slate-900">
                  Upload your video
                </h2>

                <p className="mt-2 text-sm text-slate-500">
                  Drag and drop your video here, or click to browse.
                </p>

                <button
                  type="button"
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:bg-violet-700"
                >
                  <Upload size={17} />
                  Choose Video
                </button>

                <p className="mt-4 text-xs text-slate-400">
                  MP4, MOV, WebM and other browser-supported video formats
                </p>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/*"
                  hidden
                  onChange={(e) =>
                    handleFileUpload(e.target.files?.[0])
                  }
                />
              </div>

              {/* Divider */}
              <div className="my-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-slate-200" />
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  OR
                </span>
                <div className="h-px flex-1 bg-slate-200" />
              </div>

              {/* URL Input */}
              <div>
                <label className="mb-3 block text-sm font-semibold text-slate-800">
                  Paste video URL
                </label>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <div className="relative flex-1">
                    <LinkIcon
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      type="url"
                      value={url}
                      onChange={(e) => {
                        setUrl(e.target.value);
                        setError("");
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleUrlSubmit();
                      }}
                      placeholder="https://youtube.com/watch?v=..."
                      className="h-13 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
                    />
                  </div>

                  <button
                    onClick={handleUrlSubmit}
                    disabled={loading || !url.trim()}
                    className="flex h-13 items-center justify-center gap-2 rounded-xl bg-slate-900 px-7 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={18} className="animate-spin" />
                        Fetching...
                      </>
                    ) : (
                      <>
                        Fetch Video
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </div>

                {error && (
                  <p className="mt-3 text-sm font-medium text-red-500">
                    {error}
                  </p>
                )}
              </div>
            </>
          ) : (
            /* Video Preview */
            <div>
              <div className="mb-6 flex items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 size={19} className="text-green-600" />
                    <h2 className="font-semibold text-slate-900">
                      Video Found Successfully
                    </h2>
                  </div>

                  <p className="mt-1 text-sm text-slate-500">
                    Video information fetched. Review it before continuing.
                  </p>
                </div>

                <button
                  onClick={resetVideo}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                >
                  <X size={16} />
                  Remove
                </button>
              </div>

              {/* Video Preview */}
              <div className="overflow-hidden rounded-2xl bg-slate-950">
                {source === "youtube" ? (
                  <iframe
                    src={videoPreview}
                    title="YouTube video preview"
                    className="aspect-video w-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <video
                    src={videoPreview}
                    controls
                    playsInline
                    className="aspect-video w-full"
                    onLoadedMetadata={(e) => {
                      setDuration(e.currentTarget.duration);
                    }}
                    onError={() => {
                      setError(
                        "Video information was found, but this browser cannot play the video."
                      );
                    }}
                  />
                )}
              </div>

              {/* Video Information */}
              <div className="mt-5 rounded-2xl border border-slate-200 p-5">
                <div className="flex items-start gap-4">
                  {thumbnail ? (
                    <img
                      src={thumbnail}
                      alt="Video thumbnail"
                      className="h-20 w-32 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="flex h-20 w-32 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                      <Film size={30} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words text-sm font-semibold text-slate-900">
                      {videoTitle}
                    </h3>

                    <p className="mt-2 text-xs text-slate-500">
                      Source:{" "}
                      {source === "youtube"
                        ? "YouTube"
                        : source === "direct"
                          ? "Direct Video URL"
                          : "Uploaded Video"}
                    </p>

                    {contentType && (
                      <p className="mt-1 text-xs text-slate-500">
                        Format: {contentType}
                      </p>
                    )}

                    {duration !== null && Number.isFinite(duration) && (
                      <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                        <Clock3 size={13} />
                        Duration: {formatDuration(duration)}
                      </p>
                    )}

                    {source === "youtube" && (
                      <p className="mt-1 text-xs text-slate-400">
                        Duration will be fetched in a later step using the YouTube Data API.
                      </p>
                    )}
                  </div>

                  <CheckCircle2
                    size={20}
                    className="shrink-0 text-green-600"
                  />
                </div>
              </div>

              {error && (
                <p className="mt-3 text-sm font-medium text-red-500">
                  {error}
                </p>
              )}

              {/* Actions */}
              <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
                <button
                  onClick={resetVideo}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Choose Another Video
                </button>

                <button
  onClick={handleContinue}
  disabled={loading}
  className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-7 py-3 text-sm font-semibold text-white disabled:opacity-50"
>
  {loading ? (
    <>
      <Loader2 size={18} className="animate-spin" />
      Importing Video...
    </>
  ) : (
    <>
      Continue to Editor
      <ArrowRight size={18} />
    </>
  )}
</button>
              </div>
            </div>
          )}
        </div>

        {/* Information */}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 p-4">
          <Play size={18} className="mt-0.5 shrink-0 text-blue-600" />

          <p className="text-sm leading-6 text-blue-800">
            AI Clipcard checks your video source and displays available
            information. Actual video importing, AI analysis and clip
            generation will be handled in the next processing stage.
          </p>
        </div>
      </div>
    </div>
  );
}
