import { createBrowserRouter } from 'react-router-dom'
import FullPageLoader from '@/components/layout/FullPageLoader'
import AdminLayout from '@/layouts/AdminLayout'
import LoginPage from '@/pages/auth/LoginPage'
import DashboardPage from '@/pages/dashboard/DashboardPage'
import RouteErrorPage from '@/pages/errors/RouteErrorPage'
import GuestRoute from './GuestRoute'
import ProtectedRoute from './ProtectedRoute'
import { PATHS } from './paths'

/** Code-split a page module into a lazy route. */
const page = (load) => () => load().then((module) => ({ Component: module.default }))

/**
 * `handle.crumb` feeds the header breadcrumbs. A data router is used so
 * useBlocker (unsaved-changes warnings) is available.
 */
export const router = createBrowserRouter(
  [
    {
      errorElement: <RouteErrorPage />,
      hydrateFallbackElement: <FullPageLoader />,
      children: [
        {
          element: <GuestRoute />,
          children: [{ path: PATHS.login, element: <LoginPage /> }],
        },
        {
          element: <ProtectedRoute />,
          children: [
            {
              element: <AdminLayout />,
              handle: { crumb: { label: 'Dashboard', to: PATHS.dashboard } },
              children: [
                { index: true, element: <DashboardPage /> },
                {
                  path: 'blogs',
                  handle: { crumb: { label: 'Blogs', to: PATHS.blogs } },
                  children: [
                    { index: true, lazy: page(() => import('@/pages/blogs/BlogListPage')) },
                    { path: 'new', lazy: page(() => import('@/pages/blogs/BlogCreatePage')), handle: { crumb: { label: 'New post' } } },
                    { path: ':id/edit', lazy: page(() => import('@/pages/blogs/BlogEditPage')), handle: { crumb: { label: 'Edit post' } } },
                    { path: ':id/preview', lazy: page(() => import('@/pages/blogs/BlogPreviewPage')), handle: { crumb: { label: 'Preview' } } },
                  ],
                },
                {
                  path: 'seo',
                  handle: { crumb: { label: 'SEO', to: PATHS.seo } },
                  children: [
                    { index: true, lazy: page(() => import('@/pages/seo/SeoListPage')) },
                    { path: ':id/edit', lazy: page(() => import('@/pages/seo/SeoEditPage')), handle: { crumb: { label: 'Edit metadata' } } },
                  ],
                },
                { path: 'profile', lazy: page(() => import('@/pages/profile/ProfilePage')), handle: { crumb: { label: 'Profile' } } },
                { path: '*', lazy: page(() => import('@/pages/errors/NotFoundPage')), handle: { crumb: { label: 'Not found' } } },
              ],
            },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)
