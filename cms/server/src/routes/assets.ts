import fs from "node:fs";
import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/client.js";
import { requireAdmin } from "../middleware/auth.js";
import { upload, assetPublicPath, assetAbsolutePath } from "../middleware/upload.js";

export const assetsRouter = Router();
assetsRouter.use(requireAdmin);

assetsRouter.get("/", async (req, res) => {
  const folder = typeof req.query.folder === "string" ? req.query.folder : undefined;
  const assets = await prisma.asset.findMany({
    where: folder ? { folder } : undefined,
    orderBy: { createdAt: "desc" },
  });
  res.json({ assets });
});

assetsRouter.get("/folders", async (_req, res) => {
  const rows = await prisma.asset.findMany({
    select: { folder: true },
    distinct: ["folder"],
    orderBy: { folder: "asc" },
  });
  res.json({ folders: rows.map((r) => r.folder) });
});

assetsRouter.post("/upload", upload.single("file"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "Arquivo obrigatório" });
    return;
  }
  const folder =
    typeof req.body.folder === "string" && req.body.folder.trim()
      ? req.body.folder.trim()
      : "/";

  const asset = await prisma.asset.create({
    data: {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      folder,
      path: assetPublicPath(req.file.filename),
      createdById: req.user!.id,
    },
  });

  res.status(201).json({ asset });
});

const folderSchema = z.object({
  folder: z.string().min(1),
});

assetsRouter.patch("/:id", async (req, res) => {
  const parsed = folderSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Pasta inválida" });
    return;
  }
  try {
    const asset = await prisma.asset.update({
      where: { id: req.params.id },
      data: { folder: parsed.data.folder },
    });
    res.json({ asset });
  } catch {
    res.status(404).json({ error: "Asset não encontrado" });
  }
});

assetsRouter.delete("/:id", async (req, res) => {
  const asset = await prisma.asset.findUnique({ where: { id: req.params.id } });
  if (!asset) {
    res.status(404).json({ error: "Asset não encontrado" });
    return;
  }
  const abs = assetAbsolutePath(asset.filename);
  if (fs.existsSync(abs)) {
    fs.unlinkSync(abs);
  }
  await prisma.asset.delete({ where: { id: asset.id } });
  res.json({ ok: true });
});
