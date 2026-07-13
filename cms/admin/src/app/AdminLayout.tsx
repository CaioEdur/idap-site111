import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import type { ReactNode } from "react";

export function AdminLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <span className="admin-brand__mark">IDAP</span>
          <span className="admin-brand__sub">CMS</span>
        </div>
        <nav className="admin-nav">
          <NavLink to="/cms" end>
            Páginas
          </NavLink>
          <NavLink to="/cms/pages/new">Nova página</NavLink>
          <NavLink to="/cms/templates">Templates</NavLink>
          <NavLink to="/cms/assets">Assets</NavLink>
          <NavLink to="/cms/users">Usuários</NavLink>
        </nav>
        <div className="admin-sidebar__footer">
          <div className="admin-user">{user?.name}</div>
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
          >
            Sair
          </button>
        </div>
      </aside>
      <main className="admin-main">{children}</main>
    </div>
  );
}
