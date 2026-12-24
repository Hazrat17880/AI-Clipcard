"use client";

import Link from "next/link";
import {
  ArrowRight,
  FolderPlus,
  X,
  Clapperboard,
  Lock,
  Users,
} from "lucide-react";

import type { ProjectForm } from "./project-types";

type Props = {
  form: ProjectForm;
  error: string;
  onChange: (field: keyof ProjectForm, value: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
};

const fieldClass =
  "w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-4 focus:ring-violet-100";

export default function ProjectDetailsModal({
  form,
  error,
  onChange,
  onSubmit,
}: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/50 p-3 backdrop-blur-sm sm:p-6">
      <form
        onSubmit={onSubmit}
        className="my-auto w-full max-w-3xl overflow-hidden rounded-2xl border border-white/50 bg-white shadow-2xl"
      >
        <div className="relative border-b border-slate-100 px-6 py-6 sm:px-8">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-violet-100/70 blur-3xl" />

          <div className="relative flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600">
                <FolderPlus size={24} />
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-violet-600">
                  Step 01
                </p>

                <h2 className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl">
                  Create Your Project
                </h2>
              </div>
            </div>

            <Link
              href="/dashboard/projects"
              className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              aria-label="Close"
            >
              <X size={20} />
            </Link>
          </div>

          <p className="relative mt-4 text-sm text-slate-500">
            First, tell us a little about your video project.
          </p>
        </div>

        <div className="space-y-5 px-6 py-6 sm:px-8 sm:py-7">
          <div>
            <label htmlFor="projectName" className="mb-2 block text-sm font-semibold text-slate-700">
              Project Name <span className="text-red-500">*</span>
            </label>

            <input
              id="projectName"
              value={form.name}
              onChange={(e) => onChange("name", e.target.value)}
              placeholder="e.g. YouTube Podcast Highlights"
              maxLength={100}
              required
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="description" className="mb-2 block text-sm font-semibold text-slate-700">
              Project Description
            </label>

            <textarea
              id="description"
              rows={3}
              value={form.description}
              onChange={(e) => onChange("description", e.target.value)}
              placeholder="Describe what this project is about..."
              maxLength={500}
              className={`${fieldClass} resize-none`}
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="category" className="mb-2 block text-sm font-semibold text-slate-700">
                Category *
              </label>

              <select
                id="category"
                value={form.category}
                onChange={(e) => onChange("category", e.target.value)}
                required
                className={fieldClass}
              >
                <option value="">Select category</option>
                {["Podcast", "Education", "Gaming", "Marketing", "Business", "Entertainment", "Other"].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="projectType" className="mb-2 block text-sm font-semibold text-slate-700">
                Project Type *
              </label>

              <select
                id="projectType"
                value={form.projectType}
                onChange={(e) => onChange("projectType", e.target.value)}
                required
                className={fieldClass}
              >
                <option value="">Select type</option>
                {["Social Media Clips", "Podcast Highlights", "Educational Clips", "Marketing Videos", "Business Content", "Other"].map((item) => (
                  <option key={item} value={item}>{item}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="targetAudience" className="mb-2 block text-sm font-semibold text-slate-700">
              Target Audience
            </label>

            <input
              id="targetAudience"
              value={form.targetAudience}
              onChange={(e) => onChange("targetAudience", e.target.value)}
              placeholder="e.g. Students, Creators, Entrepreneurs"
              maxLength={150}
              className={fieldClass}
            />
          </div>

          <div>
            <label htmlFor="language" className="mb-2 block text-sm font-semibold text-slate-700">
              Video Language *
            </label>

            <select
              id="language"
              value={form.language}
              onChange={(e) => onChange("language", e.target.value)}
              className={fieldClass}
            >
              {["English", "Urdu", "Hindi", "Arabic", "Spanish", "French", "Other"].map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Default Clip Format
            </label>

            <div className="grid grid-cols-3 gap-3">
              {[
                { value: "9:16", title: "Vertical" },
                { value: "16:9", title: "Landscape" },
                { value: "1:1", title: "Square" },
              ].map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => onChange("clipFormat", item.value)}
                  className={`rounded-xl border p-3 transition ${
                    form.clipFormat === item.value
                      ? "border-violet-500 bg-violet-50 ring-2 ring-violet-100"
                      : "border-slate-200 hover:border-violet-300"
                  }`}
                >
                  <Clapperboard size={19} className="mx-auto mb-2 text-violet-600" />
                  <p className="text-sm font-bold text-slate-800">{item.value}</p>
                  <p className="mt-1 text-xs text-slate-500">{item.title}</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-3 block text-sm font-semibold text-slate-700">
              Project Visibility
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              {[
                { value: "private", title: "Private", description: "Only you can access this project.", Icon: Lock },
                { value: "organization", title: "Organization", description: "For your organization team.", Icon: Users },
              ].map(({ value, title, description, Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => onChange("visibility", value)}
                  className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                    form.visibility === value
                      ? "border-violet-500 bg-violet-50 ring-2 ring-violet-100"
                      : "border-slate-200 hover:border-violet-300"
                  }`}
                >
                  <Icon size={19} className="mt-0.5 text-violet-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{title}</p>
                    <p className="mt-1 text-xs text-slate-500">{description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
              <X size={16} className="mr-2 inline" />
              {error}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 px-6 py-5 sm:flex-row sm:px-8">
          <Link
            href="/dashboard/projects"
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600"
          >
            Cancel
          </Link>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 hover:bg-violet-700"
          >
            Save Details
            <ArrowRight size={17} />
          </button>
        </div>
      </form>
    </div>
  );
}