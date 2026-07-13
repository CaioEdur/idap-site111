import fs from "node:fs";
import path from "node:path";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import {
  config,
  PROJECT_ROOT,
  UPLOADS_DIR,
  ADMIN_DIST,
} from "./config.js";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { pagesRouter } from "./routes/pages.js";
import { templatesRouter } from "./routes/templates.js";
import { assetsRouter } from "./routes/assets.js";
import { publicPagesRouter } from "./routes/public-pages.js";

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const app = express();

app.use(
  cors({
    origin: [config.adminOrigin, `http://localhost:${config.port}`],
    credentials: true,
  })
);
app.use(express.json({ limit: "10mb" }));
app.use(cookieParser());

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "idap-cms" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/cms/pages", pagesRouter);
app.use("/api/cms/templates", templatesRouter);
app.use("/api/cms/assets", assetsRouter);

app.use("/uploads", express.static(UPLOADS_DIR));
app.use("/p", publicPagesRouter);

const adminBuilt = fs.existsSync(path.join(ADMIN_DIST, "index.html"));
if (adminBuilt) {
  app.use("/admin", express.static(ADMIN_DIST));
  app.get(/^\/admin\/.*/, (_req, res) => {
    res.sendFile(path.join(ADMIN_DIST, "index.html"));
  });
} else {
  app.get("/admin", (_req, res) => {
    res.redirect(config.adminOrigin + "/admin/");
  });
  app.get(/^\/admin\/.*/, (req, res) => {
    res.redirect(config.adminOrigin + req.originalUrl);
  });
}

// Existing static site (only public assets — do not expose cms/, .env, etc.)
app.use("/css", express.static(path.join(PROJECT_ROOT, "css")));
app.use("/js", express.static(path.join(PROJECT_ROOT, "js")));
app.use("/assets", express.static(path.join(PROJECT_ROOT, "assets")));
app.get("/biblioteca.html", (_req, res) => {
  res.sendFile(path.join(PROJECT_ROOT, "biblioteca.html"));
});
app.get("/", (_req, res) => {
  res.sendFile(path.join(PROJECT_ROOT, "index.html"));
});

app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  const message = err instanceof Error ? err.message : "Erro interno";
  res.status(500).json({ error: message });
});

app.listen(config.port, () => {
  console.log(`IDAP CMS server listening on http://localhost:${config.port}`);
  console.log(`  Static site: http://localhost:${config.port}/`);
  console.log(`  Admin:       http://localhost:${config.port}/admin/`);
  console.log(`  API:         http://localhost:${config.port}/api/`);
});
