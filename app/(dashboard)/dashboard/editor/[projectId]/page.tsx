"use client";

import { useEffect, useRef, useState, useCallback } from "react";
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
  Sparkles,
  Loader2,
} from "lucide-react";

type Clip = {
  id: number;
  name: string;
  start: number;
  end: number;
};

type Project = {
  id: string;
  name: string;
  description?: string;
  category?: string;
  projectType?: string;
  targetAudience?: string;
  language?: string;
  clipFormat?: string;
  visibility?: string;
  status?: string;
  clips?: number;
  createdAt?: string;
  sourceType?: "upload" | "url";
  sourceUrl?: string;
  sourceFileName?: string;
  videoId?: string;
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

  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  // ✅ Guard so we don't overwrite localStorage before initial load completes
  const hasLoadedRef = useRef(false);

  // Preview mode: pause at clip.end when user hits "Play Clip"
  const previewClipEndRef = useRef<number | null>(null);

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // ---------- Load project + clips ----------
  useEffect(() => {
    const stored = localStorage.getItem("clipschips-projects");

    if (!stored) {
      router.push("/dashboard/projects");
      return;
    }

    try {
      const projects = JSON.parse(stored);

      if (!Array.isArray(projects)) {
        throw new Error("Invalid project data");
      }

      const currentProject = projects.find(
        (item: Project) => item.id === projectId
      );

      if (!currentProject) {
        router.push("/dashboard/projects");
        return;
      }

      setProject(currentProject);

      if (currentProject.clipFormat) {
        setAspectRatio(currentProject.clipFormat);
      }

      // Resolve video source
      if (currentProject.sourceType === "upload" && currentProject.videoId) {
        setVideoUrl(`/api/video/${encodeURIComponent(currentProject.videoId)}`);
      } else if (
        currentProject.sourceType === "url" &&
        currentProject.sourceUrl
      ) {
        setVideoUrl(currentProject.sourceUrl);
      } else {
        const pendingRaw = sessionStorage.getItem("clipschips-pending-upload");
        if (pendingRaw) {
          const meta = JSON.parse(pendingRaw);
          if (meta.projectId === projectId && meta.previewUrl) {
            setVideoUrl(meta.previewUrl);
          }
        }
      }

      // Load saved clips for this project
      const clipsRaw = localStorage.getItem("clipschips-clips");
      if (clipsRaw) {
        const allClips: (Clip & { projectId?: string })[] = JSON.parse(clipsRaw);
        const projectClips = allClips
          .filter((c) => c.projectId === projectId)
          .map((c) => ({
            id: c.id,
            name: c.name,
            start: c.start,
            end: c.end,
          }));
        setClips(projectClips);
      }
    } catch (error) {
      console.error("Project loading error:", error);
      router.push("/dashboard/projects");
    } finally {
      hasLoadedRef.current = true;
      setLoading(false);
    }
  }, [projectId, router]);

  // ---------- Save clips to localStorage ----------
  useEffect(() => {
    if (!projectId || !hasLoadedRef.current) return;

    try {
      const stored = localStorage.getItem("clipschips-clips");
      const allClips: (Clip & { projectId?: string })[] = stored
        ? JSON.parse(stored)
        : [];

      const otherClips = allClips.filter((c) => c.projectId !== projectId);
      const projectClips = clips.map((c) => ({ ...c, projectId }));

      localStorage.setItem(
        "clipschips-clips",
        JSON.stringify([...otherClips, ...projectClips])
      );
    } catch {
      // ignore
    }
  }, [clips, projectId]);

  // ---------- Video upload ----------
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      alert("Please select a valid video file.");
      return;
    }

    const url = URL.createObjectURL(file);
    setVideoUrl(url);

    try {
      const stored = localStorage.getItem("clipschips-projects");
      if (!stored) return;

      const projects: Project[] = JSON.parse(stored);
      const updated = projects.map((p) =>
        p.id === projectId
          ? { ...p, sourceType: "upload", sourceFileName: file.name }
          : p
      );
      localStorage.setItem("clipschips-projects", JSON.stringify(updated));

      sessionStorage.setItem(
        "clipschips-pending-upload",
        JSON.stringify({
          projectId,
          fileName: file.name,
          fileSize: file.size,
          fileType: file.type,
          previewUrl: url,
        })
      );
    } catch {
      // ignore
    }
  };

  // ---------- Playback ----------
  const togglePlayback = async () => {
    if (!videoRef.current || !videoUrl) return;

    previewClipEndRef.current = null;

    if (videoRef.current.paused) {
      await videoRef.current.play();
      setIsPlaying(true);
    } else {
      videoRef.current.pause();
      setIsPlaying(false);
    }
  };

  const playClip = async (clip: Clip) => {
    const video = videoRef.current;
    if (!video) return;

    try {
      previewClipEndRef.current = clip.end;
      video.currentTime = clip.start;
      setCurrentTime(clip.start);
      await video.play();
      setIsPlaying(true);
    } catch (error) {
      console.error("Clip playback error:", error);
    }
  };

  const handleTimeUpdate = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const video = e.currentTarget;
    const time = video.currentTime;

    setCurrentTime(time);

    if (
      previewClipEndRef.current !== null &&
      time >= previewClipEndRef.current - 0.05
    ) {
      video.pause();
      setIsPlaying(false);
      previewClipEndRef.current = null;
    }
  };

  const handleSeek = (value: number) => {
    if (!videoRef.current) return;
    previewClipEndRef.current = null;
    videoRef.current.currentTime = value;
    setCurrentTime(value);
  };

  // ---------- Clips ----------
  const addClip = () => {
    if (endTime <= startTime) {
      alert("End time must be greater than start time.");
      return;
    }
    if (startTime < 0) {
      alert("Start time cannot be negative.");
      return;
    }
    if (duration > 0 && endTime > duration) {
      alert("Clip end time cannot exceed video duration.");
      return;
    }
    if (duration > 0 && startTime >= duration) {
      alert("Clip start time cannot exceed video duration.");
      return;
    }

    const newClip: Clip = {
      id: Date.now() + Math.floor(Math.random() * 1000), // avoid collisions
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
    if (!isFinite(seconds) || seconds < 0) return "00:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  };

  // ---------- Export ----------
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

    console.log("Export payload:", {
      projectId,
      clips,
      aspectRatio,
      resolution,
      captionEnabled,
    });

    setTimeout(() => {
      setIsExporting(false);
      alert(
        `Export ready.\nClips: ${clips.length}\nRatio: ${aspectRatio}\nResolution: ${resolution}\nCaptions: ${
          captionEnabled ? "On" : "Off"
        }`
      );
    }, 1000);
  };

  // ---------- AI analysis ----------
  const handleAnalyze = useCallback(async () => {
    if (!project?.videoId) {
      alert("Uploaded video ID not found.");
      return;
    }

    try {
      setIsAnalyzing(true);

      const response = await fetch("/api/ai/process-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          videoId: project.videoId,
          maxClips: 10,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "AI analysis failed.");
      }

      console.log("AI Analysis Result:", result);
      alert("AI analysis completed successfully!");
    } catch (error) {
      console.error("AI analysis error:", error);
      alert(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setIsAnalyzing(false);
    }
  }, [project?.videoId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090f] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-violet-500" />
      </main>
    );
  }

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
                  Project: {project?.name || "Loading..."}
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
              {isExporting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Preparing...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Export Clips
                </>
              )}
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
                  onClick={() => document.getElementById("video-upload")?.click()}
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
                    playsInline
                    preload="metadata"
                    className="max-h-[440px] max-w-full rounded-lg"
                    onLoadedMetadata={(e) => {
                      const d = e.currentTarget.duration || 0;
                      setDuration(d);
                      setEndTime(Math.min(30, d || 0));
                    }}
                    onTimeUpdate={handleTimeUpdate}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                    onEnded={() => {
                      setIsPlaying(false);
                      previewClipEndRef.current = null;
                    }}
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

              <div className="mb-6 overflow-hidden rounded-xl border border-white/10 bg-black/30 p-4">
                <div className="mb-3 flex justify-between text-xs text-zinc-500">
                  <span>00:00</span>
                  <span>{formatTime(duration)}</span>
                </div>

                <div className="relative h-12 overflow-hidden rounded-lg bg-zinc-800">
                  {duration === 0 && (
                    <div className="flex h-full items-center justify-center text-xs text-zinc-500">
                      Load a video to see the timeline
                    </div>
                  )}

                  {clips.map((clip) => {
                    const left = duration ? (clip.start / duration) * 100 : 0;
                    const width = duration
                      ? ((clip.end - clip.start) / duration) * 100
                      : 10;

                    return (
                      <div
                        key={clip.id}
                        className="absolute top-0 flex h-full items-center justify-center overflow-hidden rounded-md border border-violet-300/40 bg-violet-600/70 text-[10px] font-semibold"
                        style={{
                          left: `${left}%`,
                          width: `${Math.max(width, 1)}%`,
                        }}
                        title={clip.name}
                      >
                        {clip.name}
                      </div>
                    );
                  })}

                  {videoUrl && duration > 0 && (
                    <div
                      className="absolute top-0 h-full w-0.5 bg-white"
                      style={{ left: `${(currentTime / duration) * 100}%` }}
                    />
                  )}
                </div>
              </div>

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
                        <h3 className="text-sm font-semibold">{clip.name}</h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          {formatTime(clip.start)} – {formatTime(clip.end)}
                          {" · "}
                          {formatTime(clip.end - clip.start)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => playClip(clip)}
                          className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/10 hover:text-white"
                          title="Preview clip"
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
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <div className="mb-5 flex items-center gap-2">
                <Settings2 className="h-5 w-5 text-violet-400" />
                <h2 className="font-semibold">Export Settings</h2>
              </div>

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

            <div className="rounded-2xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-blue-500/5 p-5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-violet-400" />
                <h2 className="font-semibold">AI Suggestions</h2>
              </div>

              <p className="mt-3 text-sm leading-6 text-zinc-400">
                Let AI find the most engaging moments in your video and suggest
                clips automatically.
              </p>

              <button
                disabled={!videoUrl || !project?.videoId || isAnalyzing}
                onClick={handleAnalyze}
                className="mt-4 w-full rounded-xl border border-violet-500/30 bg-violet-500/10 py-3 text-sm font-semibold text-violet-300 transition hover:bg-violet-500/20 disabled:opacity-40"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="mr-2 inline h-4 w-4 animate-spin" />
                    Analyzing Video...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 inline h-4 w-4" />
                    Analyze with AI
                  </>
                )}
              </button>
            </div>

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
                <div className="flex justify-between">
                  <span className="text-zinc-500">Duration</span>
                  <span>{formatTime(duration)}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}