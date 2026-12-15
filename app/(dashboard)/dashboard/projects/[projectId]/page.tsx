
"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Video,
  Clock3,
  Scissors,
  Download,
  Play,
  Sparkles,
  CalendarDays,
  CheckCircle2,
  MoreHorizontal,
  Pencil,
} from "lucide-react";

const projectData: Record<string, {
  name: string;
  description: string;
  duration: string;
  date: string;
  status: string;
  clips: number;
  color: string;
}> = {
  "project-001": {
    name: "Podcast Highlights",
    description: "Best moments from the latest podcast episode.",
    duration: "45:20",
    date: "December 10, 2026",
    status: "Completed",
    clips: 8,
    color: "from-violet-500 to-indigo-600",
  },
  "project-002": {
    name: "Marketing Campaign",
    description: "Short promotional clips for social media.",
    duration: "18:35",
    date: "December 09, 2026",
    status: "Processing",
    clips: 5,
    color: "from-blue-500 to-cyan-500",
  },
  "project-003": {
    name: "Tech Interview",
    description: "Technology interview and discussion highlights.",
    duration: "32:10",
    date: "December 08, 2026",
    status: "Completed",
    clips: 6,
    color: "from-fuchsia-500 to-purple-600",
  },
  "project-004": {
    name: "Product Review",
    description: "Product review video for YouTube Shorts.",
    duration: "12:45",
    date: "December 07, 2026",
    status: "Failed",
    clips: 0,
    color: "from-orange-500 to-rose-500",
  },
  "project-005": {
    name: "Business Podcast",
    description: "Business and entrepreneurship discussion.",
    duration: "55:12",
    date: "December 06, 2026",
    status: "Completed",
    clips: 12,
    color: "from-emerald-500 to-teal-600",
  },
  "project-006": {
    name: "Educational Video",
    description: "Educational content converted into short clips.",
    duration: "27:40",
    date: "December 05, 2026",
    status: "Processing",
    clips: 0,
    color: "from-pink-500 to-red-500",
  },
};

const mockClips = [
  {
    id: 1,
    title: "The Most Interesting Moment",
    start: "00:02:15",
    end: "00:02:45",
    duration: "30 sec",
    format: "9:16",
  },
  {
    id: 2,
    title: "Important Discussion",
    start: "00:08:20",
    end: "00:08:50",
    duration: "30 sec",
    format: "9:16",
  },
  {
    id: 3,
    title: "Best Podcast Highlight",
    start: "00:15:10",
    end: "00:15:50",
    duration: "40 sec",
    format: "9:16",
  },
];

export default function ProjectDetailsPage() {
  const params = useParams<{ projectId: string }>();
  const projectId = params.projectId;

  const project = projectData[projectId];

  if (!project) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">
            Project not found
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            This project does not exist or may have been removed.
          </p>
          <Link
            href="/dashboard/projects"
            className="mt-5 inline-flex rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white"
          >
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  const hasClips = project.status === "Completed" && project.clips > 0;

  return (
    <main className="min-h-screen bg-slate-50/70 p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Back Navigation */}
        <Link
          href="/dashboard/projects"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-violet-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Projects
        </Link>

        {/* Project Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">
                Project Details
              </span>

              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                project.status === "Completed"
                  ? "bg-green-100 text-green-700"
                  : project.status === "Processing"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-red-100 text-red-700"
              }`}>
                {project.status}
              </span>
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {project.name}
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              {project.description}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Pencil className="h-4 w-4" />
              Rename
            </button>

            <Link
              href={`/dashboard/editor/${projectId}`}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5"
            >
              <Scissors className="h-4 w-4" />
              Open Editor
            </Link>
          </div>
        </div>

        {/* Project Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Video Duration",
              value: project.duration,
              icon: Clock3,
            },
            {
              label: "Generated Clips",
              value: project.clips.toString(),
              icon: Scissors,
            },
            {
              label: "Project Status",
              value: project.status,
              icon: CheckCircle2,
            },
            {
              label: "Created Date",
              value: "Dec 10, 2026",
              icon: CalendarDays,
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm text-slate-500">{stat.label}</p>
                  <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                <p className="mt-4 text-2xl font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Original Video */}
        <section className="grid gap-6 lg:grid-cols-3">

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold text-slate-900">
                  Original Video
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your uploaded source video
                </p>
              </div>

              <button
                type="button"
                aria-label="More video options"
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
              >
                <MoreHorizontal className="h-5 w-5" />
              </button>
            </div>

            <div className={`relative flex aspect-video items-center justify-center bg-gradient-to-br ${project.color}`}>
              <div className="absolute inset-0 bg-black/20" />

              <div className="relative flex h-16 w-16 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-sm">
                <Play className="ml-1 h-8 w-8 fill-white" />
              </div>

              <span className="absolute bottom-4 right-4 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-medium text-white">
                {project.duration}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 p-5">
              <div>
                <p className="text-sm font-semibold text-slate-800">
                  Source video
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Project ID: {projectId}
                </p>
              </div>

              <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                Original quality
              </span>
            </div>
          </div>

          {/* AI Analysis */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-violet-100 p-2.5 text-violet-600">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900">
                  AI Analysis
                </h2>
                <p className="text-xs text-slate-500">
                  Video insights
                </p>
              </div>
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <p className="text-xs font-medium text-slate-400">
                  DETECTED HIGHLIGHTS
                </p>
                <p className="mt-2 text-2xl font-bold text-slate-900">
                  {project.clips}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Interesting moments identified
                </p>
              </div>

              <div className="h-px bg-slate-100" />

              <div>
                <p className="text-xs font-medium text-slate-400">
                  CONTENT TYPE
                </p>
                <p className="mt-2 font-semibold text-slate-800">
                  {project.name.includes("Podcast")
                    ? "Podcast / Interview"
                    : "General Video"}
                </p>
              </div>

              <div className="h-px bg-slate-100" />

              <div>
                <p className="text-xs font-medium text-slate-400">
                  AI STATUS
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-semibold text-green-600">
                    {project.status === "Completed"
                      ? "Analysis completed"
                      : project.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Generated Clips */}
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Generated Clips
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your short videos created from this project.
              </p>
            </div>

            <span className="rounded-lg bg-violet-100 px-3 py-2 text-sm font-semibold text-violet-700">
              {project.clips} Clips
            </span>
          </div>

          {hasClips ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {mockClips.slice(
                0,
                Math.min(project.clips, mockClips.length)
              ).map((clip, index) => (
                <div
                  key={clip.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg"
                >
                  <div className={`relative flex aspect-video items-center justify-center ${
                    index === 0
                      ? "bg-gradient-to-br from-violet-500 to-indigo-600"
                      : index === 1
                        ? "bg-gradient-to-br from-blue-500 to-cyan-600"
                        : "bg-gradient-to-br from-fuchsia-500 to-purple-600"
                  }`}>
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm">
                      <Play className="ml-1 h-6 w-6 fill-white" />
                    </div>

                    <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-1 text-xs text-white">
                      {clip.duration}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900">
                        {clip.title}
                      </h3>
                      <span className="rounded-md bg-green-50 px-2 py-1 text-xs font-semibold text-green-700">
                        Ready
                      </span>
                    </div>

                    <div className="mt-4 space-y-2 text-xs text-slate-500">
                      <div className="flex justify-between">
                        <span>Start time</span>
                        <span className="font-medium text-slate-700">
                          {clip.start}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>End time</span>
                        <span className="font-medium text-slate-700">
                          {clip.end}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Aspect ratio</span>
                        <span className="font-medium text-slate-700">
                          {clip.format}
                        </span>
                      </div>
                    </div>

                    <div className="mt-5 flex gap-2">
                      <Link
                        href={`/dashboard/editor/${projectId}`}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-600 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                      >
                        <Pencil className="h-4 w-4" />
                        Edit
                      </Link>

                      <button
                        type="button"
                        disabled
                        title="Clip download will be available after backend integration"
                        className="flex items-center justify-center rounded-xl border border-slate-200 px-4 py-2.5 text-slate-400"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <Scissors className="mx-auto h-12 w-12 text-slate-300" />

              <h3 className="mt-4 text-lg font-bold text-slate-900">
                No clips available yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Once your video has been processed, your generated clips will appear here.
              </p>

              <Link
                href={`/dashboard/editor/${projectId}`}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white hover:bg-violet-700"
              >
                <Scissors className="h-4 w-4" />
                Open Editor
              </Link>
            </div>
          )}
        </section>

      </div>
    </main>
  );
}
