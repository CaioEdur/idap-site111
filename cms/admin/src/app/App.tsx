import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";
import { AdminLayout } from "./AdminLayout";
import { LoginPage } from "../auth/LoginPage";
import { PagesListPage } from "../modules/cms/pages/PagesListPage";
import { CreatePagePage } from "../modules/cms/pages/CreatePagePage";
import { TemplatesPage } from "../modules/cms/templates/TemplatesPage";
import { AssetsPage } from "../modules/cms/assets/AssetsPage";
import { UsersPage } from "../modules/cms/users/UsersPage";

const PageEditorPage = lazy(() =>
  import("../modules/cms/editor/PageEditorPage").then((m) => ({
    default: m.PageEditorPage,
  }))
);

function Protected({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="admin-loading">Carregando…</div>;
  if (!user) return <Navigate to="/login" replace />;
  return children;
}

export function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <Protected>
            <AdminLayout>
              <Suspense fallback={<div className="admin-loading">Carregando editor…</div>}>
                <Routes>
                  <Route path="/" element={<Navigate to="/cms" replace />} />
                  <Route path="/cms" element={<PagesListPage />} />
                  <Route path="/cms/pages/new" element={<CreatePagePage />} />
                  <Route path="/cms/pages/:id/edit" element={<PageEditorPage />} />
                  <Route path="/cms/templates" element={<TemplatesPage />} />
                  <Route path="/cms/assets" element={<AssetsPage />} />
                  <Route path="/cms/users" element={<UsersPage />} />
                  <Route path="*" element={<Navigate to="/cms" replace />} />
                </Routes>
              </Suspense>
            </AdminLayout>
          </Protected>
        }
      />
    </Routes>
  );
}
