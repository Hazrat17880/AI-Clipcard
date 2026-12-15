
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Loader2,
  LinkIcon,
  Plus,
  X,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import { StatsGrid } from "@/components/dashboard/stats/Statgrid";
import { RecentProjects } from "@/components/dashboard/projects/RecentProject";
import { ActiveJobs } from "@/components/dashboard/jobs/ActiveJobs";
import { MOCK_USER } from "@/lib/mocData";

export default function DashboardPage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(true);
  const [isUrlInputOpen, setIsUrlInputOpen] = useState(false);
  const [videoUrl, setVideoUrl] = useState("");
  const [urlError, setUrlError] = useState("");
  const [isValidating, setIsValidating] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  const handleUrlSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setUrlError("");

    const trimmedUrl = videoUrl.trim();

    if (!trimmedUrl) {
      setUrlError("Please paste a video URL.");
      return;
    }

    try {
      new URL(trimmedUrl);
    } catch {
      setUrlError("Invalid URL. Please enter a valid video link.");
      return;
    }

    setIsValidating(true);

    try {
      const response = await fetch("/api/video/validate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: trimmedUrl }),
      });

      const result = await response.json();

      if (!response.ok || !result.valid) {
        setUrlError(result.message || "This is not a valid video URL.");
        return;
      }

      const params = new URLSearchParams({
        source: result.source,
        url: trimmedUrl,
      });

      router.push(`/dashboard/create?${params.toString()}`);
    } catch {
      setUrlError("Unable to verify this URL. Please try again.");
    } finally {
      setIsValidating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-violet-600" />
      </div>
    );
  }

  return (
    <div className="p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-8">
        {/* Header & Quick Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome back, {MOCK_USER.name.split(" ")[0]}
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Here is what's happening with your video projects today.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {!isUrlInputOpen ? (
              <button
                onClick={() => setIsUrlInputOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
              >
                <LinkIcon className="h-4 w-4" />
                Paste URL
              </button>
            ) : (
              <form
                onSubmit={handleUrlSubmit}
                className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row"
              >
                <div className="relative flex-1 sm:w-72">
                  <LinkIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                  <input
                    type="text"
                    value={videoUrl}
                    onChange={(e) => {
                      setVideoUrl(e.target.value);
                      setUrlError("");
                    }}
                    placeholder="Paste your video URL..."
                    autoFocus
                    disabled={isValidating}
                    className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
                      urlError
                        ? "border-red-400 focus:border-red-500 focus:ring-red-500/10"
                        : "border-violet-200 focus:border-violet-500 focus:ring-violet-500/10"
                    }`}
                  />

                  {urlError && (
                    <div className="absolute left-0 top-full z-10 mt-2 flex w-full items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-xs text-red-600 shadow-sm">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                      <span>{urlError}</span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={!videoUrl.trim() || isValidating}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isValidating ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Checking...
                    </>
                  ) : (
                    <>
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={isValidating}
                  onClick={() => {
                    setIsUrlInputOpen(false);
                    setVideoUrl("");
                    setUrlError("");
                  }}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 disabled:opacity-50"
                  aria-label="Close URL input"
                >
                  <X className="h-4 w-4" />
                </button>
              </form>
            )}

            <button
              onClick={() => router.push("/dashboard/create")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all hover:-translate-y-0.5 hover:shadow-violet-500/40"
            >
              <Plus className="h-4 w-4" />
              New Project
            </button>
          </div>
        </div>

        <StatsGrid />

        <div className="grid gap-8 lg:grid-cols-3">
          <RecentProjects />
          <ActiveJobs />
        </div>
      </div>
    </div>
  );
}
