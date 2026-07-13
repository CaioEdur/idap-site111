import path from "node:path";
import fs from "node:fs";
import multer from "multer";
import { UPLOADS_DIR } from "../config.js";

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, "_");
    const unique = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safe}`;
    cb(null, unique);
  },
});

function fileFilter(
  _req: Express.Request,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback
) {
  const ok =
    file.mimetype.startsWith("image/") || file.mimetype.startsWith("video/");
  if (!ok) {
    cb(new Error("Apenas imagens e vídeos são permitidos"));
    return;
  }
  cb(null, true);
}

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 },
});

export function assetPublicPath(filename: string): string {
  return `/uploads/${filename}`;
}

export function assetAbsolutePath(filename: string): string {
  return path.join(UPLOADS_DIR, filename);
}
