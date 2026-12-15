"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  FolderOpen,
  Video,
  Clapperboard,
  History,
  Sparkles,
  ClipboardCheck,
  Users,
  Radio,
  Share2,
  UsersRound,
  CalendarDays,
  ChartNoAxesCombined,
  CreditCard,
  Settings,
  CircleHelp,
  ArrowUpRight,
  FileText,
  ListChecks,
  Building2,
  ShieldCheck,
  ScrollText,
  Activity,
  UserCog,
  LogOut,
  type LucideIcon,
} from "lucide-react";

import { MOCK_USER } from "@/lib/mocData";

// ===== Types =====
type Role = "site_admin" | "org_admin" | "manager" | "employee";

interface Permissions {
  manage_members?: boolean;
  manage_social_accounts?: boolean;
  manage_groups?: boolean;
  review_clips?: boolean;
  schedule_publish?: boolean;
  view_org_metrics?: boolean;
}

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Kaun se roles yeh item dekh sakte hain */
  roles?: Role[];
  /** Manager ke liye specific permission flag chahiye */
  permission?: keyof Permissions;
}

interface NavGroup {
  title: string;
  items: NavItem[];
}

// ===== Current user (mock se role/permissions lein) =====
// NOTE: Real app mein yeh auth context / API se aayega
const currentUser: {
  displayName: string;
  email: string;
  avatarUrl: string | null;
  role: Role;
  permissions: Permissions;
} = {
  displayName: MOCK_USER?.displayName ?? "User",
  email: MOCK_USER?.email ?? "user@example.com",
  avatarUrl: MOCK_USER?.avatarUrl ?? null,
  role: (MOCK_USER?.role as Role) ?? "org_admin",
  permissions: MOCK_USER?.permissions ?? {
    manage_members: true,
    manage_social_accounts: true,
    manage_groups: true,
    review_clips: true,
    schedule_publish: true,
    view_org_metrics: true,
  },
};

// ===== Navigation groups (PDF modules + permission matrix) =====
const navGroups: NavGroup[] = [
  {
    title: "MAIN MENU",
    items: [
      {
        label: "Dashboard",
        href: "/dashboard",
        icon: LayoutDashboard,
        roles: ["site_admin", "org_admin", "manager", "employee"],
      },
      {
        label: "Projects",
        href: "/dashboard/projects",
        icon: FolderOpen,
        roles: ["org_admin", "manager", "employee"],
      },
      {
        label: "My Videos",
        href: "/dashboard/videos",
        icon: Video,
        roles: ["org_admin", "manager", "employee"],
      },
      {
        label: "Transcripts",
        href: "/dashboard/transcripts",
        icon: FileText,
        roles: ["org_admin", "manager", "employee"],
      },
      {
        label: "AI Clips",
        href: "/dashboard/ai-clips",
        icon: Sparkles,
        roles: ["org_admin", "manager", "employee"],
      },
      {
        label: "Video Editor",
        href: "/dashboard/editor",
        icon: Clapperboard,
        roles: ["org_admin", "manager", "employee"],
      },
      {
        label: "Processing History",
        href: "/dashboard/history",
        icon: History,
        roles: ["org_admin", "manager", "employee"],
      },
    ],
  },
  {
    title: "WORKSPACE",
    items: [
      {
        label: "Review & Approvals",
        href: "/dashboard/reviews",
        icon: ClipboardCheck,
        roles: ["org_admin", "manager"],
        permission: "review_clips",
      },
      {
        label: "Assignments",
        href: "/dashboard/assignments",
        icon: ListChecks,
        roles: ["org_admin", "manager", "employee"],
      },
      {
        label: "Team Management",
        href: "/dashboard/team",
        icon: Users,
        roles: ["org_admin", "manager"],
        permission: "manage_members",
      },
      {
        label: "Live Capture",
        href: "/dashboard/live-capture",
        icon: Radio,
        roles: ["org_admin", "manager"],
      },
    ],
  },
  {
    title: "PUBLISHING",
    items: [
      {
        label: "Social Accounts",
        href: "/dashboard/social-accounts",
        icon: Share2,
        roles: ["org_admin", "manager"],
        permission: "manage_social_accounts",
      },
      {
        label: "Account Groups",
        href: "/dashboard/account-groups",
        icon: UsersRound,
        roles: ["org_admin", "manager"],
        permission: "manage_groups",
      },
      {
        label: "Publishing Calendar",
        href: "/dashboard/calendar",
        icon: CalendarDays,
        roles: ["org_admin", "manager"],
        permission: "schedule_publish",
      },
    ],
  },
  {
    title: "INSIGHTS",
    items: [
      {
        label: "Analytics",
        href: "/dashboard/analytics",
        icon: ChartNoAxesCombined,
        roles: ["org_admin", "manager"],
        permission: "view_org_metrics",
      },
      {
        label: "My Performance",
        href: "/dashboard/my-performance",
        icon: Activity,
        roles: ["org_admin", "manager", "employee"],
      },
    ],
  },
  {
    title: "ORGANIZATION",
    items: [
      {
        label: "Organization Settings",
        href: "/dashboard/organization",
        icon: Building2,
        roles: ["org_admin"],
      },
      {
        label: "Roles & Permissions",
        href: "/dashboard/organization/roles",
        icon: UserCog,
        roles: ["org_admin"],
      },
    ],
  },
  {
    title: "PLATFORM",
    items: [
      {
        label: "Organization Applications",
        href: "/dashboard/platform/applications",
        icon: ShieldCheck,
        roles: ["site_admin"],
      },
      {
        label: "Organizations",
        href: "/dashboard/platform/organizations",
        icon: Building2,
        roles: ["site_admin"],
      },
      {
        label: "System Health",
        href: "/dashboard/platform/health",
        icon: Activity,
        roles: ["site_admin"],
      },
      {
        label: "Audit Logs",
        href: "/dashboard/platform/audit-logs",
        icon: ScrollText,
        roles: ["site_admin"],
      },
    ],
  },
  {
    title: "ACCOUNT",
    items: [
      {
        label: "Billing & Plans",
        href: "/dashboard/pricing",
        icon: CreditCard,
        roles: ["site_admin", "org_admin", "manager", "employee"],
      },
      {
        label: "Settings",
        href: "/dashboard/settings",
        icon: Settings,
        roles: ["site_admin", "org_admin", "manager", "employee"],
      },
      {
        label: "Help & Support",
        href: "/dashboard/help",
        icon: CircleHelp,
        roles: ["site_admin", "org_admin", "manager", "employee"],
      },
    ],
  },
];

// ===== Helper: item visible hai ya nahi =====
function canSeeItem(item: NavItem, role: Role, permissions: Permissions) {
  // Role check
  if (item.roles && !item.roles.includes(role)) return false;

  // Manager ke liye permission flag check
  if (role === "manager" && item.permission) {
    return Boolean(permissions[item.permission]);
  }

  return true;
}

export function Sidebar() {
  const pathname = usePathname();

  const creditsRemaining = MOCK_USER.creditsRemaining;
  const creditsTotal = MOCK_USER.creditsTotal;

  const creditPercentage =
    creditsTotal > 0
      ? Math.min((creditsRemaining / creditsTotal) * 100, 100)
      : 0;

  const isActive = (href: string) => {
    if (href === "/dashboard") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  // Filter groups by role + permissions
  const visibleGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        canSeeItem(item, currentUser.role, currentUser.permissions)
      ),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
      {/* Logo */}
      <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-6">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-600 text-white">
            <Clapperboard className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold tracking-tight text-slate-900">
            Clips<span className="text-violet-600">Chips</span>
          </span>
        </Link>
      </div>

      {/* User mini profile (displayName + avatar) */}
      {/* <div className="border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-violet-100 text-violet-700">
            {currentUser.avatarUrl ? (
              <img
                src={currentUser.avatarUrl}
                alt={currentUser.displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-sm font-bold">
                {currentUser.displayName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()}
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">
              {currentUser.displayName}
            </p>
            <p className="truncate text-[11px] capitalize text-slate-500">
              {currentUser.role.replace("_", " ")}
            </p>
          </div>
        </div>
      </div> */}

      {/* Navigation */}
      <nav className="flex-1 space-y-6 overflow-y-auto px-4 py-5">
        {visibleGroups.map((group) => (
          <div key={group.title}>
            <p className="mb-2 px-3 text-[10px] font-bold tracking-[0.15em] text-slate-400">
              {/* {group.title} */}
            </p>
            <div className="space-y-1">
              {group.items.map((item) => {
                const active = isActive(item.href);
                const Icon = item.icon;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
                      active
                        ? "bg-violet-50 text-violet-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] shrink-0 transition-colors ${
                        active
                          ? "text-violet-600"
                          : "text-slate-400 group-hover:text-slate-700"
                      }`}
                    />
                    <span>{item.label}</span>
                    {active && (
                      <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-600" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Credits Widget */}
      <div className="shrink-0 border-t border-slate-200 p-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-900">
              Available Credits
            </span>
            <span className="text-xs font-bold text-violet-600">
              {creditsRemaining} / {creditsTotal}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
            <div
              className="h-full rounded-full bg-violet-500 transition-all"
              style={{ width: `${creditPercentage}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">
            Use credits for AI processing and video rendering.
          </p>
          <Link
            href="/dashboard/pricing"
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-violet-200 hover:bg-violet-50 hover:text-violet-700"
          >
            Upgrade Plan
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Logout */}
      <div className="shrink-0 border-t border-slate-200 px-4 py-3">
        <button
          type="button"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-[18px] w-[18px] shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}