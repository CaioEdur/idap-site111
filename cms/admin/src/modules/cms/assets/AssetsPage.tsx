import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { assetsService } from "../services/cms";
import type { CmsAsset } from "../types";
import { ApiError } from "../services/api";

export function AssetsPage() {
  const [assets, setAssets] = useState<CmsAsset[]>([]);
  const [folders, setFolders] = useState<string[]>(["/"]);
  const [folder, setFolder] = useState("/");
  const [error, setError] = useState("");
  const [newFolder, setNewFolder] = useState("");

  const load = useCallback(async () => {
    try {
      const [{ assets: list }, { folders: f }] = await Promise.all([
        assetsService.list(folder === "all" ? undefined : folder),
        assetsService.folders(),
      ]);
      setAssets(list);
      setFolders(["/", ...f.filter((x) => x !== "/")]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Erro ao carregar assets");
    }
  }, [folder]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      await assetsService.upload(file, folder === "all" ? "/" : folder);
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload falhou");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1>Assets</h1>
          <p>Imagens e vídeos do CMS</p>
        </div>
        <label className="admin-btn admin-btn--primary">
          Upload
          <input type="file" accept="image/*,video/*" hidden onChange={onUpload} />
        </label>
      </header>

      {error ? <div className="admin-alert">{error}</div> : null}

      <div className="admin-toolbar">
        <label>
          Pasta
          <select value={folder} onChange={(e) => setFolder(e.target.value)}>
            <option value="all">Todas</option>
            {folders.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </label>
        <div className="admin-inline">
          <input
            placeholder="/nova-pasta"
            value={newFolder}
            onChange={(e) => setNewFolder(e.target.value)}
          />
          <button
            type="button"
            className="admin-btn admin-btn--sm"
            onClick={() => {
              if (!newFolder.trim()) return;
              const f = newFolder.startsWith("/") ? newFolder : `/${newFolder}`;
              setFolders((prev) => (prev.includes(f) ? prev : [...prev, f]));
              setFolder(f);
              setNewFolder("");
            }}
          >
            Usar pasta
          </button>
        </div>
      </div>

      <div className="asset-grid">
        {assets.map((a) => (
          <figure key={a.id} className="asset-card">
            {a.mimeType.startsWith("image/") ? (
              <img src={a.path} alt={a.originalName} />
            ) : (
              <video src={a.path} muted />
            )}
            <figcaption>
              <strong>{a.originalName}</strong>
              <span>{a.folder}</span>
              <button
                type="button"
                className="admin-btn admin-btn--sm admin-btn--danger"
                onClick={() => {
                  if (confirm("Excluir arquivo?")) {
                    void assetsService.remove(a.id).then(load);
                  }
                }}
              >
                Excluir
              </button>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
