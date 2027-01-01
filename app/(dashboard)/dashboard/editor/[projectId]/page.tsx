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
  Upload,
  Captions,
  Sparkles,
  Loader2,
} from "lucide-react";

// ---------- Types ----------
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

type GeneratedClip = {
  clipId: string;
  title: string;
  start: number;
  end: number;
  duration: number;
  fileName: string;
  storagePath: string;
  mimeType: string;
  size: number;
  createdAt: string;
};

type TranscriptChunk = {
  chunkNumber: number;
  start: number;
  end: number;
  text: string;
};

// ---------- Component ----------
export default function EditorPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = params.projectId as string;
  const videoRef = useRef<HTMLVideoElement>(null);

  // Video state
  const [videoUrl, setVideoUrl] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  // Clip creation state
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(30);
  const [clips, setClips] = useState<Clip[]>([]);

  // Settings
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [resolution, setResolution] = useState("1080p");
  const [captionEnabled, setCaptionEnabled] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  // Project state
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  // AI analysis state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [selectedChunks, setSelectedChunks] = useState<number[]>([]);

  // Generated clips state
  const [generatedClips, setGeneratedClips] = useState<GeneratedClip[]>([]);
  const [isGeneratingClip, setIsGeneratingClip] = useState(false);

  // Refs
  const hasLoadedRef = useRef(false);
  const previewClipEndRef = useRef<number | null>(null);

  // ---------- Load project + clips ----------
  useEffect(() => {
    const loadProject = async () => {
      try {
        setLoading(true);

        const response = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}`
        );
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Project not found");
        }

        const dbProject = result.project;

        setGeneratedClips(
          Array.isArray(dbProject.generatedClips)
            ? dbProject.generatedClips
            : []
        );

        const currentProject: Project = {
          id: dbProject.id,
          name: dbProject.name,
          description: dbProject.description,
          category: dbProject.category,
          projectType: dbProject.projectType,
          targetAudience: dbProject.targetAudience,
          language: dbProject.language,
          clipFormat: dbProject.clipFormat,
          visibility: dbProject.visibility,
          status: dbProject.status,
          clips: dbProject.clips,
          createdAt: dbProject.createdAt,
          sourceType: dbProject.sourceType,
          sourceUrl: dbProject.source?.sourceUrl,
          sourceFileName: dbProject.source?.fileName,
          videoId: dbProject.source?.videoId,
        };

        setProject(currentProject);

        if (currentProject.clipFormat) {
          setAspectRatio(currentProject.clipFormat);
        }

        if (currentProject.sourceType === "upload" && currentProject.videoId) {
          setVideoUrl(
            `/api/video/${encodeURIComponent(currentProject.videoId)}`
          );
        } else if (
          currentProject.sourceType === "url" &&
          currentProject.sourceUrl
        ) {
          setVideoUrl(currentProject.sourceUrl);
        }

        // Load existing clips from localStorage
        const storedClips = localStorage.getItem("clipschips-clips");
        if (storedClips) {
          const allClips = JSON.parse(storedClips);
          const projectClips = allClips.filter(
            (clip: any) => clip.projectId === projectId
          );
          setClips(projectClips);
        }
      } catch (error) {
        console.error("Project loading error:", error);
        router.push("/dashboard/projects");
      } finally {
        hasLoadedRef.current = true;
        setLoading(false);
      }
    };

    loadProject();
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

  // ---------- Transcript helpers ----------
  const timeline: TranscriptChunk[] =
    analysisResult?.transcription?.timeline ?? [];

  const allSelected =
    timeline.length > 0 && selectedChunks.length === timeline.length;

  const toggleChunk = (num: number) => {
    setSelectedChunks((prev) =>
      prev.includes(num) ? prev.filter((n) => n !== num) : [...prev, num]
    );
  };

  const toggleAllChunks = () => {
    setSelectedChunks(
      allSelected ? [] : timeline.map((c) => c.chunkNumber)
    );
  };

  const copySelectedChunks = () => {
    const selected = timeline.filter((c) =>
      selectedChunks.includes(c.chunkNumber)
    );
    const text = selected
      .map((c) => `[${c.start}s - ${c.end}s] ${c.text}`)
      .join("\n\n");
    navigator.clipboard.writeText(text);
  };

  // ---------- Generate clip from selection ----------
  const createClipFromSelection = async () => {
    if (isGeneratingClip) return;

    const selected = timeline.filter((chunk) =>
      selectedChunks.includes(chunk.chunkNumber)
    );

    if (selected.length === 0) {
      alert("Please select at least one transcript chunk.");
      return;
    }

    setIsGeneratingClip(true);

    try {
      const response = await fetch("/api/clips/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId, selectedChunks }),
      });

      const data = await response.json();

      console.log("your api response:",data)
;
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Clip generation failed.");
      }

      setGeneratedClips((previous) => [...previous, data.clip]);
      setSelectedChunks([]);

      alert("Actual MP4 clip generated successfully!");
    } catch (error) {
      console.error("Clip Generation Error:", error);
      alert(
        error instanceof Error ? error.message : "Unable to generate clip."
      );
    } finally {
      setIsGeneratingClip(false);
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

  // ---------- Manual clips ----------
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
      id: Date.now() + Math.floor(Math.random() * 1000),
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
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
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
    if (!project?.videoId || !project?.id) {
      alert("Project or uploaded video ID not found.");
      return;
    }

    try {
      setIsAnalyzing(true);
      setAnalysisResult(null);

      const response = await fetch("/api/ai/process-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectId: project.id,
          videoId: project.videoId,
          maxClips: 10,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "AI analysis failed.");
      }

      console.log("AI Analysis Result:", result);
      setAnalysisResult(result);
      alert("AI analysis completed successfully!");
    } catch (error) {
      console.error("AI analysis error:", error);
      alert(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setIsAnalyzing(false);
    }
  }, [project?.id, project?.videoId]);

  // ---------- Loading state ----------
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

            {/* Transcript */}
            {timeline.length > 0 && (
              <section className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-500/15 text-violet-400">
                      <Captions className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-semibold">Transcript</h2>
                      <p className="mt-0.5 text-xs text-zinc-500">
                        Click chunks to select, then create a clip
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-white/5 px-3 py-1 text-xs font-medium text-zinc-400">
                      {timeline.length} chunks
                    </span>

                    {selectedChunks.length > 0 && (
                      <span className="rounded-full bg-violet-500/20 px-3 py-1 text-xs font-semibold text-violet-300">
                        {selectedChunks.length} selected
                      </span>
                    )}
                  </div>
                </div>

                {/* Selection toolbar */}
                <div className="mb-4 flex flex-wrap items-center gap-2">
                  <button
                    onClick={toggleAllChunks}
                    className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
                  >
                    {allSelected ? "Deselect all" : "Select all"}
                  </button>

                  {selectedChunks.length > 0 && (
                    <>
                      <button
                        onClick={createClipFromSelection}
                        disabled={
                          isGeneratingClip || selectedChunks.length === 0
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isGeneratingClip ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Scissors className="h-3.5 w-3.5" />
                        )}
                        {isGeneratingClip
                          ? "Generating MP4..."
                          : "Create Clip from Selection"}
                      </button>

                      <button
                        onClick={copySelectedChunks}
                        className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-300 transition hover:bg-white/10"
                      >
                        Copy selected
                      </button>
                    </>
                  )}
                </div>

                {/* Timeline */}
                <ol className="relative space-y-3 border-l-2 border-white/10 pl-6">
                  {timeline.map((chunk) => {
                    const isSelected = selectedChunks.includes(
                      chunk.chunkNumber
                    );

                    return (
                      <li key={chunk.chunkNumber} className="relative">
                        <span
                          className={`absolute -left-[31px] top-4 flex h-4 w-4 items-center justify-center rounded-full border-2 border-[#12121c] ring-2 transition ${
                            isSelected
                              ? "bg-violet-500 ring-violet-500/30"
                              : "bg-zinc-600 ring-white/5"
                          }`}
                        />

                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => toggleChunk(chunk.chunkNumber)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              toggleChunk(chunk.chunkNumber);
                            }
                          }}
                          className={`cursor-pointer rounded-xl border p-4 transition ${
                            isSelected
                              ? "border-violet-500/50 bg-violet-500/10 shadow-lg shadow-violet-500/5"
                              : "border-white/10 bg-white/[0.03] hover:border-violet-500/30 hover:bg-white/[0.05]"
                          }`}
                        >
                          <div className="mb-2 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <span
                                className={`flex h-4 w-4 items-center justify-center rounded border transition ${
                                  isSelected
                                    ? "border-violet-500 bg-violet-500 text-white"
                                    : "border-white/20 bg-white/5"
                                }`}
                              >
                                {isSelected && (
                                  <svg
                                    className="h-3 w-3"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="3"
                                  >
                                    <path d="M20 6L9 17l-5-5" />
                                  </svg>
                                )}
                              </span>

                              <span className="inline-flex items-center rounded-md bg-violet-500/15 px-2 py-0.5 text-xs font-semibold text-violet-300">
                                Chunk {chunk.chunkNumber}
                              </span>
                            </div>

                            <span className="inline-flex items-center gap-1 font-mono text-xs text-zinc-500">
                              {chunk.start}s – {chunk.end}s
                            </span>
                          </div>

                          <p className="text-sm leading-7 text-zinc-300">
                            {chunk.text}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </section>
            )}

            {/* Generated MP4 Clips */}
            <div className="rounded-2xl border border-white/10 bg-[#12121c] p-5">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold">Generated MP4 Clips</h2>
                  <p className="mt-1 text-xs text-zinc-500">
                    Your generated clips are saved in MongoDB and local storage.
                  </p>
                </div>
                <Scissors className="h-5 w-5 text-violet-400" />
              </div>

              {generatedClips.length === 0 ? (
                <div className="rounded-xl border border-dashed border-white/10 py-10 text-center">
                  <Film className="mx-auto h-8 w-8 text-zinc-600" />
                  <p className="mt-3 text-sm text-zinc-400">
                    No generated clips yet.
                  </p>
                  <p className="mt-1 text-xs text-zinc-600">
                    Select transcript chunks to generate your first MP4.
                  </p>
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {generatedClips.map((clip) => {
                    const clipUrl = `/api/clips/${encodeURIComponent(
                      clip.clipId
                    )}?projectId=${encodeURIComponent(projectId)}`;

                    return (
                      <div
                        key={clip.clipId}
                        className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]"
                      >
                        <video
                          src={clipUrl}
                          controls
                          preload="metadata"
                          playsInline
                          className="aspect-video w-full bg-black object-contain"
                        />

                        <div className="p-4">
                          <h3 className="text-sm font-semibold">
                            {clip.title}
                          </h3>

                          <p className="mt-2 text-xs text-zinc-500">
                            {formatTime(clip.start)} –{" "}
                            {formatTime(clip.end)} ·{" "}
                            {formatTime(clip.duration)}
                          </p>

                          <p className="mt-1 text-xs text-zinc-600">
                            {clip.fileName}
                          </p>

                          <a
                            href={`${clipUrl}&download=1`}
                            download={clip.fileName}
                            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-violet-500"
                          >
                            <Download className="h-4 w-4" />
                            Download MP4
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Right Settings Panel */}
          <aside className="space-y-5">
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