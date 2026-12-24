
import { NextRequest, NextResponse } from "next/server";

type VideoSource =
  | "youtube"
  | "twitch"
  | "kick"
  | "direct"
  | "unsupported";

function validateVideoUrl(url: string) {
  try {
    const parsedUrl = new URL(url);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      return {
        valid: false,
        message: "Only HTTP and HTTPS URLs are allowed.",
      };
    }

    const hostname = parsedUrl.hostname
      .toLowerCase()
      .replace(/^www\./, "");

    let source: VideoSource = "unsupported";

    if (
      ["youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com"]
        .includes(hostname)
    ) {
      source = "youtube";
    } else if (
      ["twitch.tv", "m.twitch.tv", "clips.twitch.tv"]
        .includes(hostname)
    ) {
      source = "twitch";
    } else if (hostname === "kick.com") {
      source = "kick";
    } else if (
      [".mp4", ".mov", ".webm", ".m4v"].some((ext) =>
        parsedUrl.pathname.toLowerCase().endsWith(ext)
      )
    ) {
      source = "direct";
    }

    if (source === "unsupported") {
      return {
        valid: false,
        message: "This video URL is not supported.",
      };
    }

    return {
      valid: true,
      source,
      message: `${source} URL format is valid.`,
    };
  } catch {
    return {
      valid: false,
      message: "Please provide a valid video URL.",
    };
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = body?.url;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Video URL is required.",
        },
        { status: 400 }
      );
    }

    const result = validateVideoUrl(url);

    return NextResponse.json(
      {
        success: result.valid,
        ...result,
      },
      { status: result.valid ? 200 : 400 }
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request body.",
      },
      { status: 400 }
    );
  }
}
