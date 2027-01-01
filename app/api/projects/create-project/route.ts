
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { stat } from "fs/promises";
import path from "path";

import { connectDB } from "@/lib/db/route";
import Project from "@/lib/model/project";
import { createProjectSchema } from "@/lib/validations/projects";

export const runtime = "nodejs";

// ---------- Rate limiter ----------
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const RATE_LIMIT = 20;
const WINDOW_MS = 60 * 1000;

function rateLimit(ip: string) {
  const now = Date.now();

  if (rateLimitMap.size > 1000) {
    for (const [key, value] of rateLimitMap) {
      if (now > value.resetAt) {
        rateLimitMap.delete(key);
      }
    }
  }

  const entry = rateLimitMap.get(ip);

  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, {
      count: 1,
      resetAt: now + WINDOW_MS,
    });

    return { allowed: true };
  }

  if (entry.count >= RATE_LIMIT) {
    return {
      allowed: false,
      retryAfter: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count++;

  return { allowed: true };
}

// ---------- Helpers ----------
function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    "unknown"
  );
}

function sanitizeString(value: string): string {
  return value.trim().replace(/[\u0000-\u001F\u007F]/g, "");
}

function parseIntSafe(value: string | null, fallback: number): number {
  const number = Number.parseInt(value || "", 10);

  return Number.isNaN(number) ? fallback : number;
}

// ---------- Verify uploaded video ----------
async function getVerifiedVideoPath(videoId: string): Promise<string> {
  const validVideoId =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(mp4|webm|mov|avi|mkv|mpeg|mpg)$/i;

  if (!validVideoId.test(videoId)) {
    throw new Error("Invalid video ID.");
  }

  const uploadDirectory = path.resolve(
    process.cwd(),
    "storage",
    "uploads"
  );

  const filePath = path.resolve(uploadDirectory, videoId);

  // Ensure file remains inside uploads directory.
  if (path.dirname(filePath) !== uploadDirectory) {
    throw new Error("Invalid video storage path.");
  }

  const fileStats = await stat(filePath);

  if (!fileStats.isFile()) {
    throw new Error("Uploaded video not found.");
  }

  return path.join("storage", "uploads", videoId);
}

// ---------- POST: Create Project ----------
export async function POST(request: NextRequest) {
  const ip = getClientIp(request);

  const { allowed, retryAfter } = rateLimit(ip);

  if (!allowed) {
    return NextResponse.json(
      {
        success: false,
        message: "Too many requests. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfter),
        },
      }
    );
  }

  const contentType = request.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    return NextResponse.json(
      {
        success: false,
        message: "Content-Type must be application/json.",
      },
      { status: 415 }
    );
  }

  try {
    // Request body size check
    const rawText = await request.text();

    if (new TextEncoder().encode(rawText).byteLength > 100_000) {
      return NextResponse.json(
        {
          success: false,
          message: "Request body too large.",
        },
        { status: 413 }
      );
    }

    // Parse JSON
    let body: unknown;

    try {
      body = JSON.parse(rawText);
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON body.",
        },
        { status: 400 }
      );
    }

    // Zod validation
    const parsed = createProjectSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    // Connect MongoDB
    await connectDB();

    // Prepare source data
    let source: {
      videoId?: string;
      fileName?: string;
      storagePath?: string;
      mimeType?: string;
      size?: number;
      sourceUrl?: string;
    };

    if (data.sourceType === "upload") {
      const videoId = data.source?.videoId;

      if (!videoId) {
        return NextResponse.json(
          {
            success: false,
            message: "Uploaded video ID is required.",
          },
          { status: 400 }
        );
      }

      // Verify uploaded file exists on server
      const storagePath = await getVerifiedVideoPath(videoId);

      source = {
        videoId,
        fileName: data.source?.fileName
          ? sanitizeString(data.source.fileName)
          : undefined,
        storagePath,
        mimeType: data.source?.mimeType,
        size: data.source?.size,
      };
    } else {
      const sourceUrl = data.source?.sourceUrl;

      if (!sourceUrl) {
        return NextResponse.json(
          {
            success: false,
            message: "Video URL is required.",
          },
          { status: 400 }
        );
      }

      let parsedUrl: URL;

      try {
        parsedUrl = new URL(sourceUrl);
      } catch {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid video URL.",
          },
          { status: 400 }
        );
      }

      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        return NextResponse.json(
          {
            success: false,
            message: "Only HTTP and HTTPS URLs are allowed.",
          },
          { status: 400 }
        );
      }

      source = {
        sourceUrl: parsedUrl.toString(),
      };
    }

    // Create project in MongoDB
    const project = await Project.create({
      name: sanitizeString(data.name),

      description: data.description
        ? sanitizeString(data.description)
        : undefined,

      category: sanitizeString(data.category),
      projectType: sanitizeString(data.projectType),
      language: sanitizeString(data.language),
      clipFormat: sanitizeString(data.clipFormat),

      visibility: data.visibility,

      targetAudience: data.targetAudience
        ? sanitizeString(data.targetAudience)
        : undefined,

      sourceType: data.sourceType,
      source,

      status: "Draft",
      clips: 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Project created successfully.",
        project: {
          id: project._id.toString(),
          name: project.name,
          description: project.description,
          category: project.category,
          projectType: project.projectType,
          language: project.language,
          clipFormat: project.clipFormat,
          visibility: project.visibility,
          targetAudience: project.targetAudience,
          sourceType: project.sourceType,
          source: project.source,
          status: project.status,
          clips: project.clips,
          createdAt: project.createdAt,
          updatedAt: project.updatedAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Create Project API Error:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      const errors = Object.fromEntries(
        Object.entries(error.errors).map(([key, value]) => [
          key,
          value.message,
        ])
      );

      return NextResponse.json(
        {
          success: false,
          message: "Project validation failed.",
          errors,
        },
        { status: 400 }
      );
    }

    if (error instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        {
          success: false,
          message: `Invalid value for field: ${error.path}`,
        },
        { status: 400 }
      );
    }

    if (
      error instanceof Error &&
      (error.message === "Invalid video ID." ||
        error.message === "Uploaded video not found." ||
        error.message === "Invalid video storage path.")
    ) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: 400 }
      );
    }

    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      (error as { code?: number }).code === 11000
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Duplicate entry found.",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create project.",
      },
      { status: 500 }
    );
  }
}

// ---------- GET: Fetch Projects ----------
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      parseIntSafe(searchParams.get("page"), 1)
    );

    const limit = Math.min(
      50,
      Math.max(1, parseIntSafe(searchParams.get("limit"), 10))
    );

    const status = searchParams.get("status");
    const search = searchParams.get("q")?.trim();

    const filter: Record<string, unknown> = {};

    if (
      status &&
      ["Draft", "Processing", "Completed", "Failed"].includes(status)
    ) {
      filter.status = status;
    }

    if (search && search.length <= 100) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { name: { $regex: escaped, $options: "i" } },
        { description: { $regex: escaped, $options: "i" } },
      ];
    }

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),

      Project.countDocuments(filter),
    ]);

    const formattedProjects = projects.map((project) => ({
      ...project,
      id: project._id.toString(),
      _id: undefined,
      __v: undefined,
    }));

    return NextResponse.json({
      success: true,
      data: formattedProjects,

      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get Projects API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch projects.",
      },
      { status: 500 }
    );
  }
}
