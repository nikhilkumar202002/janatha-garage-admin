/**
 * Every React Query key in the app. Keys are hierarchical so one
 * invalidateQueries call can target a whole group (e.g. every blog list).
 */
export const queryKeys = {
  auth: {
    me: ['auth', 'me'],
  },
  dashboard: ['dashboard'],
  blogs: {
    all: ['blogs'],
    lists: ['blogs', 'list'],
    list: (params) => ['blogs', 'list', params],
    detail: (id) => ['blogs', 'detail', String(id)],
  },
  seo: {
    all: ['seo'],
    list: ['seo', 'list'],
    detail: (id) => ['seo', 'detail', String(id)],
  },
}
