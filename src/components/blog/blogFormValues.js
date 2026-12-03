import { BLOG_STATUS } from '@/utils/constants'

const EMPTY = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  featured_image: { file: null, url: null },
  featured_image_alt: '',
  meta_title: '',
  meta_description: '',
  status: BLOG_STATUS.DRAFT,
}

export function blogToFormValues(blog) {
  if (!blog) return EMPTY
  return {
    title: blog.title ?? '',
    slug: blog.slug ?? '',
    excerpt: blog.excerpt ?? '',
    content: blog.content ?? '',
    featured_image: { file: null, url: blog.featured_image ?? null },
    featured_image_alt: blog.featured_image_alt ?? '',
    meta_title: blog.meta_title ?? '',
    meta_description: blog.meta_description ?? '',
    status: blog.status ?? BLOG_STATUS.DRAFT,
  }
}

/** Convert form values into the payload shape the blog service expects. */
export function toPayload(values, status, initialImageUrl) {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    excerpt: values.excerpt.trim(),
    content: values.content,
    featured_image_alt: values.featured_image_alt.trim(),
    meta_title: values.meta_title.trim(),
    meta_description: values.meta_description.trim(),
    status,
    featured_image_file: values.featured_image.file ?? null,
    remove_featured_image: !values.featured_image.file && !values.featured_image.url && Boolean(initialImageUrl),
  }
}

const hasText = (html) => Boolean(new DOMParser().parseFromString(html || '', 'text/html').body.textContent.trim())

/** Extra checks applied only when publishing. Returns { field: message }. */
export function publishErrors(values) {
  const errors = {}
  if (!values.excerpt.trim()) errors.excerpt = 'A short description is required to publish.'
  if (!hasText(values.content)) errors.content = 'Write some content before publishing.'
  if (!values.featured_image?.file && !values.featured_image?.url) errors.featured_image = 'A featured image is required to publish.'
  return errors
}
