export type AuthUser = {
  id: string;
  email: string;
  name: string;
  role: string;
  active?: boolean;
};

export type PageStatus = "draft" | "published";

export type CmsPage = {
  id: string;
  title: string;
  slug: string;
  status: PageStatus;
  seoTitle?: string | null;
  metaDescription?: string | null;
  ogTitle?: string | null;
  ogDescription?: string | null;
  ogImage?: string | null;
  keywords?: string | null;
  grapesjsJson: string;
  html: string;
  css: string;
  templateId?: string | null;
  createdAt: string;
  updatedAt: string;
  publishedAt?: string | null;
  template?: { id: string; name: string; slug: string } | null;
};

export type CmsTemplate = {
  id: string;
  name: string;
  slug: string;
  description: string;
  grapesjsJson?: string;
  html?: string;
  css?: string;
  thumbnail?: string | null;
  createdAt: string;
  updatedAt?: string;
};

export type CmsAsset = {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  folder: string;
  path: string;
  createdAt: string;
};

export type CmsUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  active: boolean;
  createdAt: string;
  updatedAt?: string;
};
