
"use client";

import { useRef, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Film,
  Play,
  Pause,
  Scissors,
  Plus,
  Trash2,
  Upload,
  Captions,
  Settings2,
  Volume2,
  Maximize2,
  Sparkles,
} from "lucide-react";

type Clip = {
  id: number;
  name: string;
  start: number;
  end: number;
};

export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const videoRef = useRef<HTMLVideoElement>(null);

  const [videoUrl, setVideoUrl] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(30);

  const [clips, setClips] = useState<Clip[]>([]);
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [resolution, setResolution] = useState("1080p");
  const [captionEnabled, setCaptionEnabled] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const handleVideoUpload = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("video/")) {
      alert("Please select a valid video file.");
      return;
    }

    const url = URL.createObjectURL(file);
    setVideoUrl(url);
  };

  const togglePlayback = async () => {
    if (!videoRef.current || !videoUrl) return;

    if (videoRef.current.paused) {
      await videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleSeek = (value: number) => {
    if (!videoRef.current) return;

    videoRef.current.currentTime = value;
    setCurrentTime(value);
  };

  const addClip = () => {
    if (endTime <= startTime) {
      alert("End time must be greater than start time.");
      return;
    }

    if (duration > 0 && endTime > duration) {
      alert("Clip end time cannot exceed video duration.");
      return;
    }

    const newClip: Clip = {
      id: Date.now(),
      name: `Clip ${clips.length + 1}`,
      start: startTime,
      end: endTime,
    };

    setClips((prev) => [...prev, newClip]);
  };

  const deleteClip = (id: number) => {
    setClips((prev) => prev.filter((clip) => clip.id !== id));
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  const handleExport = () => {
    if (!videoUrl) {
      alert("Please upload a video first.");
      return;
    }

    if (clips.length === 0) {
      alert("Please create at least one clip.");
      return;
    }

    setIsExporting(true);

    // Connect this with your FFmpeg export API later.
    setTimeout(() => {
      setIsExporting(false);
      alert("Export UI is ready. Connect the FFmpeg API to render your clips.");
    }, 1000);
  };

  return (
    <main className="min-h-screen bg-[#09090f] text-white">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#10101a]/95 backdrop-blur-xl">
        <div className="flex min-h-16 flex-wrap items-center justify-between gap-4 px-4 py-3 lg:px-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push(`/dashboard/projects/${projectId}`)}
              className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Back to project"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-600">
                <Film className="h-5 w-5" />
              </div>

              <div>
                <h1 className="text-sm font-bold">AI Clipcard Editor</h1>
                <p className="text-xs text-zinc-500">
                  Project: {projectId}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs text-zinc-500 sm:block">
              All changes are local
            </span>

            <button
              onClick={handleExport}
              disabled={isExporting}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              {isExporting ? "Preparing..." : "Export Clips"}
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] p-4 lg:p-6">
        <div className="grid gap-6 xl:grid-cols-[1fr_320px]">

          {/* Main Editor */}
          <section className="min-w-0 space-y-5">

            {/* Video Preview */}
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#12121c]">
              <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
                <div>
                  <h2 className="font-semibold">Video Preview</h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Preview and select your video moments
                  </p>
                </div>

                <button
                  onClick={() =>
                    document.getElementById("video-upload")?.click()
                  }
                  className="inline-flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs font-medium transition hover:bg-white/10"
                >
                  <Upload className="h-4 w-4" />
                  Upload Video
                </button>

                <input
                  id="video-upload"
                  type="file"
                  accept="video/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
              </div>

              <div className="flex min-h-[300px] items-center justify-center bg-black p-4 sm:min-h-[440px]">
                {videoUrl ? (
                  <video
                    ref={videoRef}
                    src={videoUrl}
                    controls={false}
                    className="max-h-[440px] max-w-full rounded-lg"
                    onLoadedMetadata={(e) => {
                      setDuration(e.currentTarget.duration);
                      setEndTime(
                        Math.min(30, e.currentTarget.duration)
                      );
                    }}
                    onTimeUpdate={(e) => {
                      setCurrentTime(e.currentTarget.currentTime);
                    }}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => setIsPlaying(false)}
                  />
                ) : (
                  <div className="text-center">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl border border-white/10 bg-white/5">
                      <Film className="h-9 w-9 text-violet-400" />
                    </div>

                    <h3 className="mt-5 text-lg font-semibold">
                      No video selected
                    </h3>

                    <p className="mt-2 text-sm text-zinc-500">
                      Upload a video to start editing your clips.
                    </p>

                    <button
                      onClick={() =>
                        document.getElementById("video-upload")?.click()
                      }
                      className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-500"
                    >
                      Choose Video
                    </button>
                  </div>
                )}
              </div>

              {/* Playback Controls */}
              <div className="border-t border-white/10 p-4">
                <div className="flex items-center gap-4">
                  <button
                    onClick={togglePlayback}
                    disabled={!videoUrl}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600 transition hover:bg-violet-500 disabled:opacity-40"
                    aria-label={isPlaying ? "Pause video" : "Play video"}
                  >
                    {isPlaying ? (
                      <Pause className="h-5 w-5 fill-white" />
                    ) : (
                      <Play className="h-5 w-5 fill-white" />
                    )}
                  </button>

                  <span className="w-12 text-xs tabular-nums text-zinc-400">
                    {formatTime(currentTime)}
                  </span>

                  <input
                    type="range"
                    min={0}
                    max={duration || 100}
                    step={0.1}
                    value={currentTime}
                    onChange={(e) => handleSeek(Number(e.target.value))}
                    disabled={!videoUrl}
                    className="h-1.5 flex-1 cursor-pointer accent-violet-500"
                  />

                  <span className="w-12 text-right text-xs tabular-nums text-zinc-400">
                    {formatTime(duration)}
                  </span>
                </div>
              </div>
            </div>

            {/* Timeline */}
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">Clip Timeline</h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Select start and end times for your clips.
                  </p>
                </div>

                <span className="rounded-lg bg-violet-500/10 px-3 py-1.5 text-xs font-medium text-violet-300">
                  {clips.length} Clips
                </span>
              </div>

              {/* Timeline Track */}
              <div className="mb-6 overflow-hidden rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="mb-3 flex justify-between text-xs text-zinc-500">
                  <span>00:00</span>
                  <span>{formatTime(duration)}</span>
                </div>

                <div className="relative h-12 overflow-hidden rounded-lg bg-zinc-800">
                  {clips.map((clip) => {
                    const left = duration
                      ? (clip.start / duration) * 100
                      : 0;

                    const width = duration
                      ? ((clip.end - clip.start) / duration) * 100
                      : 10;

                    return (
                      <div
                        key={clip.id}
                        className="absolute top-0 flex h-full items-center justify-center overflow-hidden rounded-md border border-violet-300/40 bg-violet-600/70 text-[10px] font-semibold"
                        style={{
                          left: `${left}%`,
                          width: `${width}%`,
                        }}
                        title={clip.name}
                      >
                        {clip.name}
                      </div>
                    );
                  })}

                  {videoUrl && (
                    <div
                      className="absolute top-0 h-full w-0.5 bg-white"
                      style={{
                        left: `${
                          duration ? (currentTime / duration) * 100 : 0
                        }%`,
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Clip Selection */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-400">
                    Start Time (seconds)
                  </label>

                  <input
                    type="number"
                    min={0}
                    max={duration || undefined}
                    step="0.1"
                    value={startTime}
                    onChange={(e) => setStartTime(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-zinc-400">
                    End Time (seconds)
                  </label>

                  <input
                    type="number"
                    min={0}
                    max={duration || undefined}
                    step="0.1"
                    value={endTime}
                    onChange={(e) => setEndTime(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-sm outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-zinc-500">
                  Selected duration:{" "}
                  <span className="font-semibold text-violet-300">
                    {formatTime(Math.max(0, endTime - startTime))}
                  </span>
                </p>

                <button
                  onClick={addClip}
                  disabled={!videoUrl}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold transition hover:bg-violet-500 disabled:opacity-40"
                >
                  <Plus className="h-4 w-4" />
                  Add Clip
                </button>
              </div>
            </div>

            {/* Created Clips */}
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">Created Clips</h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Manage your selected video clips.
                  </p>
                </div>

                <Scissors className="h-5 w-5 text-violet-400" />
              </div>

              {clips.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                  <Scissors className="mx-auto h-8 w-8 text-zinc-600" />
                  <p className="mt-3 text-sm text-zinc-400">
                    No clips created yet.
                  </p>
                  <p className="mt-1 text-xs text-zinc-600">
                    Select a start and end time to create your first clip.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {clips.map((clip) => (
                    <div
                      key={clip.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-4"
                    >
                      <div>
                        <h3 className="text-sm font-semibold">
                          {clip.name}
                        </h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          {formatTime(clip.start)} – {formatTime(clip.end)}
                          {" · "}
                          {formatTime(clip.end - clip.start)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleSeek(clip.start)}
                          className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
                          title="Preview clip start"
                        >
                          <Play className="h-4 w-4" />
                        </button>

                        <button
                          onClick={() => deleteClip(clip.id)}
                          className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                          title="Delete clip"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Right Settings Panel */}
          <aside className="space-y-5">

            {/* Export Settings */}
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <div className="mb-5 flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-violet-400" />
                <h2 className="font-semibold">Export Settings</h2>
              </div>

              {/* Aspect Ratio */}
              <div className="mb-5">
                <label className="mb-3 block text-xs font-medium text-zinc-400">
                  Aspect Ratio
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {["9:16", "16:9", "1:1"].map((ratio) => (
                    <button
                      key={ratio}
                      onClick={() => setAspectRatio(ratio)}
                      className={`rounded-lg border px-2 py-3 text-xs font-semibold transition ${
                        aspectRatio === ratio
                          ? "border-violet-500 bg-violet-500/10 text-violet-300"
                          : "border-white/10 bg-white/5 text-zinc-400 hover:bg-white/10"
                      }`}
                    >
                      {ratio}
                    </button>
                  ))}
                </div>
              </div>

              {/* Resolution */}
              <div className="mb-5">
                <label className="mb-3 block text-xs font-medium text-zinc-400">
                  Resolution
                </label>

                <select
                  value={resolution}
                  onChange={(e) => setResolution(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-[#09090f] px-4 py-3 text-sm text-white outline-none focus:border-violet-500"
                >
                  <option value="720p">720p HD</option>
                  <option value="1080p">1080p Full HD</option>
                  <option value="original">Original Quality</option>
                </select>
              </div>

              {/* Captions */}
              <div className="flex items-center justify-between border-t border-white/10 pt-5">
                <div className="flex items-center gap-3">
                  <Captions className="h-5 w-5 text-violet-400" />
                  <div>
                    <p className="text-sm font-medium">Captions</p>
                    <p className="text-xs text-zinc-500">
                      Include subtitles
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setCaptionEnabled(!captionEnabled)}
                  role="switch"
                  aria-checked={captionEnabled}
                  className={`relative h-6 w-11 rounded-full transition ${
                    captionEnabled ? "bg-violet-600" : "bg-zinc-700"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                      captionEnabled ? "left-6" : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Quick Durations */}
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <h2 className="mb-4 font-semibold">Quick Clip Duration</h2>

              <div className="grid grid-cols-2 gap-2">
                {[10, 30, 40, 60].map((seconds) => (
                  <button
                    key={seconds}
                    onClick={() => {
                      setStartTime(currentTime);
                      setEndTime(
                        Math.min(
                          currentTime + seconds,
                          duration || currentTime + seconds
                        )
                      );
                    }}
                    className="rounded-xl border border-white/10 bg-white/5 py-3 text-sm font-medium text-zinc-300 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-violet-300"
                  >
                    {seconds} Seconds
                  </button>
                ))}
              </div>
            </div>

            {/* AI Suggestions */}
            <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-400" />
                <h2 className="font-semibold">AI Suggestions</h2>
              </div>

              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Let AI find the most engaging moments in your video and
                suggest clips automatically.
              </p>

              <button
                disabled={!videoUrl}
                onClick={() =>
                  alert("Gemini AI analysis API will be connected next.")
                }
                className="mt-4 w-full rounded-xl border border-violet-500/30 bg-violet-500/10 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20 disabled:opacity-40"
              >
                <Sparkles className="mr-2 inline h-4 w-4" />
                Analyze with AI
              </button>
            </div>

            {/* Current Settings */}
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <h2 className="mb-4 text-sm font-semibold">Current Settings</h2>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between">
                  <span className="text-zinc-500">Aspect Ratio</span>
                  <span>{aspectRatio}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-500">Resolution</span>
                  <span>{resolution}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-500">Captions</span>
                  <span>{captionEnabled ? "Enabled" : "Disabled"}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-zinc-500">Total Clips</span>
                  <span>{clips.length}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
