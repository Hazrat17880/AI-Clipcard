
import { NextRequest, NextResponse } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

export const runtime = "nodejs";

function isPrivateIPv4(ip: string) {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((n) => n < 0 || n > 255)) {
    return true;
  }

  const [a, b, c] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 192 && b === 0 && c === 0) ||
    (a === 192 && b === 0 && c === 2) ||
    (a === 198 && (b === 18 || b === 19)) ||
    (a === 198 && b === 51 && c === 100) ||
    (a === 203 && b === 0 && c === 113)
  );
}

function isYouTubeUrl(url: URL) {
  const host = url.hostname.toLowerCase().replace(/^www\./, "");

  if (host === "youtu.be") {
    return /^\/[a-zA-Z0-9_-]{11}\/?$/.test(url.pathname);
  }

  if (
    host === "youtube.com" ||
    host === "m.youtube.com" ||
    host === "music.youtube.com"
  ) {
    if (url.pathname === "/watch") {
      return /^[a-zA-Z0-9_-]{11}$/.test(url.searchParams.get("v") || "");
    }

    return /^\/(embed|shorts)\/[a-zA-Z0-9_-]{11}\/?$/.test(
      url.pathname
    );
  }

  return false;
}

async function isPublicHostname(hostname: string) {
  // Reject IP literals. IPv6 is not supported by this validator.
  if (isIP(hostname) !== 0) return false;

  if (
    hostname === "localhost" ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local")
  ) {
    return false;
  }

  try {
    const addresses = await lookup(hostname, { all: true });

    if (!addresses.length) return false;

    // Reject the hostname if any DNS result is not a public IPv4 address.
    return addresses.every(
      (item) =>
        isIP(item.address) === 4 && !isPrivateIPv4(item.address)
    );
  } catch {
    return false;
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const rawUrl = body?.url;

    if (typeof rawUrl !== "string" || !rawUrl.trim()) {
      return NextResponse.json(
        { valid: false, message: "Please provide a video URL." },
        { status: 400 }
      );
    }

    let url: URL;

    try {
      url = new URL(rawUrl.trim());
    } catch {
      return NextResponse.json(
        { valid: false, message: "Invalid URL. Please check your link." },
        { status: 400 }
      );
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      return NextResponse.json(
        { valid: false, message: "Only HTTP and HTTPS URLs are supported." },
        { status: 400 }
      );
    }

    // YouTube: verify the video through YouTube's official oEmbed endpoint.
    if (isYouTubeUrl(url)) {
      const oembedUrl = new URL("https://www.youtube.com/oembed");
      oembedUrl.searchParams.set("url", url.toString());
      oembedUrl.searchParams.set("format", "json");

      const response = await fetch(oembedUrl, {
        method: "GET",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
        cache: "no-store",
      });

      if (!response.ok) {
        return NextResponse.json(
          {
            valid: false,
            message: "This YouTube video could not be verified. It may be private, unavailable, or invalid.",
          },
          { status: 422 }
        );
      }

      const data = await response.json();

      return NextResponse.json({
        valid: true,
        source: "youtube",
        title: data.title || "YouTube Video",
        thumbnail: data.thumbnail_url || null,
        message: "YouTube video verified successfully.",
      });
    }

    // Direct video URL: check the actual response Content-Type.
    if (!(await isPublicHostname(url.hostname))) {
      return NextResponse.json(
        {
          valid: false,
          message: "This URL host is not allowed or cannot be verified safely.",
        },
        { status: 400 }
      );
    }

    const response = await fetch(url, {
      method: "HEAD",
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });

    // Do not follow redirects. The user can provide the final direct URL.
    if (response.status >= 300 && response.status < 400) {
      return NextResponse.json(
        {
          valid: false,
          message: "This URL redirects. Please paste the final direct video URL.",
        },
        { status: 422 }
      );
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          valid: false,
          message: "Video URL is unavailable or cannot be accessed.",
        },
        { status: 422 }
      );
    }

    const contentType = response.headers.get("content-type") || "";

    if (!contentType.toLowerCase().startsWith("video/")) {
      return NextResponse.json(
        {
          valid: false,
          message: "This link does not point to a video file.",
        },
        { status: 422 }
      );
    }

    return NextResponse.json({
      valid: true,
      source: "direct",
      contentType,
      message: "Video URL verified successfully.",
    });
  } catch {
    return NextResponse.json(
      {
        valid: false,
        message: "Unable to verify this URL. Please try another link.",
      },
      { status: 500 }
    );
  }
}
