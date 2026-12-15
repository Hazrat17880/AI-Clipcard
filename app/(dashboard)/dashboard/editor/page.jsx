
"use client";

import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Film,
  Link2,
  Plus,
  Upload,
  FolderOpen,
  Clock,
} from "lucide-react";

export default function EditorHomePage() {
  const router = useRouter();

  const handleNewProject = () => {
    router.push("/dashboard/create");
  };

  const handlePasteURL = () => {
    router.push("/dashboard/create?source=url");
  };

  return (
    <main className="min-h-screen bg-[#09090f] px-5 py-8 text-white lg:px-10">
      <div className="mx-auto max-w-6xl space-y-10">

        {/* Header */}
        <div>
          <p className="text-sm font-medium text-violet-400">
            AI VIDEO WORKSPACE
          </p>

          <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
            Video Editor
          </h1>

          <p className="mt-3 text-sm text-zinc-400">
            Create, edit and transform your videos into engaging short clips.
          </p>
        </div>

        {/* Create Project */}
        <div className="grid gap-5 md:grid-cols-2">

          <button
            onClick={handleNewProject}
            className="group rounded-2xl border border-violet-500/30 bg-gradient-to-br from-violet-600/20 to-blue-600/10 p-7 text-left transition hover:border-violet-400 hover:from-violet-600/30"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-600">
              <Plus className="h-7 w-7" />
            </div>

            <h2 className="mt-6 text-xl font-bold">
              Create New Project
            </h2>

            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Start a new video project by uploading a video from your device.
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-violet-300">
              Get Started
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          <button
            onClick={handlePasteURL}
            className="group rounded-2xl border border-white/10 bg-[#12121c] p-7 text-left transition hover:border-white/30 hover:bg-white/[0.06]"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/20">
              <Link2 className="h-7 w-7 text-blue-400" />
            </div>

            <h2 className="mt-6 text-xl font-bold">
              Import Video URL
            </h2>

            <p className="mt-2 text-sm leading-6 text-zinc-400">
              Import a supported video URL to start creating your clips.
            </p>

            <div className="mt-6 flex items-center gap-2 text-sm font-semibold text-blue-300">
              Paste URL
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>

        {/* Recent Projects */}
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">Recent Projects</h2>
              <p className="mt-1 text-sm text-zinc-500">
                Continue working on your previous videos.
              </p>
            </div>

            <button
              onClick={() => router.push("/dashboard/projects")}
              className="text-sm font-medium text-violet-400 hover:text-violet-300"
            >
              View All
            </button>
          </div>

          <div className="rounded-2xl border border-dashed border-white/10 bg-[#12121c] px-5 py-14 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-xl bg-white/5">
              <FolderOpen className="h-7 w-7 text-zinc-500" />
            </div>

            <h3 className="mt-4 font-semibold">
              No recent projects
            </h3>

            <p className="mt-2 text-sm text-zinc-500">
              Your saved video projects will appear here.
            </p>

            <button
              onClick={handleNewProject}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold hover:bg-violet-500"
            >
              <Plus className="h-4 w-4" />
              Create Your First Project
            </button>
          </div>
        </section>

        {/* Tips */}
        <div className="flex items-start gap-4 rounded-2xl border border-white/10 bg-[#12121c] p-5">
          <Clock className="mt-1 h-5 w-5 shrink-0 text-violet-400" />

          <div>
            <h3 className="font-semibold">Your creative workspace</h3>
            <p className="mt-1 text-sm leading-6 text-zinc-500">
              Every saved project can be reopened later to edit clips,
              adjust captions and export videos.
            </p>
          </div>
        </div>

      </div>
    </main>
  );
}
