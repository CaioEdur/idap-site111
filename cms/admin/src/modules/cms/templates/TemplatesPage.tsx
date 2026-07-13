import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { templatesService } from "../services/cms";
import type { CmsTemplate } from "../types";

export function TemplatesPage() {
  const [templates, setTemplates] = useState<CmsTemplate[]>([]);

  useEffect(() => {
    void templatesService.list().then((r) => setTemplates(r.templates));
  }, []);

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1>Templates</h1>
          <p>Pontos de partida para novas páginas</p>
        </div>
        <Link to="/cms/pages/new" className="admin-btn admin-btn--primary">
          Usar em nova página
        </Link>
      </header>

      <div className="admin-cards">
        {templates.map((t) => (
          <article key={t.id} className="admin-card">
            <h2>{t.name}</h2>
            <p>{t.description || "Sem descrição"}</p>
            <code>{t.slug}</code>
          </article>
        ))}
      </div>
    </div>
  );
}
