
import fs from "node:fs";
import path from "node:path";
import dns from "node:dns/promises";
import net from "node:net";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

const MAX_VIDEO_SIZE = 1024 * 1024 * 1024; // 1 GB

function isPrivateIPv4(ip: string) {
  const parts = ip.split(".").map(Number);

  if (parts.length !== 4 || parts.some((n) => n < 0 || n > 255)) {
    return true;
  }

  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    a >= 224 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127)
  );
}

function isPrivateIPv6(ip: string) {
  const value = ip.toLowerCase();

  return (
    value === "::" ||
    value === "::1" ||
    value.startsWith("fc") ||
    value.startsWith("fd") ||
    value.startsWith("fe8") ||
    value.startsWith("fe9") ||
    value.startsWith("fea") ||
    value.startsWith("feb") ||
    value.startsWith("::ffff:")
  );
}

async function assertPublicHost(hostname: string) {
  const host = hostname.toLowerCase();

  if (
    host === "localhost" ||
    host.endsWith(".localhost") ||
    host.endsWith(".local")
  ) {
    throw new Error("Private network URLs are not allowed.");
  }

  if (net.isIP(host)) {
    const blocked =
      net.isIPv4(host)
        ? isPrivateIPv4(host)
        : isPrivateIPv6(host);

    if (blocked) {
      throw new Error("Private IP addresses are not allowed.");
    }

    return;
  }

  const addresses = await dns.lookup(host, { all: true });

  if (!addresses.length) {
    throw new Error("Unable to resolve video host.");
  }

  for (const item of addresses) {
    const blocked =
      item.family === 4
        ? isPrivateIPv4(item.address)
        : isPrivateIPv6(item.address);

    if (blocked) {
      throw new Error("Video host resolves to a private IP.");
    }
  }
}

function getExtension(contentType: string) {
  const mime = contentType.split(";")[0].trim().toLowerCase();

  const extensions: Record<string, string> = {
    "video/mp4": ".mp4",
    "video/webm": ".webm",
    "video/quicktime": ".mov",
    "video/x-matroska": ".mkv",
    "video/mpeg": ".mpeg",
  };

  const extension = extensions[mime];

  if (!extension) {
    throw new Error("Unsupported video format: " + mime);
  }

  return { mime, extension };
}

export async function downloadVideo(
  videoUrl: string,
  projectId: string
) {
  const parsedUrl = new URL(videoUrl);

  if (!["http:", "https:"].includes(parsedUrl.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported.");
  }

  await assertPublicHost(parsedUrl.hostname);

  const response = await fetch(parsedUrl, {
    redirect: "error",
    signal: AbortSignal.timeout(10 * 60 * 1000),
  });

  if (!response.ok || !response.body) {
    throw new Error("Unable to download video from this URL.");
  }

  const contentType = response.headers.get("content-type") || "";
  const { mime, extension } = getExtension(contentType);

  const contentLength = Number(
    response.headers.get("content-length") || 0
  );

  if (contentLength > MAX_VIDEO_SIZE) {
    throw new Error("Video exceeds the 1 GB limit.");
  }

  const projectDir = path.join(
    process.cwd(),
    "storage",
    "videos",
    projectId
  );

  await fs.promises.mkdir(projectDir, { recursive: true });

  const fileName = `original${extension}`;
  const filePath = path.join(projectDir, fileName);

  let downloadedBytes = 0;

  const limiter = new Transform({
    transform(chunk, encoding, callback) {
      downloadedBytes += chunk.length;

      if (downloadedBytes > MAX_VIDEO_SIZE) {
        callback(new Error("Video exceeds the 1 GB limit."));
        return;
      }

      callback(null, chunk);
    },
  });

  try {
    await pipeline(
      Readable.fromWeb(response.body as any),
      limiter,
      fs.createWriteStream(filePath, { flags: "wx" })
    );
  } catch (error) {
    await fs.promises.rm(projectDir, {
      recursive: true,
      force: true,
    });

    throw error;
  }

  return {
    filePath,
    fileName,
    storagePath: path
      .relative(process.cwd(), filePath)
      .split(path.sep)
      .join("/"),
    mimeType: mime,
    size: downloadedBytes,
  };
}
