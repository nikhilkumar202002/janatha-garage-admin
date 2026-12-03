export const PATHS = {
  login: '/login',
  dashboard: '/',
  blogs: '/blogs',
  blogCreate: '/blogs/new',
  blogEdit: (id = ':id') => `/blogs/${id}/edit`,
  blogPreview: (id = ':id') => `/blogs/${id}/preview`,
  seo: '/seo',
  seoEdit: (id = ':id') => `/seo/${id}/edit`,
  profile: '/profile',
}
