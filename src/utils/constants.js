export const BLOG_STATUS = {
  DRAFT: 'draft',
  PUBLISHED: 'published',
}

export const BLOG_STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: BLOG_STATUS.PUBLISHED, label: 'Published' },
  { value: BLOG_STATUS.DRAFT, label: 'Draft' },
]

/** Recommended lengths used by Google search snippets. */
export const SEO_LIMITS = {
  title: { min: 30, max: 60, hardMax: 70 },
  description: { min: 120, max: 160, hardMax: 320 },
}

export const PAGE_SIZE = 10

export const IMAGE_UPLOAD = {
  accept: ['image/jpeg', 'image/png', 'image/webp'],
  maxSizeMb: 5,
}
