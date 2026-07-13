import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/client.js";
import { requireAdmin } from "../middleware/auth.js";

export const templatesRouter = Router();
templatesRouter.use(requireAdmin);

templatesRouter.get("/", async (_req, res) => {
  const templates = await prisma.template.findMany({
    orderBy: { name: "asc" },
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      thumbnail: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  res.json({ templates });
});

templatesRouter.get("/:id", async (req, res) => {
  const template = await prisma.template.findUnique({
    where: { id: req.params.id },
  });
  if (!template) {
    res.status(404).json({ error: "Template não encontrado" });
    return;
  }
  res.json({ template });
});

const updateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  grapesjsJson: z.string().optional(),
  html: z.string().optional(),
  css: z.string().optional(),
  thumbnail: z.string().optional().nullable(),
});

templatesRouter.put("/:id", async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }
  try {
    const template = await prisma.template.update({
      where: { id: req.params.id },
      data: parsed.data,
    });
    res.json({ template });
  } catch {
    res.status(404).json({ error: "Template não encontrado" });
  }
});
