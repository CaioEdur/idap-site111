import { Router } from "express";
import { z } from "zod";
import { prisma } from "../db/client.js";
import { requireAdmin } from "../middleware/auth.js";

export const pagesRouter = Router();
pagesRouter.use(requireAdmin);

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

const seoFields = {
  seoTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
  ogTitle: z.string().optional().nullable(),
  ogDescription: z.string().optional().nullable(),
  ogImage: z.string().optional().nullable(),
  keywords: z.string().optional().nullable(),
};

const createSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).optional(),
  templateId: z.string().optional().nullable(),
  ...seoFields,
});

const updateSchema = z.object({
  title: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  grapesjsJson: z.string().optional(),
  html: z.string().optional(),
  css: z.string().optional(),
  templateId: z.string().optional().nullable(),
  ...seoFields,
});

pagesRouter.get("/", async (_req, res) => {
  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      title: true,
      slug: true,
      status: true,
      seoTitle: true,
      templateId: true,
      createdAt: true,
      updatedAt: true,
      publishedAt: true,
      template: { select: { id: true, name: true, slug: true } },
    },
  });
  res.json({ pages });
});

pagesRouter.get("/:id", async (req, res) => {
  const page = await prisma.page.findUnique({
    where: { id: req.params.id },
    include: { template: true },
  });
  if (!page) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }
  res.json({ page });
});

pagesRouter.post("/", async (req, res) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos", details: parsed.error.flatten() });
    return;
  }

  let slug = slugify(parsed.data.slug || parsed.data.title);
  if (!slug) slug = `page-${Date.now()}`;

  const existing = await prisma.page.findUnique({ where: { slug } });
  if (existing) {
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  let grapesjsJson = "{}";
  let html = "";
  let css = "";

  if (parsed.data.templateId) {
    const tpl = await prisma.template.findUnique({
      where: { id: parsed.data.templateId },
    });
    if (tpl) {
      grapesjsJson = tpl.grapesjsJson;
      html = tpl.html;
      css = tpl.css;
    }
  }

  const page = await prisma.page.create({
    data: {
      title: parsed.data.title,
      slug,
      status: "draft",
      grapesjsJson,
      html,
      css,
      templateId: parsed.data.templateId || null,
      seoTitle: parsed.data.seoTitle ?? parsed.data.title,
      metaDescription: parsed.data.metaDescription ?? null,
      ogTitle: parsed.data.ogTitle ?? null,
      ogDescription: parsed.data.ogDescription ?? null,
      ogImage: parsed.data.ogImage ?? null,
      keywords: parsed.data.keywords ?? null,
      createdById: req.user!.id,
    },
  });

  res.status(201).json({ page });
});

pagesRouter.put("/:id", async (req, res) => {
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Dados inválidos" });
    return;
  }

  const data: Record<string, unknown> = { ...parsed.data };
  if (parsed.data.slug) {
    data.slug = slugify(parsed.data.slug);
  }

  try {
    if (data.slug) {
      const clash = await prisma.page.findFirst({
        where: { slug: data.slug as string, NOT: { id: req.params.id } },
      });
      if (clash) {
        res.status(409).json({ error: "Slug já em uso" });
        return;
      }
    }

    const page = await prisma.page.update({
      where: { id: req.params.id },
      data,
    });
    res.json({ page });
  } catch {
    res.status(404).json({ error: "Página não encontrada" });
  }
});

pagesRouter.delete("/:id", async (req, res) => {
  try {
    await prisma.page.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch {
    res.status(404).json({ error: "Página não encontrada" });
  }
});

pagesRouter.post("/:id/duplicate", async (req, res) => {
  const source = await prisma.page.findUnique({ where: { id: req.params.id } });
  if (!source) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }

  let slug = `${source.slug}-copia`;
  const clash = await prisma.page.findUnique({ where: { slug } });
  if (clash) slug = `${slug}-${Date.now().toString(36)}`;

  const page = await prisma.page.create({
    data: {
      title: `${source.title} (cópia)`,
      slug,
      status: "draft",
      seoTitle: source.seoTitle,
      metaDescription: source.metaDescription,
      ogTitle: source.ogTitle,
      ogDescription: source.ogDescription,
      ogImage: source.ogImage,
      keywords: source.keywords,
      grapesjsJson: source.grapesjsJson,
      html: source.html,
      css: source.css,
      templateId: source.templateId,
      createdById: req.user!.id,
    },
  });

  res.status(201).json({ page });
});

pagesRouter.post("/:id/publish", async (req, res) => {
  const source = await prisma.page.findUnique({ where: { id: req.params.id } });
  if (!source) {
    res.status(404).json({ error: "Página não encontrada" });
    return;
  }

  const [page] = await prisma.$transaction([
    prisma.page.update({
      where: { id: source.id },
      data: { status: "published", publishedAt: new Date() },
    }),
    prisma.pageVersion.create({
      data: {
        pageId: source.id,
        grapesjsJson: source.grapesjsJson,
        html: source.html,
        css: source.css,
        createdById: req.user!.id,
      },
    }),
  ]);

  res.json({ page });
});

pagesRouter.post("/:id/unpublish", async (req, res) => {
  try {
    const page = await prisma.page.update({
      where: { id: req.params.id },
      data: { status: "draft" },
    });
    res.json({ page });
  } catch {
    res.status(404).json({ error: "Página não encontrada" });
  }
});
