"use client";

import {
  FolderPlus,
  Pencil,
  Lock,
  Users,
  Calendar,
  Film,
} from "lucide-react";

export type Project = {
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

type Props = {
  project: Project;
  onEdit?: () => void;
};

export default function ProjectDetails({ project, onEdit }: Props) {
  return (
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

        <div className="flex items-center gap-2">
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
            {project.status}
          </span>

          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Pencil size={15} />
              Edit Details
            </button>
          )}
        </div>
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
          value={project.visibility === "private" ? "Private" : "Organization"}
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
          <DetailItem label="Target Audience" value={project.targetAudience} />
        )}
        <DetailItem
          label="Clips"
          value={String(project.clips)}
          icon={<Film size={13} />}
        />
      </div>
    </div>
  );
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