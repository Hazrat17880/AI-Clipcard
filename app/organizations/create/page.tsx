"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Mail,
  FileText,
  Target,
  Briefcase,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Globe,
  Phone,
} from "lucide-react";

type OrgType = "" | "creator" | "media_company" | "agency" | "other";

type FormState = {
  organizationName: string;
  contactEmail: string;
  businessDescription: string;
  organizationType: OrgType;
  intendedUse: string;
  website: string;
  phone: string;
};

export default function CreateOrganizationPage() {
  const router = useRouter();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState<FormState>({
    organizationName: "",
    contactEmail: "",
    businessDescription: "",
    organizationType: "",
    intendedUse: "",
    website: "",
    phone: "",
  });

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setError(null);
  };

  const validate = (): string | null => {
    if (form.organizationName.trim().length < 2)
      return "Organization name must be at least 2 characters.";
    if (!/^\S+@\S+\.\S+$/.test(form.contactEmail))
      return "Enter a valid contact email address.";
    if (form.businessDescription.trim().length < 10)
      return "Business description must be at least 10 characters.";
    if (!form.organizationType)
      return "Please select an organization type.";
    if (form.intendedUse.trim().length < 10)
      return "Please describe how you intend to use the platform.";
    if (form.website && !/^https?:\/\/.+\..+/.test(form.website))
      return "Website must be a valid URL (e.g. https://example.com).";
    return null;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const payload = {
        organizationName: form.organizationName.trim(),
        contactEmail: form.contactEmail.trim().toLowerCase(),
        businessDescription: form.businessDescription.trim(),
        organizationType: form.organizationType,
        intendedUse: form.intendedUse.trim(),
        website: form.website.trim() || null,
        phone: form.phone.trim() || null,
      };

      const res = await fetch("/api/v1/organizations/applications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        setError(
          data?.message || "Could not submit application. Please try again."
        );
        return;
      }

      // PDF: status = pending_approval
      setSuccess(true);
    } catch {
      setError("Network error. Please check your connection and try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // ===== Success Screen =====
  if (success) {
    return (
      <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-12 text-slate-900">
        <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-violet-300/30 blur-[130px]" />
        <div className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-blue-300/25 blur-[130px]" />

        <div className="relative z-10 w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xl shadow-slate-900/5">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-amber-100">
            <CheckCircle2 className="h-7 w-7 text-amber-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Application submitted
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Your organization{" "}
            <span className="font-semibold text-slate-900">
              {form.organizationName}
            </span>{" "}
            has been submitted for review. Our team will review your application
            and notify you once it&apos;s approved.
          </p>

          <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs leading-5 text-amber-800">
            <p className="font-semibold">Status: Pending approval</p>
            <p className="mt-1">
              You&apos;ll receive a notification when your workspace is ready.
            </p>
          </div>

          <button
            type="button"
            onClick={() => router.push("/dashboard")}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition hover:opacity-95"
          >
            Go to Dashboard
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    );
  }

  // ===== Form =====
  return (
    <main className="relative flex min-h-screen items-start justify-center overflow-hidden bg-white px-4 py-10 text-slate-900 sm:py-14">
      {/* Background effects */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-[450px] w-[450px] rounded-full bg-violet-300/30 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-[450px] w-[450px] rounded-full bg-blue-300/25 blur-[130px]" />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-[0.04] [background-image:linear-gradient(to_right,#0f172a_1px,transparent_1px),linear-gradient(to_bottom,#0f172a_1px,transparent_1px)] [background-size:64px_64px] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]"
      />

      <div className="relative z-10 w-full max-w-2xl">
        {/* Back link */}
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-violet-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>

        {/* Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-900/5 sm:p-8">
          {/* Header */}
          <div className="mb-7">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-blue-500 shadow-lg shadow-violet-500/25">
              <Building2 className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Create your organization
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Tell us about your organization. Your application will be
              reviewed by our team before activation.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            {/* Organization Name */}
            <div>
              <label
                htmlFor="organizationName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Organization name <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Building2 className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="organizationName"
                  type="text"
                  name="organizationName"
                  value={form.organizationName}
                  onChange={handleChange}
                  placeholder="e.g. Example Media"
                  required
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* Contact Email */}
            <div>
              <label
                htmlFor="contactEmail"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Contact email <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <input
                  id="contactEmail"
                  type="email"
                  name="contactEmail"
                  value={form.contactEmail}
                  onChange={handleChange}
                  placeholder="contact@example.com"
                  required
                  disabled={isLoading}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* Organization Type */}
            <div>
              <label
                htmlFor="organizationType"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Organization type <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Briefcase className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <select
                  id="organizationType"
                  name="organizationType"
                  value={form.organizationType}
                  onChange={handleChange}
                  required
                  disabled={isLoading}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-10 text-sm text-slate-900 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <option value="" disabled>
                    Select organization type
                  </option>
                  <option value="creator">Individual creator</option>
                  <option value="media_company">Media company</option>
                  <option value="agency">Agency</option>
                  <option value="other">Other</option>
                </select>
                <svg
                  className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>

            {/* Business Description */}
            <div>
              <label
                htmlFor="businessDescription"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Business description <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <FileText className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
                <textarea
                  id="businessDescription"
                  name="businessDescription"
                  value={form.businessDescription}
                  onChange={handleChange}
                  placeholder="Describe what your organization does..."
                  required
                  rows={3}
                  disabled={isLoading}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* Intended Use */}
            <div>
              <label
                htmlFor="intendedUse"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Intended platform use <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <Target className="absolute left-4 top-4 h-5 w-5 text-slate-400" />
                <textarea
                  id="intendedUse"
                  name="intendedUse"
                  value={form.intendedUse}
                  onChange={handleChange}
                  placeholder="How do you plan to use ClipsChips? e.g. clipping long-form videos for social media..."
                  required
                  rows={3}
                  disabled={isLoading}
                  className="w-full resize-none rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>
            </div>

            {/* Optional business details divider */}
            <div className="flex items-center gap-4 pt-2">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Optional business details
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            {/* Website + Phone grid */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="website"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Website{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="website"
                    type="url"
                    name="website"
                    value={form.website}
                    onChange={handleChange}
                    placeholder="https://example.com"
                    disabled={isLoading}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Phone{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    id="phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="+1 555 000 0000"
                    disabled={isLoading}
                    className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-500/15 disabled:cursor-not-allowed disabled:opacity-60"
                  />
                </div>
              </div>
            </div>

            {/* Info note */}
            <div className="rounded-xl border border-violet-200 bg-violet-50 px-4 py-3 text-xs leading-5 text-violet-800">
              Your application will be reviewed by our team. Once approved, you
              will become the organization administrator and gain full workspace
              access.
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isLoading}
              className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-blue-600 py-3.5 text-sm font-semibold text-white shadow-lg shadow-violet-600/25 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-violet-500/40 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting application...
                </>
              ) : (
                <>
                  Submit application
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>
          </form>

          {/* Join existing link */}
          <p className="mt-6 text-center text-sm text-slate-600">
            Already invited to an organization?{" "}
            <Link
              href="/organizations/join"
              className="font-semibold text-violet-600 transition hover:text-violet-700"
            >
              Join existing organization
            </Link>
          </p>
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          © {new Date().getFullYear()} AI ClipChips. All rights reserved.
        </p>
      </div>
    </main>
  );
}