import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/jpg": ".jpg",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
};

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 25 * 1024 * 1024; // 25MB

export interface SavedFileResult {
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  mediaType: "IMAGE" | "VIDEO";
}

export async function saveUploadedFile(file: File): Promise<SavedFileResult> {
  const mimeType = file.type.toLowerCase();
  const ext = ALLOWED_MIME_TYPES[mimeType];

  if (!ext) {
    throw new Error(
      `Unsupported file type "${mimeType}". Allowed: JPEG, PNG, WEBP, MP4, WEBM, MOV.`
    );
  }

  const isVideo = mimeType.startsWith("video/");
  const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;

  if (file.size > maxSize) {
    throw new Error(
      `File size exceeds limit (${(maxSize / (1024 * 1024)).toFixed(0)}MB maximum).`
    );
  }

  // Ensure uploads directory exists
  await fs.mkdir(UPLOADS_DIR, { recursive: true });

  // Generate safe non-guessable filename
  const uniqueName = `${crypto.randomUUID()}${ext}`;
  const targetPath = path.join(UPLOADS_DIR, uniqueName);

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(targetPath, buffer);

  return {
    url: `/uploads/${uniqueName}`,
    fileName: file.name.replace(/[^a-zA-Z0-9._-]/g, "_"),
    fileSize: file.size,
    mimeType,
    mediaType: isVideo ? "VIDEO" : "IMAGE",
  };
}
