"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  FolderPlus,
  Video,
  Clapperboard,
  FileVideo,
  Film,
  Loader2,
  Lock,
  Users,
  Calendar,
  UploadCloud,
} from "lucide-react";
import ClipEditor from "@/components/dashboard/projects/NewProejct/ClipEditors";

type Project = {
  id: string;
  name: string;
  description?: string;
  category: string;
  projectType: string;
  targetAudience?: string;
  language: string;
  clipFormat: string;
  visibility: string;
  status: string;
  clips: number;
  createdAt: string;
  sourceType?: "upload" | "url";
  sourceUrl?: string;
  sourceFileName?: string;
};

type Clip = {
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

export default function EditorPage() {
  const params = useParams();
  const projectId = params?.projectId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [clips, setClips] = useState<Clip[]>([]);
  const [videoSrc, setVideoSrc] = useState<string>("");
  const [notFound, setNotFound] = useState(false);
  const [needReselect, setNeedReselect] = useState(false);

  useEffect(() => {
    if (!projectId) return;

    try {
      // 1. Load project
      const stored = localStorage.getItem("clipschips-projects");
      const list: Project[] = stored ? JSON.parse(stored) : [];
      const found = list.find((p) => p.id === projectId);

      if (!found) {
        setNotFound(true);
        return;
      }

      setProject(found);

      // 2. Resolve video source
      if (found.sourceType === "url" && found.sourceUrl) {
        setVideoSrc(found.sourceUrl);
      } else {
        const pendingRaw = sessionStorage.getItem("clipschips-pending-upload");
        if (pendingRaw) {
          const meta = JSON.parse(pendingRaw);
          if (meta.projectId === projectId && meta.previewUrl) {
            setVideoSrc(meta.previewUrl);
          } else {
            setNeedReselect(true);
          }
        } else {
          setNeedReselect(true);
        }
      }

      // 3. Load clips
      const clipsRaw = localStorage.getItem("clipschips-clips");
      const allClips: Clip[] = clipsRaw ? JSON.parse(clipsRaw) : [];
      setClips(allClips.filter((c) => c.projectId === projectId));
    } catch {
      setNotFound(true);
    }
  }, [projectId]);

  const handleReselect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("video/")) return;

    const url = URL.createObjectURL(file);
    setVideoSrc(url);
    setNeedReselect(false);

    try {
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

  const handleSaveClip = (clip: {
    start: number;
    end: number;
    format: string;
    title: string;
    description: string;
    hashtags: string;
  }) => {
    if (!project) return;

    try {
      const stored = localStorage.getItem("clipschips-clips");
      const existing: Clip[] = stored ? JSON.parse(stored) : [];
      const newClip: Clip = {
        ...clip,
        id: `clip-${Date.now()}`,
        projectId: project.id,
        createdAt: new Date().toISOString(),
      };

      localStorage.setItem(
        "clipschips-clips",
        JSON.stringify([...existing, newClip])
      );

      setClips((prev) => [...prev, newClip]);

      const projectsRaw = localStorage.getItem("clipschips-projects");
      const projects: Project[] = projectsRaw ? JSON.parse(projectsRaw) : [];
      const updated = projects.map((p) =>
        p.id === project.id ? { ...p, clips: p.clips + 1 } : p
      );
      localStorage.setItem("clipschips-projects", JSON.stringify(updated));
      setProject((prev) => (prev ? { ...prev, clips: prev.clips + 1 } : prev));
    } catch {
      // ignore
    }
  };

  if (notFound) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="text-center">
          <h1 className="text-xl font-bold text-slate-900">
            Project not found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            This project may have been deleted.
          </p>
          <Link
            href="/dashboard/projects"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
          >
            <ArrowLeft size={16} />
            Back to Projects
          </Link>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <Loader2 size={28} className="animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <Link
          href="/dashboard/projects"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-violet-600"
        >
          <ArrowLeft size={17} />
          Back to Projects
        </Link>

        {/* TOP: Project Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <FolderPlus size={24} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                  Project
                </p>
                <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                  {project.name}
                </h1>
              </div>
            </div>

            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
              {project.status}
            </span>
          </div>

          {project.description && (
            <p className="mt-4 text-sm leading-6 text-slate-600">
              {project.description}
            </p>
          )}

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <DetailItem label="Category" value={project.category} />
            <DetailItem label="Project Type" value={project.projectType} />
            <DetailItem label="Language" value={project.language} />
            <DetailItem label="Clip Format" value={project.clipFormat} />
            <DetailItem
              label="Visibility"
              value={
                project.visibility === "private" ? "Private" : "Organization"
              }
              icon={
                project.visibility === "private" ? (
                  <Lock size={13} />
                ) : (
                  <Users size={13} />
                )
              }
            />
            <DetailItem
              label="Created"
              value={new Date(project.createdAt).toLocaleDateString()}
              icon={<Calendar size={13} />}
            />
            {project.targetAudience && (
              <DetailItem
                label="Target Audience"
                value={project.targetAudience}
              />
            )}
            <DetailItem
              label="Clips"
              value={String(project.clips)}
              icon={<Film size={13} />}
            />
          </div>
        </div>

        {/* VIDEO + EDITOR */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* LEFT: Video */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Video size={17} className="text-violet-600" />
                Source Video
              </div>

              {videoSrc ? (
                <>
                  <div className="overflow-hidden rounded-xl border border-slate-200 bg-black">
                    <video
                      src={videoSrc}
                      controls
                      className="mx-auto max-h-[360px] w-full"
                    />
                  </div>

                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
                    <div className="flex items-center justify-between">
                      <span>Source Type</span>
                      <span className="font-semibold text-slate-700">
                        {project.sourceType === "url" ? "URL" : "Upload"}
                      </span>
                    </div>
                    {project.sourceUrl && (
                      <div className="flex items-start justify-between gap-2">
                        <span className="shrink-0">URL</span>
                        <span className="break-all text-right font-medium text-slate-700">
                          {project.sourceUrl}
                        </span>
                      </div>
                    )}
                    {project.sourceFileName && (
                      <div className="flex items-start justify-between gap-2">
                        <span className="shrink-0">File</span>
                        <span className="break-all text-right font-medium text-slate-700">
                          {project.sourceFileName}
                        </span>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 px-4 py-12 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-slate-500">
                    <FileVideo size={24} />
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-700">
                    {needReselect
                      ? "Please select your video again"
                      : "No video loaded"}
                  </p>
                  <p className="mt-1 max-w-xs text-xs text-slate-500">
                    {needReselect
                      ? "Your browser session refreshed. Select the same file again to continue."
                      : "Upload a video to preview it here."}
                  </p>

                  {needReselect && (
                    <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-700">
                      <UploadCloud size={15} />
                      Select Video
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleReselect}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Editor */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
                <Clapperboard size={17} className="text-violet-600" />
                Clip Editor
              </div>

              {videoSrc ? (
                <ClipEditor
                  videoSrc={videoSrc}
                  defaultFormat={project.clipFormat as "9:16" | "16:9" | "1:1"}
                  onSave={handleSaveClip}
                />
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl bg-slate-50 px-4 py-14 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
                    <Film size={27} />
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-slate-800">
                    Editor unavailable
                  </h3>
                  <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                    Select the video source to start editing clips.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* CLIPS LIST */}
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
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
                    <span>
                      {new Date(clip.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(seconds: number) {
  if (!isFinite(seconds) || seconds < 0) return "00:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function DetailItem({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
      <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        {icon}
        {label}
      </p>
      <p className="mt-1 text-sm font-semibold text-slate-800">{value}</p>
    </div>
  );
}