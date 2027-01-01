
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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

const MAX_VIDEO_SIZE = 200 * 1024 * 1024;

const ALLOWED_VIDEO_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
  "video/webm",
  "video/mpeg",
];

function getApiErrorMessage(result: any): string {
  if (result?.errors) {
    return Object.entries(result.errors)
      .map(([field, messages]) => {
        const message = Array.isArray(messages)
          ? messages.join(", ")
          : String(messages);

        return `${field}: ${message}`;
      })
      .join(" | ");
  }

  if (typeof result?.message === "string") {
    return result.message;
  }

  return "Unable to create project. Please try again.";
}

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

  // ---------- Cleanup preview URL ----------
  useEffect(() => {
    return () => {
      if (previewUrl.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  // ---------- Update form ----------
  const updateField = (
    field: string | number | symbol,
    value: string
  ) => {
    setForm((prev) => ({
      ...prev,
      [field as keyof ProjectForm]: value,
    }));

    setError("");
  };

  // ---------- Save project details ----------
  const handleSaveDetails = (
    e: React.FormEvent<HTMLFormElement>
  ) => {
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
      setError(
        "Organization projects require an organization membership."
      );
      return;
    }

    setSavedForm({ ...form });
    setDetailsSaved(true);
    setShowModal(false);
    setError("");
  };

  // ---------- Edit project details ----------
  const handleEditDetails = () => {
    if (savedForm) {
      setForm(savedForm);
    }

    setShowModal(true);
  };

  // ---------- Select video ----------
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_VIDEO_TYPES.includes(file.type)) {
      setError("Unsupported video format. Please select a supported video.");
      e.target.value = "";
      return;
    }

    if (file.size <= 0 || file.size > MAX_VIDEO_SIZE) {
      setError("Video size must be greater than 0 and not exceed 200 MB.");
      e.target.value = "";
      return;
    }

    const url = URL.createObjectURL(file);

    setPreviewUrl(url);
    setSelectedFile(file);
    setError("");
  };

  // ---------- Remove video ----------
  const handleRemoveFile = () => {
    setSelectedFile(null);
    setPreviewUrl("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }

    setError("");
  };

  // ---------- URL preview ----------
  const handleUrlPreview = () => {
    if (!videoUrl.trim()) {
      setError("Please enter a video URL.");
      return;
    }

    try {
      const parsedUrl = new URL(videoUrl.trim());

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        throw new Error("Invalid protocol");
      }

      setPreviewUrl(parsedUrl.toString());
      setError("");
    } catch {
      setError("Please enter a valid HTTP or HTTPS URL.");
    }
  };

  // ---------- Create Project ----------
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
      let source: {
        videoId?: string;
        fileName?: string;
        mimeType?: string;
        size?: number;
        sourceUrl?: string;
      };

      // STEP 1: Upload video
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

        if (!uploadResult.video?.videoId) {
          throw new Error("Video ID was not returned by upload API.");
        }

        source = {
          videoId: uploadResult.video.videoId,
          fileName: uploadResult.video.fileName,
          mimeType: uploadResult.video.mimeType,
          size: uploadResult.video.size,
        };
      } else {
        // STEP 1: Prepare URL
        let parsedUrl: URL;

        try {
          parsedUrl = new URL(videoUrl.trim());
        } catch {
          throw new Error("Please enter a valid video URL.");
        }

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          throw new Error("Only HTTP and HTTPS URLs are allowed.");
        }

        source = {
          sourceUrl: parsedUrl.toString(),
        };
      }

      // STEP 2: Create project in MongoDB
      const projectResponse = await fetch(
        "/api/projects/create-project",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: savedForm.name.trim(),
            description: savedForm.description?.trim() || "",
            category: savedForm.category,
            projectType: savedForm.projectType,
            language: savedForm.language,
            clipFormat: savedForm.clipFormat,
            visibility: savedForm.visibility,
            targetAudience: savedForm.targetAudience?.trim() || "",
            sourceType,
            source,
          }),
        }
      );

      const projectResult = await projectResponse.json();

      if (!projectResponse.ok || !projectResult.success) {
        console.error("Project API Error:", projectResult);

        throw new Error(getApiErrorMessage(projectResult));
      }

      const createdProject = projectResult.project;

      if (!createdProject?.id) {
        throw new Error("Project ID was not returned by the server.");
      }

      // STEP 3: Save temporary editor metadata
      sessionStorage.setItem(
        "clipschips-pending-upload",
        JSON.stringify({
          projectId: createdProject.id,
          videoId: source.videoId,
          fileName: source.fileName,
          fileSize: source.size,
          fileType: source.mimeType,
          previewUrl: sourceType === "upload" ? previewUrl : "",
          sourceUrl:
            sourceType === "url" ? source.sourceUrl : undefined,
        })
      );

      toast.success("Project created successfully!");

      // STEP 4: Navigate to editor
      router.push(`/dashboard/editor/${createdProject.id}`);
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

  // ---------- UI ----------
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
