import { z } from "zod";

// ---------- Constants ----------
export const VISIBILITY_OPTIONS = ["private", "public", "organization"] as const;
export const SOURCE_TYPES = ["upload", "url"] as const;
export const ALLOWED_MIME_TYPES = [
  "video/mp4",
  "video/mov",
  "video/avi",
  "video/mkv",
  "video/webm",
] as const;
export const MAX_VIDEO_SIZE = 2 * 1024 * 1024 * 1024; // 2GB

// ---------- Sub-schema ----------
const sourceSchema = z
  .object({
   videoId: z
  .string()
  .regex(
    /^[a-f\d]{8}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}(\.\w+)?$/i,
    "Invalid video ID"
  )
  .optional(),
    fileName: z.string().trim().max(255).optional(),
    storagePath: z.string().trim().max(500).optional(),
    mimeType: z.enum(ALLOWED_MIME_TYPES).optional(),
    size: z
      .number()
      .int("size must be an integer")
      .positive("size must be positive")
      .max(MAX_VIDEO_SIZE, "size exceeds maximum allowed")
      .optional(),
    sourceUrl: z
      .string()
      .url("sourceUrl must be a valid URL")
      .max(2048)
      .refine((v) => /^https?:\/\//i.test(v), "URL must start with http:// or https://")
      .optional(),
  })
  .strict();

// ---------- Main schema ----------
export const createProjectSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters").max(150),
    description: z.string().trim().max(2000).optional(),
    category: z.string().trim().min(1, "Category is required").max(100),
    projectType: z.string().trim().min(1, "Project type is required").max(100),
    language: z.string().trim().min(2, "Language is required").max(50),
    clipFormat: z.string().trim().min(1, "Clip format is required").max(50),
    visibility: z.enum(VISIBILITY_OPTIONS).default("private"),
    targetAudience: z.string().trim().max(500).optional(),
    sourceType: z.enum(SOURCE_TYPES),
    source: sourceSchema.optional().default({}),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.sourceType === "upload") {
      if (!data.source?.videoId) {
        ctx.addIssue({
          code: "custom",
          path: ["source", "videoId"],
          message: "Uploaded video ID is required.",
        });
      }
      if (data.source?.sourceUrl) {
        ctx.addIssue({
          code: "custom",
          path: ["source", "sourceUrl"],
          message: "sourceUrl is not allowed for upload type.",
        });
      }
    }

    if (data.sourceType === "url") {
      if (!data.source?.sourceUrl) {
        ctx.addIssue({
          code: "custom",
          path: ["source", "sourceUrl"],
          message: "Video URL is required.",
        });
      }
      if (data.source?.videoId) {
        ctx.addIssue({
          code: "custom",
          path: ["source", "videoId"],
          message: "videoId is not allowed for url type.",
        });
      }
    }
  });

export type CreateProjectInput = z.infer<typeof createProjectSchema>;