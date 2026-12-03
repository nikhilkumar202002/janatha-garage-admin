# Janatha Garage Admin

Content admin panel for the [Janatha Garage](https://domaindude.in/janathagarrage/) website. It covers authentication, a dashboard, and two content areas:

- **Blog management**: create, edit, preview, publish/unpublish and delete posts, using a TipTap rich-text editor.
- **SEO management**: edit the meta title and description of each public page. Page names and URLs are read-only.

Built with React 19, Vite, Tailwind CSS v4, React Router (data router), TanStack React Query, React Hook Form, TipTap, Axios, Sonner (toasts) and Lucide icons. All data comes from the Laravel REST API; there is no mock or demo data.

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
| `VITE_API_BASE_URL` | Base URL of the Laravel REST API, no trailing slash, e.g. `http://127.0.0.1:8000/api/v1` |
| `VITE_PUBLIC_SITE_URL` | Public website URL. Used for the Google preview and "view live" links |

`.env.production` holds a placeholder API URL: **set the real one before deploying**. Put machine-specific overrides in `.env.local`, which git ignores.

The API must allow the admin's origin in its CORS configuration (`config/cors.php` in Laravel).

## Authentication and sessions

- `POST /auth/login` returns a Sanctum bearer token and its `expires_at`. Every request sends `Authorization: Bearer <token>`.
- **The token is persisted in `localStorage`** (`src/services/api/tokenStorage.js`) so reloads and new tabs stay signed in. On start-up `AuthContext` verifies it with `GET /auth/me`; no protected page renders until that check finishes. Expired tokens (per `expires_at`) are discarded locally. Signing out in one tab signs out the others.
- **Security trade-off (XSS):** any script that runs on the admin origin can read `localStorage` and use the token until it expires (`SANCTUM_EXPIRATION`, 24 h) or is revoked. Mitigations: server-side expiry, revocation on logout and password change, HTML sanitised before every render and on the server, no logging of tokens or passwords. In production, serve the panel with a strict `Content-Security-Policy` (`script-src 'self'`) and keep dependencies audited. The XSS-resistant alternative is Sanctum SPA cookie authentication (HttpOnly session cookie + CSRF), which needs the panel and API on the same parent domain and `withCredentials` in Axios.
- An unexpected `401` (or `419`) on any request clears the session and the query cache, shows one "session expired" toast and redirects to login; after signing in again the admin returns to the page they were on. Explicit logout and password changes always return to the dashboard after the next sign-in.
- Changing the password revokes every token on the server, so the panel signs out and shows the login page.

## Data fetching (React Query)

Query keys live in `src/queries/queryKeys.js`; hooks in `src/queries/hooks.js`.

| Key | Data |
| --- | --- |
| `['auth', 'me']` | Authenticated user |
| `['dashboard']` | Dashboard statistics and recent posts |
| `['blogs', 'list', params]` | One page of the blog list (`page, per_page, search, status`) |
| `['blogs', 'detail', id]` | One blog post |
| `['seo', 'list']` / `['seo', 'detail', id]` | SEO pages |

Blog create/update/status/delete write the saved post into its detail cache and invalidate every blog list and the dashboard. SEO updates patch the detail and list caches directly from the response (no refetch). Data is fresh for 30 s; 4xx errors are not retried; window-focus refetching is off.

## API contract

All calls go through the single Axios instance in `src/services/api/axios.js` (20 s timeout, 120 s for uploads) and the service modules in `src/services/*Service.js`. Pages never call Axios directly. Responses may be wrapped in Laravel's `{ data: ... }` resource envelope or returned bare.

| Method | Endpoint | Request | Response |
| --- | --- | --- | --- |
| POST | `/auth/login` | `{ email, password }` | `{ data: { user, token, token_type, expires_at } }` |
| GET | `/auth/me` | | `user` |
| POST | `/auth/logout` | | |
| PUT | `/auth/profile` | `{ name, email }` | `user` |
| PUT | `/auth/change-password` | `{ current_password, password, password_confirmation }` | `{ message }`; all tokens revoked |
| GET | `/admin/dashboard` | | `{ total_blogs, published_blogs, draft_blogs, total_seo_pages, recent_blogs }` (five newest posts) |
| GET | `/admin/blogs` | query `page, per_page, search, status` | paginated: `{ data: Blog[], meta: { current_page, last_page, per_page, total, from, to } }` |
| POST | `/admin/blogs` | multipart (see below) | `Blog` |
| GET | `/admin/blogs/{id}` | | `Blog` |
| PUT | `/admin/blogs/{id}` | JSON when the image is unchanged or removed; multipart **POST with `_method=PUT`** when a new image is uploaded | `Blog` |
| DELETE | `/admin/blogs/{id}` | | |
| PATCH | `/admin/blogs/{id}/status` | `{ status: 'draft' \| 'published' }` | `Blog` |
| POST | `/admin/uploads` | multipart field `image`, JPG/PNG/WebP ≤ 5 MB (editor inline images) | `{ data: { url, path } }` |
| GET | `/admin/seo` | | `SeoPage[]` (all pages, not paginated) |
| GET | `/admin/seo/{id}` | | `SeoPage` |
| PUT | `/admin/seo/{id}` | `{ meta_title, meta_description }` only | `SeoPage` |

**Blog create/update form fields:** `title, slug, short_description, content (HTML), image_alt, meta_title, meta_description, status`, plus `featured_image` (file, only when a new image is picked) and `remove_featured_image=1` (when the existing image was removed).

**Blog fields returned:** `id, title, slug, short_description, content, featured_image (absolute URL), image_alt, meta_title, meta_description, status, published_at, created_at, updated_at`. The list endpoint omits `content`. `blogService` maps `short_description`/`image_alt` to the form fields `excerpt`/`featured_image_alt`, including 422 error keys.

**SEO page fields returned:** `id, page_name, page_url, page_type ('page' | 'service', derived from the URL if omitted), meta_title, meta_description, updated_at`.

### Error handling

| Status | Behaviour |
| --- | --- |
| `422` | `{ message, errors: { field: [msg] } }` errors are shown on the matching form fields. Publishing from the blog list shows them in a toast. |
| `401` / `419` | Session cleared, toast, redirect to login (not on the login form itself, where it means wrong credentials) |
| `403` | "You do not have permission" message, or the API's own message |
| `404` | "Not found" state on edit/preview pages, without a retry button |
| `429` | "Too many requests", including the `Retry-After` wait when sent |
| `5xx` | Generic server-error message. Server error bodies are never displayed |
| Timeout / network | Connection message with a retry action |

The backend must also: sanitise blog HTML, enforce the publish requirements (excerpt, content and featured image) and refuse changes to `page_name` and `page_url`. The client sanitises HTML before rendering previews and checks the publish requirements, but cannot enforce either.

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
  hooks/               useAuth, useSubmitLock, useDebounce, useUnsavedChangesWarning, useClickOutside
  layouts/AdminLayout.jsx
  pages/               auth, dashboard, blogs, seo, profile, errors
  queries/             React Query client, query keys, query and mutation hooks
  routes/              router (lazy routes and breadcrumbs), ProtectedRoute, GuestRoute, paths
  services/
    api/               Axios instance, persistent token store, response normalisers
    authService.js, blogService.js, dashboardService.js, seoService.js, uploadService.js
  utils/               formatting, slugify, sanitiser, error parsing, constants
```
