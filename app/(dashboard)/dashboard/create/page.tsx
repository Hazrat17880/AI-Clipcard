"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Loader2,
  X,
} from "lucide-react";

import {
  initialForm,
  type ProjectForm,
  type SourceType,
} from "@/components/dashboard/create/Project-type";

import ProjectDetailsModal from "@/components/dashboard/create/ProjectDetailsModel";
import ProjectSummary from "@/components/dashboard/create/projectSummary";
import VideoSourceSection from "@/components/dashboard/create/videoSourceSection";

export default function CreateProjectPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [showModal, setShowModal] = useState(true);
  const [detailsSaved, setDetailsSaved] = useState(false);

  const [form, setForm] = useState<ProjectForm>(initialForm);
  const [savedForm, setSavedForm] = useState<ProjectForm | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [sourceType, setSourceType] = useState<SourceType>("upload");
  const [videoUrl, setVideoUrl] = useState("");

  const updateField = (field: keyof ProjectForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSaveDetails = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setError("Please enter a project name.");
      return;
    }

    if (!form.category || !form.projectType) {
      setError("Please select a category and project type.");
      return;
    }

    if (!form.language || !form.clipFormat) {
      setError("Please select language and clip format.");
      return;
    }

    if (form.visibility === "organization") {
      setError("Organization projects require an organization membership.");
      return;
    }

    setSavedForm({ ...form });
    setDetailsSaved(true);
    setShowModal(false);
    setError("");
  };

  const handleEditDetails = () => {
    if (savedForm) setForm(savedForm);
    setShowModal(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file.");
      return;
    }

    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    const url = URL.createObjectURL(file);

    setPreviewUrl(url);
    setSelectedFile(file);
    setError("");
  };

  const handleRemoveFile = () => {
    if (previewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }

    setSelectedFile(null);
    setPreviewUrl("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUrlPreview = () => {
    if (!videoUrl.trim()) {
      setError("Please enter a video URL.");
      return;
    }

    try {
      const parsed = new URL(videoUrl);

      if (!["http:", "https:"].includes(parsed.protocol)) {
        throw new Error("Invalid protocol");
      }

      setPreviewUrl(videoUrl.trim());
      setError("");
    } catch {
      setError("Please enter a valid HTTP or HTTPS URL.");
    }
  };

  
const handleCreateProject = async () => {
  if (!detailsSaved || !savedForm) {
    setError("Please save project details first.");
    return;
  }

  if (sourceType === "upload" && !selectedFile) {
    setError("Please select a video from your computer.");
    return;
  }

  if (sourceType === "url" && !videoUrl.trim()) {
    setError("Please enter a video URL.");
    return;
  }

  setLoading(true);
  setError("");

  try {
    let videoId: string | undefined;

    // Step 1: Upload actual video file
    if (sourceType === "upload" && selectedFile) {
      const uploadData = new FormData();
      uploadData.append("video", selectedFile);

      const uploadResponse = await fetch("/api/video/upload", {
        method: "POST",
        body: uploadData,
      });

      const uploadResult = await uploadResponse.json();

      if (!uploadResponse.ok || !uploadResult.success) {
        throw new Error(
          uploadResult.message || "Video upload failed."
        );
      }

      videoId = uploadResult.video.videoId;
    }

    // Step 2: Create project
    const id = `project-${Date.now()}`;

    const newProject = {
      id,
      ...savedForm,
      name: savedForm.name.trim(),
      description: savedForm.description.trim(),
      targetAudience: savedForm.targetAudience.trim(),
      status: "Draft",
      clips: 0,
      sourceType,
      sourceUrl: sourceType === "url" ? videoUrl.trim() : undefined,
      sourceFileName:
        sourceType === "upload" ? selectedFile?.name : undefined,
      videoId,
      createdAt: new Date().toISOString(),
    };

    const stored = localStorage.getItem("clipschips-projects");
    const existing = stored ? JSON.parse(stored) : [];

    if (!Array.isArray(existing)) {
      throw new Error("Invalid project storage.");
    }

    localStorage.setItem(
      "clipschips-projects",
      JSON.stringify([...existing, newProject])
    );

    // Step 3: Save pending project information
    sessionStorage.setItem(
      "clipschips-pending-upload",
      JSON.stringify({
        projectId: id,
        videoId,
        fileName: selectedFile?.name,
        fileSize: selectedFile?.size,
        fileType: selectedFile?.type,
        previewUrl: sourceType === "upload" ? previewUrl : "",
        sourceUrl: sourceType === "url" ? videoUrl.trim() : undefined,
      })
    );


    console.log("project inforamation :",)
    // Step 4: Open editor
    router.push(`/dashboard/editor/${id}`);
  } catch (error) {
    console.error("Create Project Error:", error);

    setError(
      error instanceof Error
        ? error.message
        : "Unable to create project. Please try again."
    );

    setLoading(false);
  }
};


  return (
    <div className="relative min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-violet-200/30 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        <Link
          href="/dashboard/projects"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-violet-600"
        >
          <ArrowLeft size={17} />
          Back to Projects
        </Link>

        {detailsSaved && savedForm && (
          <div className="space-y-6">
            <ProjectSummary
              form={savedForm}
              onEdit={handleEditDetails}
            />

            <VideoSourceSection
              sourceType={sourceType}
              onSourceChange={(type) => {
                setSourceType(type);
                setError("");
              }}
              selectedFile={selectedFile}
              inputRef={fileInputRef}
              onFileChange={handleFileChange}
              onRemoveFile={handleRemoveFile}
              videoUrl={videoUrl}
              onUrlChange={(value) => {
                setVideoUrl(value);
                setError("");
              }}
              onUrlPreview={handleUrlPreview}
              previewUrl={previewUrl}
            />

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600">
                <X size={17} />
                {error}
              </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-6 sm:flex-row sm:justify-between">
              <Link
                href="/dashboard/projects"
                className="inline-flex items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </Link>

              <button
                type="button"
                onClick={handleCreateProject}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-200 hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    Create Project
                    <ArrowRight size={17} />
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <ProjectDetailsModal
          form={form}
          error={error}
          onChange={updateField}
          onSubmit={handleSaveDetails}
        />
      )}
    </div>
  );
}