import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** Project root: idap-site111-main (src/ or dist/ → three levels up) */
export const PROJECT_ROOT = path.resolve(__dirname, "../../..");
/** cms/ folder */
export const CMS_ROOT = path.resolve(PROJECT_ROOT, "cms");
/** cms/server */
export const SERVER_ROOT = path.resolve(PROJECT_ROOT, "cms", "server");
/** Uploads directory */
export const UPLOADS_DIR = path.join(SERVER_ROOT, "uploads");
/** Admin SPA build output */
export const ADMIN_DIST = path.join(CMS_ROOT, "admin", "dist");

dotenv.config({ path: path.join(PROJECT_ROOT, ".env") });
dotenv.config({ path: path.join(SERVER_ROOT, ".env") });

export const config = {
  port: Number(process.env.PORT || 3000),
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET || "dev-insecure-secret-change-me",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "7d",
  adminOrigin: process.env.ADMIN_ORIGIN || "http://localhost:5173",
  adminEmail: process.env.CMS_ADMIN_EMAIL || "admin@idap.local",
  adminPassword: process.env.CMS_ADMIN_PASSWORD || "admin123456",
  adminName: process.env.CMS_ADMIN_NAME || "Administrador IDAP",
};
