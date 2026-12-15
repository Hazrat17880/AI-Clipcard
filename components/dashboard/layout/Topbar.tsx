"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronDown,
  Settings,
  LogOut,
  User,
} from "lucide-react";
import { MOCK_USER } from "@/lib/mocData";

// Page title map — pathname se title nikalta hai
const PAGE_TITLES: Record<string, string> = {
  "/dashboard": "Dashboard",
  "/dashboard/projects": "Projects",
  "/dashboard/videos": "My Videos",
  "/dashboard/transcripts": "Transcripts",
  "/dashboard/ai-clips": "AI Clips",
  "/dashboard/editor": "Video Editor",
  "/dashboard/history": "Processing History",
  "/dashboard/reviews": "Review & Approvals",
  "/dashboard/assignments": "Assignments",
  "/dashboard/team": "Team Management",
  "/dashboard/live-capture": "Live Capture",
  "/dashboard/social-accounts": "Social Accounts",
  "/dashboard/account-groups": "Account Groups",
  "/dashboard/calendar": "Publishing Calendar",
  "/dashboard/analytics": "Analytics",
  "/dashboard/my-performance": "My Performance",
  "/dashboard/organization": "Organization Settings",
  "/dashboard/organization/roles": "Roles & Permissions",
  "/dashboard/platform/applications": "Organization Applications",
  "/dashboard/platform/organizations": "Organizations",
  "/dashboard/platform/health": "System Health",
  "/dashboard/platform/audit-logs": "Audit Logs",
  "/dashboard/pricing": "Billing & Plans",
  "/dashboard/settings": "Settings",
  "/dashboard/help": "Help & Support",
};

function getPageTitle(pathname: string): string {
  // Exact match pehle
  if (PAGE_TITLES[pathname]) return PAGE_TITLES[pathname];

  // Longest prefix match (nested routes ke liye)
  const match = Object.keys(PAGE_TITLES)
    .filter((key) => key !== "/dashboard" && pathname.startsWith(`${key}/`))
    .sort((a, b) => b.length - a.length)[0];

  return match ? PAGE_TITLES[match] : "Dashboard";
}

export function TopBar() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  const initials = MOCK_USER.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md">
      {/* Left: page title */}
      <div className="min-w-0">
        <h1 className="truncate text-lg font-semibold text-slate-900">
          {title}
        </h1>
      </div>

      {/* Right: actions + user */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
        >
          <Bell className="h-[18px] w-[18px]" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-violet-600 ring-2 ring-white" />
        </button>

        {/* User dropdown (CSS hover / focus-within) */}
        <div className="group relative">
          <button
            type="button"
            className="flex items-center gap-3 rounded-full py-1 pl-2 pr-2 transition hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
          >
            {/* Name + plan (hidden on mobile) */}
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium leading-tight text-slate-900">
                {MOCK_USER.displayName}
              </p>
              <p className="text-[11px] font-medium leading-tight text-violet-600">
                {MOCK_USER.plan}
              </p>
            </div>

            {/* Avatar */}
            <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-100 font-bold text-violet-700 ring-2 ring-white">
              {MOCK_USER.avatarUrl ? (
                <img
                  src={MOCK_USER.avatarUrl}
                  alt={MOCK_USER.displayName}
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="text-sm">{initials}</span>
              )}
            </div>

            <ChevronDown className="hidden h-4 w-4 text-slate-400 transition-transform group-hover:rotate-180 sm:block" />
          </button>

          {/* Dropdown menu */}
          <div className="invisible absolute right-0 top-full mt-2 w-56 origin-top-right scale-95 rounded-xl border border-slate-200 bg-white p-1.5 opacity-0 shadow-xl shadow-slate-900/10 transition-all duration-150 group-hover:visible group-hover:scale-100 group-hover:opacity-100 group-focus-within:visible group-focus-within:scale-100 group-focus-within:opacity-100">
            {/* User info */}
            <div className="border-b border-slate-100 px-3 py-2.5">
              <p className="truncate text-sm font-semibold text-slate-900">
                {MOCK_USER.displayName}
              </p>
              <p className="truncate text-xs text-slate-500">
                {MOCK_USER.email}
              </p>
              <p className="mt-1 inline-flex items-center rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-semibold capitalize text-violet-700">
                {MOCK_USER.role.replace("_", " ")}
              </p>
            </div>

            {/* Menu links */}
            <div className="py-1">
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <User className="h-4 w-4 text-slate-400" />
                Profile
              </Link>
              <Link
                href="/dashboard/settings"
                className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-700 transition hover:bg-slate-50"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                Settings
              </Link>
            </div>

            {/* Logout */}
            <div className="border-t border-slate-100 pt-1">
              <button
                type="button"
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-red-600 transition hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}