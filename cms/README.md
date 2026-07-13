# IDAP CMS (GrapesJS)

Módulo isolado de CMS visual para o site institucional IDAP. O site estático atual (`index.html`, `biblioteca.html`, `css/`, `js/`, `assets/`) **não é alterado**.

## Arquitetura

```
Visitante  →  /                 → site estático (Express)
Visitante  →  /p/:slug          → páginas CMS publicadas
Admin      →  /admin/*          → SPA React (Vite)
Admin SPA  →  /api/*            → API Express + SQLite
```

| Camada | Stack |
|--------|--------|
| Admin | Vite + React 19 + TypeScript + React Router |
| Editor | GrapesJS (lazy-loaded) + plugins oficiais |
| API | Express + Prisma + SQLite |
| Auth | JWT + bcrypt, usuários admin no banco |

## Setup

```bash
cp .env.example .env
# também existe cms/server/.env (Prisma lê da pasta server)
npm install
npm run db:migrate
npm run db:seed
```

## Desenvolvimento

```bash
# Terminal 1 — API + site estático + /p/:slug
npm run dev

# Terminal 2 — Admin Vite (proxy /api)
npm run dev:admin
```

- Site: http://localhost:3000/
- Admin (Vite): http://localhost:5173/admin/
- Admin via API (redirect em dev / SPA em prod): http://localhost:3000/admin/

## Produção

```bash
npm run build
npm start
```

## Login padrão (seed)

| Campo | Valor |
|-------|--------|
| E-mail | `admin@idap.local` |
| Senha | `admin123456` |

Defina `CMS_ADMIN_*` no `.env` **antes** do seed para personalizar o primeiro admin.

## Como usar o CMS

1. Acesse `/admin/login` e autentique-se.
2. **Páginas** → **Nova página**: título, slug, template (Home, Landing, Institucional, Sobre, Contato) e SEO.
3. No editor GrapesJS: blocos IDAP (Hero, Texto, Botão, Cards, Grid, Galeria, FAQ, Depoimentos, Equipe, Formulário, Contato, Rodapé), devices Desktop/Tablet/Mobile, assets, preview, undo/redo.
4. **Salvar** persiste `grapesjs_json` + `html` + `css`.
5. **Publicar** → página em `/p/seu-slug` (somente `published`).
6. **Despublicar** → 404 público.
7. **Duplicar / Excluir** na lista de páginas.
8. **Usuários**: CRUD de admins (hash bcrypt).
9. **Assets**: upload de imagens/vídeos e pastas.

## Dependências principais

**Server:** `express`, `@prisma/client`, `bcryptjs`, `jsonwebtoken`, `multer`, `zod`, `cors`, `cookie-parser`, `dotenv`

**Admin:** `react`, `react-dom`, `react-router-dom`, `grapesjs`, `grapesjs-blocks-basic`, `grapesjs-plugin-forms`, `grapesjs-preset-webpage`, `vite`

## Isolamento / não alterado

- `index.html`, `biblioteca.html`
- `css/*`, `js/main.js`, `assets/*`
- Nenhuma API ou DB legado (não existiam)
- Novas estruturas apenas em `cms/` + SQLite em `cms/data/`

## Docker

```bash
docker compose up -d --build
```

- Site: http://localhost:3000/
- Admin: http://localhost:3000/admin/
- CMS: http://localhost:3000/admin/cms

Credenciais iniciais: variáveis `CMS_ADMIN_*` no `docker-compose.yml` ou `.env` (só aplicadas se ainda não houver usuários).

```bash
docker compose logs -f
docker compose down
```

Volumes: `idap_cms_data` (SQLite) e `idap_cms_uploads` (mídia).
