// lib/mocData.ts
import { FolderOpen, Scissors, HardDrive, Zap } from "lucide-react";

// ===== Types =====
export type Role = "site_admin" | "org_admin" | "manager" | "employee";

export interface UserPermissions {
  manage_members: boolean;
  manage_social_accounts: boolean;
  manage_groups: boolean;
  review_clips: boolean;
  schedule_publish: boolean;
  view_org_metrics: boolean;
}

// ===== User =====
export const MOCK_USER = {
  id: "usr_01",
  name: "Alex Creator",          // purane pages ke liye (backward compatible)
  displayName: "Alex Creator",   // naye Sidebar/TopBar ke liye (PDF spec)
  email: "alex@example.com",
  avatarUrl: null as string | null,
  role: "org_admin" as Role,
  plan: "Pro Plan",
  permissions: {
    manage_members: true,
    manage_social_accounts: true,
    manage_groups: true,
    review_clips: true,
    schedule_publish: true,
    view_org_metrics: true,
  } satisfies UserPermissions,
  creditsRemaining: 450,
  creditsTotal: 500,
  storageUsedGB: 2.4,
  storageLimitGB: 10,
  organizationId: "org_01",
  organizationName: "Example Media",
};

// ===== Stats =====
export const MOCK_STATS = [
  { label: "Total Projects", value: "24", icon: FolderOpen, sub: "3 active" },
  { label: "Clips Generated", value: "142", icon: Scissors, sub: "Ready to download" },
  { label: "Storage Used", value: `${MOCK_USER.storageUsedGB} GB`, icon: HardDrive, sub: `of ${MOCK_USER.storageLimitGB} GB` },
  { label: "Credits", value: `${MOCK_USER.creditsRemaining}`, icon: Zap, sub: "Min remaining" },
];

// ===== Active Jobs =====
export const MOCK_ACTIVE_JOBS = [
  { id: "job_1", name: "Podcast_Episode_45.mp4", status: "Analyzing (Gemini)", progress: 65, icon: Zap },
  { id: "job_2", name: "Interview_Final.mov", status: "Rendering (FFmpeg)", progress: 30, icon: Scissors },
];

// ===== Projects =====
export const MOCK_PROJECTS = [
  { id: "1", name: "AI Trends Q&A", date: "2 hours ago", duration: "45:20", clips: 5, status: "Ready", thumbGradient: "from-violet-600 to-blue-600" },
  { id: "2", name: "Product Keynote 2024", date: "Yesterday", duration: "1:12:00", clips: 8, status: "Ready", thumbGradient: "from-blue-600 to-cyan-500" },
  { id: "3", name: "Weekly Vlog #42", date: "3 days ago", duration: "22:15", clips: 3, status: "Editing", thumbGradient: "from-fuchsia-600 to-pink-500" },
];