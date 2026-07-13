import { useCallback, useEffect, useState, type FormEvent } from "react";
import { usersService } from "../services/cms";
import type { CmsUser } from "../types";
import { ApiError } from "../services/api";
import { useAuth } from "../../../auth/AuthContext";

export function UsersPage() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<CmsUser[]>([]);
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const load = useCallback(async () => {
    const { users: list } = await usersService.list();
    setUsers(list);
  }, []);

  useEffect(() => {
    void load().catch((err) =>
      setError(err instanceof ApiError ? err.message : "Erro ao carregar usuários")
    );
  }, [load]);

  async function onCreate(e: FormEvent) {
    e.preventDefault();
    setError("");
    try {
      await usersService.create({ name, email, password });
      setName("");
      setEmail("");
      setPassword("");
      await load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Falha ao criar usuário");
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-page__header">
        <div>
          <h1>Usuários admin</h1>
          <p>CRUD de administradores do CMS</p>
        </div>
      </header>

      {error ? <div className="admin-alert">{error}</div> : null}

      <form className="admin-form admin-form--inline" onSubmit={onCreate}>
        <input
          placeholder="Nome"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
        />
        <input
          type="email"
          placeholder="E-mail"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Senha (mín. 8)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          minLength={8}
          required
        />
        <button type="submit" className="admin-btn admin-btn--primary">
          Adicionar
        </button>
      </form>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>E-mail</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td>{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <span className={`badge badge--${u.active ? "published" : "draft"}`}>
                    {u.active ? "ativo" : "inativo"}
                  </span>
                </td>
                <td className="admin-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm"
                    onClick={() =>
                      void usersService
                        .update(u.id, { active: !u.active })
                        .then(load)
                        .catch((err) =>
                          setError(err instanceof ApiError ? err.message : "Erro")
                        )
                    }
                  >
                    {u.active ? "Desativar" : "Ativar"}
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--sm admin-btn--danger"
                    disabled={u.id === me?.id}
                    onClick={() => {
                      if (confirm(`Excluir ${u.email}?`)) {
                        void usersService
                          .remove(u.id)
                          .then(load)
                          .catch((err) =>
                            setError(err instanceof ApiError ? err.message : "Erro")
                          );
                      }
                    }}
                  >
                    Excluir
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
