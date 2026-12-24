"use client";

import { FolderPlus, Pencil } from "lucide-react";
import type { ProjectForm } from "./Project-type";
import InfoItem from "./InforItem";

type Props = {
  form: ProjectForm;
  onEdit: () => void;
};

export default function ProjectSummary({ form, onEdit }: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
            <FolderPlus size={24} />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
              Project Details
            </p>
            <h1 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
              {form.name}
            </h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onEdit}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
        >
          <Pencil size={15} />
          Edit Details
        </button>
      </div>

      {form.description && (
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {form.description}
        </p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <InfoItem label="Category" value={form.category} />
        <InfoItem label="Project Type" value={form.projectType} />
        <InfoItem label="Language" value={form.language} />
        <InfoItem label="Clip Format" value={form.clipFormat} />
        <InfoItem
          label="Visibility"
          value={form.visibility === "private" ? "Private" : "Organization"}
        />

        {form.targetAudience && (
          <InfoItem label="Target Audience" value={form.targetAudience} />
        )}
      </div>
    </div>
  );
}