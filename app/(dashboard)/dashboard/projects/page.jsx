
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Plus,
  Video,
  Clock3,
  Scissors,
  MoreHorizontal,
  CalendarDays,
  FolderOpen,
  Filter,
  ArrowUpRight,
} from "lucide-react";

const projects = [
  {
    id: "project-001",
    name: "Podcast Highlights",
    description: "Best moments from the latest podcast episode.",
    duration: "45:20",
    clips: 8,
    date: "Dec 10, 2026",
    status: "Completed",
    color: "from-violet-500 to-indigo-600",
  },
  {
    id: "project-002",
    name: "Marketing Campaign",
    description: "Short promotional clips for social media.",
    duration: "18:35",
    clips: 5,
    date: "Dec 09, 2026",
    status: "Processing",
    color: "from-blue-500 to-cyan-500",
  },
  {
    id: "project-003",
    name: "Tech Interview",
    description: "Technology interview and discussion highlights.",
    duration: "32:10",
    clips: 6,
    date: "Dec 08, 2026",
    status: "Completed",
    color: "from-fuchsia-500 to-purple-600",
  },
  {
    id: "project-004",
    name: "Product Review",
    description: "Product review video for YouTube Shorts.",
    duration: "12:45",
    clips: 0,
    date: "Dec 07, 2026",
    status: "Failed",
    color: "from-orange-500 to-rose-500",
  },
  {
    id: "project-005",
    name: "Business Podcast",
    description: "Business and entrepreneurship discussion.",
    duration: "55:12",
    clips: 12,
    date: "Dec 06, 2026",
    status: "Completed",
    color: "from-emerald-500 to-teal-600",
  },
  {
    id: "project-006",
    name: "Educational Video",
    description: "Educational content converted into short clips.",
    duration: "27:40",
    clips: 0,
    date: "Dec 05, 2026",
    status: "Processing",
    color: "from-pink-500 to-red-500",
  },
];

const filters = ["All Projects", "Completed", "Processing", "Failed"];

export default function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Projects");

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.name.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        activeFilter === "All Projects" ||
        project.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [search, activeFilter]);

  return (
    <main className="min-h-screen bg-slate-50/70 p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm text-slate-500">
              <FolderOpen className="h-4 w-4" />
              Dashboard / Projects
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              My Projects
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              Manage, organize and edit all your video projects.
            </p>
          </div>

          <Link
            href="/dashboard/create"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5"
          >
            <Plus className="h-4 w-4" />
            New Project
          </Link>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Projects", value: "24", icon: FolderOpen },
            { label: "Completed", value: "18", icon: Video },
            { label: "Total Clips", value: "86", icon: Scissors },
            { label: "Processing", value: "03", icon: Clock3 },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.label}
                  </p>
                  <div className="rounded-xl bg-violet-50 p-2.5 text-violet-600">
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <p className="mt-4 text-3xl font-bold text-slate-900">
                  {stat.value}
                </p>
              </div>
            );
          })}
        </div>

        {/* Search and Filters */}
        <div className="space-y-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:max-w-md">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search your projects..."
                className="h-12 w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-500/10"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Filter className="mr-1 h-4 w-4 text-slate-400" />

              {filters.map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                    activeFilter === filter
                      ? "bg-violet-600 text-white shadow-md shadow-violet-600/20"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Projects Grid */}
          {filteredProjects.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProjects.map((project) => (
                <div
                  key={project.id}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-200/60"
                >
                  {/* Thumbnail */}
                  <div
                    className={`relative flex aspect-video items-center justify-center bg-gradient-to-br ${project.color}`}
                  >
                    <div className="absolute inset-0 bg-black/10" />

                    <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/20 text-white backdrop-blur-sm transition group-hover:scale-110">
                      <Video className="h-7 w-7" />
                    </div>

                    <span className="absolute bottom-3 right-3 rounded-md bg-black/60 px-2 py-1 text-xs font-medium text-white">
                      {project.duration}
                    </span>

                    <span
                      className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                        project.status === "Completed"
                          ? "bg-green-100 text-green-700"
                          : project.status === "Processing"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-red-100 text-red-700"
                      }`}
                    >
                      {project.status}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="truncate text-base font-bold text-slate-900">
                          {project.name}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {project.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        aria-label={`More options for ${project.name}`}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      >
                        <MoreHorizontal className="h-5 w-5" />
                      </button>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {project.date}
                      </span>

                      <span className="flex items-center gap-1.5">
                        <Scissors className="h-3.5 w-3.5" />
                        {project.clips} clips
                      </span>
                    </div>

                    <Link
                      href={`/dashboard/projects/${project.id}`}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-violet-200 bg-violet-50 py-3 text-sm font-semibold text-violet-700 transition hover:border-violet-600 hover:bg-violet-600 hover:text-white"
                    >
                      Open Project
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <FolderOpen className="mx-auto h-12 w-12 text-slate-300" />
              <h3 className="mt-4 text-lg font-bold text-slate-900">
                No projects found
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Try another search or change your selected filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
