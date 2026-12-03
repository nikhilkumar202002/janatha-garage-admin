# Janatha Garage Admin

Content admin panel for the [Janatha Garage](https://domaindude.in/janathagarrage/) website. It covers two areas only:

- **Blog management**: create, edit, preview, publish/unpublish and delete posts, using a TipTap rich-text editor.
- **SEO management**: edit the meta title and description of each public page. Page names and URLs are read-only.

Built with React 19, Vite, Tailwind CSS v4, React Router (data router), React Hook Form, TipTap, Axios, Sonner and Lucide icons.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm lint
pnpm build
```

### Environment

| Variable | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | Base URL of the Laravel REST API, e.g. `https://api.example.com/api` |
| `VITE_PUBLIC_SITE_URL` | Public website URL. Used for the Google preview and "view live" links |
| `VITE_USE_MOCK_API` | `true` uses the in-browser mock service. **Development only** |

`.env.development` turns the mock on. `.env.production` holds placeholder values: set the real API URL before deploying. Put machine-specific overrides in `.env.local`, which git ignores.

## Mock mode (development)

With `VITE_USE_MOCK_API=true`, every service call goes to `src/services/mock/`. Data is seeded from the real site routes and blog topics, and is saved to `localStorage`, so all create, edit, publish and delete actions work and survive a reload.

- **Sign-in:** there are no stored credentials. In mock mode, any valid email with a password of 8+ characters signs in, and the login page shows a banner saying so.
- **Production:** the mock is never used. `import.meta.env.DEV` is `false` in production builds, so the mock modules are tree-shaken out of the bundle.
- **Reset the data:** run `localStorage.removeItem('jg_admin_mock_db')` in the browser console, or bump `DB_VERSION` in `mockDb.js`.

## Connecting the Laravel API

Pages only import the service facades in `src/services/*Service.js`. Each facade picks the mock or the API version. To switch to the API, set `VITE_USE_MOCK_API=false` and implement these endpoints. The UI needs no changes.

| Method | Endpoint | Notes |
| --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` | → `user` or `{ data: user }` |
| POST | `/auth/logout` | |
| GET | `/dashboard` | → `{ stats: { total_blogs, published_blogs, draft_blogs, total_seo_pages }, recent_blogs }` |
| GET | `/blogs?page&per_page&search&status` | Laravel paginator: `{ data, meta: { current_page, last_page, per_page, total, from, to } }` |
| GET | `/blogs/{id}` | `{ data: Blog }` |
| POST | `/blogs` | multipart (`featured_image` file) |
| POST | `/blogs/{id}` | multipart with `_method=PUT`; `remove_featured_image=1` clears the image |
| PATCH | `/blogs/{id}/status` | `{ status: 'draft' \| 'published' }` |
| DELETE | `/blogs/{id}` | |
| POST | `/blogs/images` | multipart `image` → `{ url }` (inline editor images) |
| GET | `/seo-pages` | `{ data: SeoPage[] }` |
| GET | `/seo-pages/{id}` | `{ data: SeoPage }` |
| PUT | `/seo-pages/{id}` | `{ meta_title, meta_description }` only |

**Blog fields:** `id, title, slug, excerpt, content (HTML), featured_image (URL), featured_image_alt, meta_title, meta_description, status, published_at, created_at, updated_at`

**SEO page fields:** `id, page_name, page_url, page_type ('page' | 'service'), meta_title, meta_description, updated_at`

How the API should behave:

- **Auth header:** requests send `Authorization: Bearer <token>`.
- **Expired sessions:** a `401` response clears the session and returns the user to the login page.
- **Validation errors:** return them as Laravel `422` responses (`{ message, errors: { field: [msg] } }`). The forms show them on the matching fields.
- **Server-side checks:** the backend must sanitise blog HTML and refuse changes to `page_name` and `page_url`. The client checks these too, but cannot enforce them.

## Project structure

```
src/
  assets/brand/        logo and mark
  components/
    ui/                Button, Input, Textarea, Select, FormField, Card, DataTable, Pagination,
                       ImageUpload, Modal, ConfirmDialog, StatusBadge, Skeleton, EmptyState,
                       ErrorState, CharacterCounter, UnsavedChangesDialog
    layout/            Sidebar, Header, Breadcrumbs, ProfileDropdown
    blog/              BlogForm, RichTextEditor, EditorToolbar, editor dialogs
    seo/               SearchPreview (Google result preview)
  config/env.js        environment access
  context/             AuthContext
  hooks/               useAuth, useAsync, useDebounce, useUnsavedChangesWarning, useClickOutside
  layouts/AdminLayout.jsx
  pages/               auth, dashboard, blogs, seo, profile, errors
  routes/              router (lazy routes and breadcrumbs), ProtectedRoute, GuestRoute, paths
  services/
    api/               axios instance and Laravel implementations
    mock/              development mock database and services
    *Service.js        facades that pages import
  utils/               formatting, slugify, sanitiser, error parsing, constants
```
