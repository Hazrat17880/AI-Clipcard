
"use client";

import { useState } from "react";
import {
  Search,
  Clock,
  CheckCircle2,
  Loader2,
  XCircle,
  Film,
  Download,
  ExternalLink,
  CalendarDays,
  Filter,
} from "lucide-react";
import { useRouter } from "next/navigation";

type HistoryItem = {
  id: string;
  name: string;
  date: string;
  duration: string;
  clips: number;
  status: "Completed" | "Processing" | "Failed";
};

const historyData: HistoryItem[] = [
  {
    id: "project-001",
    name: "YouTube Marketing Video",
    date: "Dec 10, 2026",
    duration: "25:40",
    clips: 5,
    status: "Completed",
  },
  {
    id: "project-002",
    name: "Podcast Episode 01",
    date: "Dec 09, 2026",
    duration: "48:20",
    clips: 8,
    status: "Processing",
  },
  {
    id: "project-003",
    name: "Business Interview",
    date: "Dec 08, 2026",
    duration: "32:15",
    clips: 0,
    status: "Failed",
  },
  {
    id: "project-004",
    name: "Motivational Speech",
    date: "Dec 07, 2026",
    duration: "18:30",
    clips: 4,
    status: "Completed",
  },
];

export default function HistoryPage() {
  const router = useRouter();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const filteredHistory = historyData.filter((item) => {
    const matchesSearch = item.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesFilter =
      filter === "All" || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  const getStatus = (status: HistoryItem["status"]) => {
    switch (status) {
      case "Completed":
        return {
          icon: <CheckCircle2 size={15} />,
          className: "text-emerald-400 bg-emerald-400/10",
        };
      case "Processing":
        return {
          icon: <Loader2 size={15} className="animate-spin" />,
          className: "text-blue-400 bg-blue-400/10",
        };
      case "Failed":
        return {
          icon: <XCircle size={15} />,
          className: "text-red-400 bg-red-400/10",
        };
    }
  };

  return (
    <div className="min-h-screen space-y-8 p-4 text-white md:p-8">
      {/* Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm text-gray-400">
          <Clock size={16} />
          Workspace / History
        </div>

        <h1 className="text-3xl font-bold">History</h1>

        <p className="mt-2 text-sm text-gray-400">
          View and manage your previous video projects and processing activities.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <p className="text-sm text-gray-400">Total Projects</p>
          <h2 className="mt-2 text-2xl font-bold">
            {historyData.length}
          </h2>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <p className="text-sm text-gray-400">Completed</p>
          <h2 className="mt-2 text-2xl font-bold text-emerald-400">
            {historyData.filter((item) => item.status === "Completed").length}
          </h2>
        </div>

        <div className="rounded-xl border border-white/10 bg-[#111827] p-5">
          <p className="text-sm text-gray-400">Failed</p>
          <h2 className="mt-2 text-2xl font-bold text-red-400">
            {historyData.filter((item) => item.status === "Failed").length}
          </h2>
        </div>
      </div>

      {/* History */}
      <div className="rounded-xl border border-white/10 bg-[#111827]">
        <div className="flex flex-col gap-4 border-b border-white/10 p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-lg font-semibold">Recent Activity</h2>
            <p className="mt-1 text-sm text-gray-400">
              Your previous video processing projects.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects..."
                className="w-full rounded-lg border border-white/10 bg-[#0B1120] py-2.5 pl-10 pr-4 text-sm outline-none focus:border-purple-500 sm:w-60"
              />
            </div>

            <div className="relative">
              <Filter
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full appearance-none rounded-lg border border-white/10 bg-[#0B1120] py-2.5 pl-10 pr-8 text-sm outline-none focus:border-purple-500 sm:w-40"
              >
                <option value="All">All Status</option>
                <option value="Completed">Completed</option>
                <option value="Processing">Processing</option>
                <option value="Failed">Failed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase text-gray-500">
                <th className="px-5 py-4 font-medium">Project</th>
                <th className="px-5 py-4 font-medium">Date</th>
                <th className="px-5 py-4 font-medium">Duration</th>
                <th className="px-5 py-4 font-medium">Clips</th>
                <th className="px-5 py-4 font-medium">Status</th>
                <th className="px-5 py-4 text-right font-medium">Action</th>
              </tr>
            </thead>

            <tbody>
              {filteredHistory.map((item) => {
                const status = getStatus(item.status);

                return (
                  <tr
                    key={item.id}
                    className="border-b border-white/5 transition hover:bg-white/[0.03]"
                  >
                    <td className="px-5 py-5">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                          <Film size={19} />
                        </div>
                        <span className="font-medium">{item.name}</span>
                      </div>
                    </td>

                    <td className="px-5 py-5 text-sm text-gray-400">
                      <span className="flex items-center gap-2">
                        <CalendarDays size={15} />
                        {item.date}
                      </span>
                    </td>

                    <td className="px-5 py-5 text-sm text-gray-400">
                      {item.duration}
                    </td>

                    <td className="px-5 py-5 text-sm text-gray-400">
                      {item.clips}
                    </td>

                    <td className="px-5 py-5">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium ${status.className}`}
                      >
                        {status.icon}
                        {item.status}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() =>
                            router.push(`/dashboard/projects/${item.id}`)
                          }
                          title="View Project"
                          className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-purple-500 hover:text-white"
                        >
                          <ExternalLink size={16} />
                        </button>

                        {item.status === "Completed" && (
                          <button
                            title="Downloads"
                            onClick={() =>
                              router.push(`/dashboard/projects/${item.id}`)
                            }
                            className="rounded-lg border border-white/10 p-2 text-gray-400 transition hover:border-purple-500 hover:text-white"
                          >
                            <Download size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {filteredHistory.length === 0 && (
            <div className="p-12 text-center">
              <Film className="mx-auto mb-3 text-gray-500" size={32} />
              <h3 className="font-medium">No projects found</h3>
              <p className="mt-1 text-sm text-gray-500">
                Try changing your search or filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
