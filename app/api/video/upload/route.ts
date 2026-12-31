
import { NextRequest, NextResponse } from "next/server";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 200 * 1024 * 1024; // 200 MB

const ALLOWED_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-matroska",
  "video/mpeg",
];

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("video");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Video file is required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { success: false, message: "Unsupported video format." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "Video must be smaller than 200 MB." },
        { status: 400 }
      );
    }

    const extension = path.extname(file.name).toLowerCase();

    const allowedExtensions = [
      ".mp4",
      ".webm",
      ".mov",
      ".avi",
      ".mkv",
      ".mpeg",
      ".mpg",
    ];

    if (!allowedExtensions.includes(extension)) {
      return NextResponse.json(
        { success: false, message: "Invalid video extension." },
        { status: 400 }
      );
    }

    const uploadDirectory = path.join(
      process.cwd(),
      "storage",
      "uploads"
    );

    await mkdir(uploadDirectory, { recursive: true });

    const videoId = `${randomUUID()}${extension}`;
    const outputPath = path.join(uploadDirectory, videoId);

    const buffer = Buffer.from(await file.arrayBuffer());

    await writeFile(outputPath, buffer, { flag: "wx" });

    return NextResponse.json({
      success: true,
      message: "Video uploaded successfully.",
      video: {
        videoId,
        fileName: file.name,
        size: file.size,
        mimeType: file.type,
      },
    });
  } catch (error) {
    console.error("Video Upload Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Video upload failed.",
      },
      { status: 500 }
    );
  }
}
