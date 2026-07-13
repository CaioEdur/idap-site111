import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { pagesService, templatesService } from "../services/cms";
import type { CmsTemplate } from "../types";
import { ApiError } from "../services/api";

export function CreatePagePage() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState<CmsTemplate[]>([]);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [templateId, setTemplateId] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [keywords, setKeywords] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void templatesService.list().then((r) => setTemplates(r.templates));
  }, []);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const { page } = await pagesService.create({
        title,
        slug: slug || undefined,
        templateId: templateId || null,
        seoTitle: seoTitle || title,
        metaDescription: metaDescription || undefined,
        keywords: keywords || undefined,
      });
      navigate(`/cms/pages/${page.id}/edit`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Falha ao criar página");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1>Nova página</h1>
          <p>Defina título, SEO e template inicial</p>
        </div>
      </header>

      {error ? <div className="admin-alert">{error}</div> : null}

      <form className="admin-form" onSubmit={onSubmit}>
        <label>
          Título
          <input value={title} onChange={(e) => setTitle(e.target.value)} required />
        </label>
        <label>
          Slug (opcional)
          <input
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            placeholder="gerado automaticamente"
          />
        </label>
        <label>
          Template
          <select value={templateId} onChange={(e) => setTemplateId(e.target.value)}>
            <option value="">Em branco</option>
            {templates.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          SEO Title
          <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
        </label>
        <label>
          Meta Description
          <textarea
            value={metaDescription}
            onChange={(e) => setMetaDescription(e.target.value)}
            rows={3}
          />
        </label>
        <label>
          Keywords
          <input value={keywords} onChange={(e) => setKeywords(e.target.value)} />
        </label>
        <button type="submit" className="admin-btn admin-btn--primary" disabled={submitting}>
          {submitting ? "Criando…" : "Criar e editar"}
        </button>
      </form>
    </div>
  );
}
