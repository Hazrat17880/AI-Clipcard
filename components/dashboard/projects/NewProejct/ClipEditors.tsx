"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clapperboard,
  Loader2,
} from "lucide-react";

import ProjectDetails, {
  type Project,
} from "@/components/dashboard/projects/NewProejct/projectDetails";
import VideoSource from "@/components/dashboard/projects/NewProejct/VideoSource";
import ClipEditor from "@/components/dashboard/projects/NewProejct/ClipEditors";
import ClipsList, {
  type Clip,
} from "@/components/dashboard/projects/NewProejct/ClipList";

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
      const stored = localStorage.getItem("clipschips-projects");
      const list: Project[] = stored ? JSON.parse(stored) : [];
      const found = list.find((p) => p.id === projectId);

      if (!found) {
        setNotFound(true);
        return;
      }

      setProject(found);

      // Resolve video source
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

      // Clips
      const clipsRaw = localStorage.getItem("clipschips-clips");
      const allClips: Clip[] = clipsRaw ? JSON.parse(clipsRaw) : [];
      setClips(allClips.filter((c) => c.projectId === projectId));
    } catch {
      setNotFound(true);
    }
  }, [projectId]);

  const handleVideoChange = (url: string, file?: File) => {
    setVideoSrc(url);
    setNeedReselect(false);

    try {
      sessionStorage.setItem(
        "clipschips-pending-upload",
        JSON.stringify({
          projectId,
          fileName: file?.name,
          fileSize: file?.size,
          fileType: file?.type,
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

        {/* 1. PROJECT DETAILS */}
        <ProjectDetails project={project} />

        {/* 2. VIDEO + EDITOR */}
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          {/* Video Source */}
          <div className="lg:col-span-5">
            <VideoSource
              videoSrc={videoSrc}
              sourceType={project.sourceType}
              sourceUrl={project.sourceUrl}
              sourceFileName={project.sourceFileName}
              onVideoChange={handleVideoChange}
            />
          </div>

          {/* Clip Editor */}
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
                  <p className="text-sm font-semibold text-slate-700">
                    Editor unavailable
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Select a video source to start editing.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* 3. CLIPS LIST */}
        <div className="mt-6">
          <ClipsList clips={clips} />
        </div>
      </div>
    </div>
  );
}