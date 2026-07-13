import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import type { Editor } from "grapesjs";
import { GrapesEditor } from "./GrapesEditor";
import { pagesService } from "../services/cms";
import type { CmsPage } from "../types";
import { ApiError } from "../services/api";

export function PageEditorPage() {
  const { id } = useParams<{ id: string }>();
  const [page, setPage] = useState<CmsPage | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const editorRef = useRef<Editor | null>(null);

  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState("");
  const [keywords, setKeywords] = useState("");

  useEffect(() => {
    if (!id) return;
    void pagesService
      .get(id)
      .then(({ page: p }) => {
        setPage(p);
        setTitle(p.title);
        setSlug(p.slug);
        setSeoTitle(p.seoTitle || "");
        setMetaDescription(p.metaDescription || "");
        setOgTitle(p.ogTitle || "");
        setOgDescription(p.ogDescription || "");
        setOgImage(p.ogImage || "");
        setKeywords(p.keywords || "");
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Erro ao carregar página")
      );
  }, [id]);

  const onReady = useCallback((editor: Editor) => {
    editorRef.current = editor;
  }, []);

  async function save(e?: FormEvent) {
    e?.preventDefault();
    if (!id || !editorRef.current) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const editor = editorRef.current;
      const grapesjsJson = JSON.stringify(editor.getProjectData());
      const html = editor.getHtml();
      const css = editor.getCss() || "";

      const { page: updated } = await pagesService.update(id, {
        title,
        slug,
        seoTitle,
        metaDescription,
        ogTitle,
        ogDescription,
        ogImage,
        keywords,
        grapesjsJson,
        html,
        css,
      });
      setPage(updated);
      setMessage("Salvo com sucesso");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Falha ao salvar");
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish() {
    if (!id || !page) return;
    setError("");
    try {
      await save();
      const { page: updated } =
        page.status === "published"
          ? await pagesService.unpublish(id)
          : await pagesService.publish(id);
      setPage(updated);
      setMessage(updated.status === "published" ? "Página publicada" : "Página despublicada");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Falha na publicação");
    }
  }

  if (error && !page) {
    return (
      <div className="admin-page">
        <div className="admin-alert">{error}</div>
        <Link to="/cms">Voltar</Link>
      </div>
    );
  }

  if (!page) {
    return <div className="admin-loading">Carregando página…</div>;
  }

  return (
    <div className="editor-page">
      <header className="editor-toolbar">
        <div className="editor-toolbar__left">
          <Link to="/cms" className="admin-btn admin-btn--ghost admin-btn--sm">
            ← Páginas
          </Link>
          <strong>{page.title}</strong>
          <span className={`badge badge--${page.status}`}>{page.status}</span>
        </div>
        <div className="editor-toolbar__right">
          {page.status === "published" ? (
            <a
              href={`/p/${page.slug}`}
              target="_blank"
              rel="noreferrer"
              className="admin-btn admin-btn--sm"
            >
              Ver publicada
            </a>
          ) : null}
          <button type="button" className="admin-btn admin-btn--sm" onClick={() => void togglePublish()}>
            {page.status === "published" ? "Despublicar" : "Publicar"}
          </button>
          <button
            type="button"
            className="admin-btn admin-btn--primary admin-btn--sm"
            disabled={saving}
            onClick={() => void save()}
          >
            {saving ? "Salvando…" : "Salvar"}
          </button>
        </div>
      </header>

      {error ? <div className="admin-alert">{error}</div> : null}
      {message ? <div className="admin-success">{message}</div> : null}

      <details className="seo-panel">
        <summary>SEO e metadados</summary>
        <form className="admin-form admin-form--grid" onSubmit={(e) => void save(e)}>
          <label>
            Título
            <input value={title} onChange={(e) => setTitle(e.target.value)} required />
          </label>
          <label>
            Slug
            <input value={slug} onChange={(e) => setSlug(e.target.value)} required />
          </label>
          <label>
            SEO Title
            <input value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
          </label>
          <label>
            Keywords
            <input value={keywords} onChange={(e) => setKeywords(e.target.value)} />
          </label>
          <label className="span-2">
            Meta Description
            <textarea
              value={metaDescription}
              onChange={(e) => setMetaDescription(e.target.value)}
              rows={2}
            />
          </label>
          <label>
            OG Title
            <input value={ogTitle} onChange={(e) => setOgTitle(e.target.value)} />
          </label>
          <label>
            OG Image URL
            <input value={ogImage} onChange={(e) => setOgImage(e.target.value)} />
          </label>
          <label className="span-2">
            OG Description
            <textarea
              value={ogDescription}
              onChange={(e) => setOgDescription(e.target.value)}
              rows={2}
            />
          </label>
        </form>
      </details>

      <div className="editor-canvas">
        <GrapesEditor initialJson={page.grapesjsJson} onReady={onReady} />
      </div>
    </div>
  );
}
