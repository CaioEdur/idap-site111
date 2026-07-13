import { Router } from "express";
import { prisma } from "../db/client.js";

export const publicPagesRouter = Router();

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

publicPagesRouter.get("/:slug", async (req, res) => {
  const page = await prisma.page.findFirst({
    where: { slug: req.params.slug, status: "published" },
  });

  if (!page) {
    res.status(404).type("html").send(`<!DOCTYPE html>
<html lang="pt-BR"><head><meta charset="utf-8"/><title>Página não encontrada</title></head>
<body style="font-family:system-ui;padding:3rem;text-align:center">
  <h1>404</h1><p>Página não encontrada ou não publicada.</p>
  <p><a href="/">Voltar ao início</a></p>
</body></html>`);
    return;
  }

  const title = escapeHtml(page.seoTitle || page.title);
  const description = escapeHtml(page.metaDescription || "");
  const ogTitle = escapeHtml(page.ogTitle || page.seoTitle || page.title);
  const ogDescription = escapeHtml(page.ogDescription || page.metaDescription || "");
  const ogImage = escapeHtml(page.ogImage || "");
  const keywords = escapeHtml(page.keywords || "");

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width, initial-scale=1"/>
  <title>${title}</title>
  ${description ? `<meta name="description" content="${description}"/>` : ""}
  ${keywords ? `<meta name="keywords" content="${keywords}"/>` : ""}
  <meta property="og:title" content="${ogTitle}"/>
  ${ogDescription ? `<meta property="og:description" content="${ogDescription}"/>` : ""}
  ${ogImage ? `<meta property="og:image" content="${ogImage}"/>` : ""}
  <meta property="og:type" content="website"/>
  <link rel="preconnect" href="https://fonts.googleapis.com"/>
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin/>
  <link href="https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"/>
  <link rel="stylesheet" href="/css/tokens.css"/>
  <link rel="stylesheet" href="/css/base.css"/>
  <link rel="stylesheet" href="/css/components.css"/>
  <style>${page.css || ""}</style>
</head>
<body>
${page.html || ""}
</body>
</html>`;

  res.type("html").send(html);
});
