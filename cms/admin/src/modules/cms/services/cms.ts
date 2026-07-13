import { api } from "./api";
import type { AuthUser, CmsAsset, CmsPage, CmsTemplate, CmsUser } from "../types";

export const authService = {
  login: (email: string, password: string) =>
    api<{ token: string; user: AuthUser }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  logout: () => api<{ ok: boolean }>("/api/auth/logout", { method: "POST" }),
  me: () => api<{ user: AuthUser }>("/api/auth/me"),
};

export const pagesService = {
  list: () => api<{ pages: CmsPage[] }>("/api/cms/pages"),
  get: (id: string) => api<{ page: CmsPage }>(`/api/cms/pages/${id}`),
  create: (body: {
    title: string;
    slug?: string;
    templateId?: string | null;
    seoTitle?: string;
    metaDescription?: string;
    keywords?: string;
  }) =>
    api<{ page: CmsPage }>("/api/cms/pages", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (id: string, body: Partial<CmsPage>) =>
    api<{ page: CmsPage }>(`/api/cms/pages/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    api<{ ok: boolean }>(`/api/cms/pages/${id}`, { method: "DELETE" }),
  duplicate: (id: string) =>
    api<{ page: CmsPage }>(`/api/cms/pages/${id}/duplicate`, { method: "POST" }),
  publish: (id: string) =>
    api<{ page: CmsPage }>(`/api/cms/pages/${id}/publish`, { method: "POST" }),
  unpublish: (id: string) =>
    api<{ page: CmsPage }>(`/api/cms/pages/${id}/unpublish`, { method: "POST" }),
};

export const templatesService = {
  list: () => api<{ templates: CmsTemplate[] }>("/api/cms/templates"),
  get: (id: string) => api<{ template: CmsTemplate }>(`/api/cms/templates/${id}`),
};

export const assetsService = {
  list: (folder?: string) =>
    api<{ assets: CmsAsset[] }>(
      folder
        ? `/api/cms/assets?folder=${encodeURIComponent(folder)}`
        : "/api/cms/assets"
    ),
  folders: () => api<{ folders: string[] }>("/api/cms/assets/folders"),
  upload: (file: File, folder = "/") => {
    const form = new FormData();
    form.append("file", file);
    form.append("folder", folder);
    return api<{ asset: CmsAsset }>("/api/cms/assets/upload", {
      method: "POST",
      body: form,
    });
  },
  move: (id: string, folder: string) =>
    api<{ asset: CmsAsset }>(`/api/cms/assets/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ folder }),
    }),
  remove: (id: string) =>
    api<{ ok: boolean }>(`/api/cms/assets/${id}`, { method: "DELETE" }),
};

export const usersService = {
  list: () => api<{ users: CmsUser[] }>("/api/users"),
  create: (body: { name: string; email: string; password: string }) =>
    api<{ user: CmsUser }>("/api/users", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  update: (
    id: string,
    body: Partial<{ name: string; email: string; password: string; active: boolean }>
  ) =>
    api<{ user: CmsUser }>(`/api/users/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
  remove: (id: string) =>
    api<{ ok: boolean }>(`/api/users/${id}`, { method: "DELETE" }),
};
