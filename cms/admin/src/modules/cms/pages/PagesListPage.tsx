import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { pagesService } from "../services/cms";
import type { CmsPage } from "../types";
import { ApiError } from "../services/api";

export function PagesListPage() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const { pages: list } = await pagesService.list();
      setPages(list);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao carregar páginas");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function run(id: string, fn: () => Promise<unknown>) {
    setBusyId(id);
    setError("");
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Operação falhou");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1>Páginas</h1>
          <p>Gerencie rascunhos e publicações do CMS</p>
        </div>
        <Link to="/cms/pages/new" className="admin-btn admin-btn--primary">
          Nova página
        </Link>
      </header>

      {error ? <div className="admin-alert">{error}</div> : null}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Título</th>
              <th>Slug</th>
              <th>Status</th>
              <th>Atualizado</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {pages.length === 0 ? (
              <tr>
                <td colSpan={5}>Nenhuma página ainda. Crie a primeira.</td>
              </tr>
            ) : (
              pages.map((p) => (
                <tr key={p.id}>
                  <td>
                    <Link to={`/cms/pages/${p.id}/edit`}>{p.title}</Link>
                  </td>
                  <td>
                    <code>/p/{p.slug}</code>
                  </td>
                  <td>
                    <span className={`badge badge--${p.status}`}>{p.status}</span>
                  </td>
                  <td>{new Date(p.updatedAt).toLocaleString("pt-BR")}</td>
                  <td className="admin-actions">
                    <Link to={`/cms/pages/${p.id}/edit`} className="admin-btn admin-btn--sm">
                      Editar
                    </Link>
                    {p.status === "published" ? (
                      <a
                        href={`/p/${p.slug}`}
                        target="_blank"
                        rel="noreferrer"
                        className="admin-btn admin-btn--sm"
                      >
                        Ver
                      </a>
                    ) : null}
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm"
                      disabled={busyId === p.id}
                      onClick={() =>
                        run(p.id, () =>
                          p.status === "published"
                            ? pagesService.unpublish(p.id)
                            : pagesService.publish(p.id)
                        )
                      }
                    >
                      {p.status === "published" ? "Despublicar" : "Publicar"}
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm"
                      disabled={busyId === p.id}
                      onClick={() => run(p.id, () => pagesService.duplicate(p.id))}
                    >
                      Duplicar
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--sm admin-btn--danger"
                      disabled={busyId === p.id}
                      onClick={() => {
                        if (confirm(`Excluir "${p.title}"?`)) {
                          void run(p.id, () => pagesService.remove(p.id));
                        }
                      }}
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
