
import { NextRequest, NextResponse } from "next/server";

type VideoSource =
  | "youtube"
  | "twitch"
  | "kick"
  | "direct"
  | "unsupported";

function detectVideoSource(url: string): VideoSource {
  let parsedUrl: URL;

  try {
    parsedUrl = new URL(url);
  } catch {
    return "unsupported";
  }

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    return "unsupported";
  }

  const hostname = parsedUrl.hostname.toLowerCase().replace(/^www\./, "");

  // YouTube
  if (
    hostname === "youtube.com" ||
    hostname === "m.youtube.com" ||
    hostname === "youtu.be" ||
    hostname === "youtube-nocookie.com"
  ) {
    return "youtube";
  }

  // Twitch
  if (
    hostname === "twitch.tv" ||
    hostname === "m.twitch.tv" ||
    hostname === "clips.twitch.tv"
  ) {
    return "twitch";
  }

  // Kick
  if (hostname === "kick.com") {
    return "kick";
  }

  // Direct video URLs
  const videoExtensions = [".mp4", ".mov", ".webm", ".m4v"];

  const pathname = parsedUrl.pathname.toLowerCase();

  if (videoExtensions.some((ext) => pathname.endsWith(ext))) {
    return "direct";
  }

  return "unsupported";
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const url = body.url;

    if (!url || typeof url !== "string") {
      return NextResponse.json(
        {
          success: false,
          message: "Video URL is required.",
        },
        { status: 400 }
      );
    }

    const source = detectVideoSource(url);

    return NextResponse.json({
      success: true,
      source,
      supported: source !== "unsupported",
      message:
        source === "unsupported"
          ? "This video source is not supported."
          : `${source} source detected successfully.`,
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request.",
      },
      { status: 400 }
    );
  }
}
