import { Eye, RefreshCw, Save, Send } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Controller, useForm, useWatch } from 'react-hook-form'
import SearchPreview from '@/components/seo/SearchPreview'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CharacterCounter,
  FormField,
  ImageUpload,
  Input,
  StatusBadge,
  Textarea,
  UnsavedChangesDialog,
} from '@/components/ui'
import { useUnsavedChangesWarning } from '@/hooks/useUnsavedChangesWarning'
import { PATHS } from '@/routes/paths'
import { blogService } from '@/services/blogService'
import { BLOG_STATUS, SEO_LIMITS } from '@/utils/constants'
import { applyFieldErrors, notifyError } from '@/utils/errors'
import { formatDateTime } from '@/utils/format'
import { SLUG_PATTERN, slugify } from '@/utils/slugify'
import { blogToFormValues, publishErrors, toPayload } from './blogFormValues'
import RichTextEditor from './RichTextEditor'

/**
 * Shared create/edit form.
 * onSubmit(payload) must return the saved blog; afterSave(blog) handles navigation.
 */
export default function BlogForm({ blog, onSubmit, afterSave }) {
  const isEdit = Boolean(blog)
  const [submittingIntent, setSubmittingIntent] = useState(null)
  const [slugEdited, setSlugEdited] = useState(isEdit)
  const [formError, setFormError] = useState(null)
  // Synchronous lock: state updates are async, so a double click could submit twice.
  const submittingRef = useRef(false)

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    reset,
    getValues,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ defaultValues: blogToFormValues(blog), mode: 'onTouched' })

  const [title, slug, excerpt, metaTitle, metaDescription, image] = useWatch({
    control,
    name: ['title', 'slug', 'excerpt', 'meta_title', 'meta_description', 'featured_image'],
  })

  // Slug follows the title until the admin edits it manually.
  useEffect(() => {
    if (!slugEdited) setValue('slug', slugify(title), { shouldValidate: Boolean(title) })
  }, [title, slugEdited, setValue])

  const { blocker, allowNavigation } = useUnsavedChangesWarning(isDirty && !isSubmitting)

  const submit = (status) => {
    if (submittingRef.current) return
    submittingRef.current = true
    setSubmittingIntent(status)
    setFormError(null)
    clearErrors(['excerpt', 'content', 'featured_image'])
    return handleSubmit(
      async (values) => {
        if (status === BLOG_STATUS.PUBLISHED) {
          const missing = publishErrors(values)
          if (Object.keys(missing).length) {
            applyFieldErrors(missing, setError)
            setFormError('Complete the highlighted fields before publishing, or save as a draft.')
            setSubmittingIntent(null)
            submittingRef.current = false
            return
          }
        }
        try {
          const saved = await onSubmit(toPayload(values, status, blog?.featured_image))
          reset(blogToFormValues(saved))
          allowNavigation()
          afterSave?.(saved, status)
        } catch (error) {
          const { message, fieldErrors } = notifyError(error, 'The blog post could not be saved.')
          applyFieldErrors(fieldErrors, setError)
          setFormError(message)
        } finally {
          setSubmittingIntent(null)
          submittingRef.current = false
        }
      },
      () => {
        setSubmittingIntent(null)
        submittingRef.current = false
        setFormError('Please fix the highlighted fields.')
      },
    )()
  }

  const publishLabel = blog?.status === BLOG_STATUS.PUBLISHED ? 'Update' : 'Publish'
  const draftLabel = blog?.status === BLOG_STATUS.PUBLISHED ? 'Unpublish to draft' : 'Save as draft'
  const publicPath = `/blog/${slug || 'your-post-slug'}/`

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault()
        submit(BLOG_STATUS.PUBLISHED)
      }}
    >
      {formError && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          <Card>
            <CardBody className="space-y-5">
              <FormField id="title" label="Title" required error={errors.title?.message}>
                <Input
                  id="title"
                  placeholder="e.g. How to keep your car AC running in summer"
                  error={errors.title?.message}
                  className="h-11 text-base font-medium"
                  {...register('title', {
                    required: 'Title is required.',
                    maxLength: { value: 160, message: 'Keep the title under 160 characters.' },
                  })}
                />
              </FormField>

              <FormField
                id="slug"
                label="Slug"
                required
                error={errors.slug?.message}
                hint={`Public URL: ${publicPath}`}
                aside={
                  slugEdited && (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900"
                      onClick={() => {
                        setSlugEdited(false)
                        setValue('slug', slugify(getValues('title')), { shouldDirty: true, shouldValidate: true })
                      }}
                    >
                      <RefreshCw className="size-3" aria-hidden="true" />
                      Generate from title
                    </button>
                  )
                }
              >
                <Input
                  id="slug"
                  placeholder="auto-generated-from-title"
                  error={errors.slug?.message}
                  className="font-mono text-[13px]"
                  {...register('slug', {
                    required: 'Slug is required.',
                    pattern: { value: SLUG_PATTERN, message: 'Use lowercase letters, numbers and single hyphens only.' },
                    maxLength: { value: 160, message: 'Keep the slug under 160 characters.' },
                    onChange: (event) => {
                      setSlugEdited(true)
                      const cleaned = event.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
                      if (cleaned !== event.target.value) setValue('slug', cleaned)
                    },
                    onBlur: (event) => setValue('slug', slugify(event.target.value), { shouldValidate: true }),
                  })}
                />
              </FormField>

              <FormField
                id="excerpt"
                label="Short description"
                error={errors.excerpt?.message}
                hint="Shown on the blog listing and used as the fallback meta description."
                aside={<span className="text-xs text-zinc-400 tabular-nums">{excerpt.length}/300</span>}
              >
                <Textarea
                  id="excerpt"
                  rows={3}
                  placeholder="A one or two sentence summary of the article"
                  error={errors.excerpt?.message}
                  {...register('excerpt', {
                    maxLength: { value: 300, message: 'Keep the short description under 300 characters.' },
                  })}
                />
              </FormField>
            </CardBody>
          </Card>

          <div>
            <FormField id="content" label="Content" required error={errors.content?.message}>
              <Controller
                name="content"
                control={control}
                render={({ field }) => (
                  <RichTextEditor
                    id="content"
                    value={field.value}
                    onChange={(html) => {
                      field.onChange(html)
                      if (errors.content && html) clearErrors('content')
                    }}
                    onBlur={field.onBlur}
                    onUploadImage={blogService.uploadContentImage}
                    error={errors.content?.message}
                  />
                )}
              />
            </FormField>
          </div>

          <Card>
            <CardHeader title="Search engine optimisation" description="Leave empty to use the post title and short description." />
            <CardBody className="space-y-5">
              <FormField id="meta_title" label="Meta title" error={errors.meta_title?.message}>
                <Input
                  id="meta_title"
                  placeholder={title || 'Meta title'}
                  error={errors.meta_title?.message}
                  {...register('meta_title', {
                    maxLength: { value: SEO_LIMITS.title.hardMax, message: `Meta title must be ${SEO_LIMITS.title.hardMax} characters or fewer.` },
                  })}
                />
                <CharacterCounter length={metaTitle.length} limits={SEO_LIMITS.title} />
              </FormField>
              <FormField id="meta_description" label="Meta description" error={errors.meta_description?.message}>
                <Textarea
                  id="meta_description"
                  rows={3}
                  placeholder={excerpt || 'Meta description'}
                  error={errors.meta_description?.message}
                  {...register('meta_description', {
                    maxLength: {
                      value: SEO_LIMITS.description.hardMax,
                      message: `Meta description must be ${SEO_LIMITS.description.hardMax} characters or fewer.`,
                    },
                  })}
                />
                <CharacterCounter length={metaDescription.length} limits={SEO_LIMITS.description} />
              </FormField>
              <div>
                <p className="mb-2 text-[13px] font-medium text-zinc-800">Search result preview</p>
                <SearchPreview
                  title={metaTitle || (title ? `${title} | Janatha Garage` : '')}
                  description={metaDescription || excerpt}
                  path={publicPath}
                  fallbackTitle="Your post title"
                />
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader title="Publish" />
            <CardBody className="space-y-4">
              <dl className="space-y-2.5 text-[13px]">
                <div className="flex items-center justify-between">
                  <dt className="text-zinc-500">Publication status</dt>
                  <dd>
                    <StatusBadge status={blog?.status ?? BLOG_STATUS.DRAFT} />
                  </dd>
                </div>
                {isEdit && (
                  <>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-zinc-500">Created</dt>
                      <dd className="text-right text-zinc-700">{formatDateTime(blog.created_at)}</dd>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <dt className="text-zinc-500">Last updated</dt>
                      <dd className="text-right text-zinc-700">{formatDateTime(blog.updated_at)}</dd>
                    </div>
                  </>
                )}
              </dl>
              {isDirty && <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">You have unsaved changes.</p>}
              <div className="flex flex-col gap-2">
                <Button
                  type="submit"
                  leftIcon={Send}
                  isLoading={submittingIntent === BLOG_STATUS.PUBLISHED}
                  disabled={Boolean(submittingIntent)}
                >
                  {publishLabel}
                </Button>
                <Button
                  variant="secondary"
                  leftIcon={Save}
                  isLoading={submittingIntent === BLOG_STATUS.DRAFT}
                  disabled={Boolean(submittingIntent)}
                  onClick={() => submit(BLOG_STATUS.DRAFT)}
                >
                  {draftLabel}
                </Button>
                {isEdit && (
                  <Button to={PATHS.blogPreview(blog.id)} variant="ghost" leftIcon={Eye}>
                    Preview saved version
                  </Button>
                )}
              </div>
              <p className="text-xs leading-relaxed text-zinc-500">
                Drafts only need a title and slug. Publishing also requires a short description, content and a featured image.
              </p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Featured image" />
            <CardBody className="space-y-4">
              <Controller
                name="featured_image"
                control={control}
                render={({ field }) => (
                  <ImageUpload
                    id="featured_image"
                    value={field.value}
                    onChange={(next) => {
                      field.onChange(next)
                      if (next.file || next.url) clearErrors('featured_image')
                    }}
                    error={errors.featured_image?.message}
                  />
                )}
              />
              <FormField
                id="featured_image_alt"
                label="Alt text"
                required={Boolean(image?.file || image?.url)}
                error={errors.featured_image_alt?.message}
                hint="Describe the image for screen readers and search engines."
              >
                <Input
                  id="featured_image_alt"
                  placeholder="e.g. Mechanic checking a car's AC system"
                  error={errors.featured_image_alt?.message}
                  {...register('featured_image_alt', {
                    maxLength: { value: 160, message: 'Keep alt text under 160 characters.' },
                    validate: (value) => {
                      const img = getValues('featured_image')
                      return !(img?.file || img?.url) || Boolean(value.trim()) || 'Alt text is required when an image is set.'
                    },
                  })}
                />
              </FormField>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Sticky actions for small screens, where the Publish card is far down the page */}
      <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex gap-2 border-t border-zinc-200 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 xl:hidden">
        <Button
          variant="secondary"
          className="flex-1"
          leftIcon={Save}
          isLoading={submittingIntent === BLOG_STATUS.DRAFT}
          disabled={Boolean(submittingIntent)}
          onClick={() => submit(BLOG_STATUS.DRAFT)}
        >
          {blog?.status === BLOG_STATUS.PUBLISHED ? 'Unpublish' : 'Save draft'}
        </Button>
        <Button
          type="submit"
          className="flex-1"
          leftIcon={Send}
          isLoading={submittingIntent === BLOG_STATUS.PUBLISHED}
          disabled={Boolean(submittingIntent)}
        >
          {publishLabel}
        </Button>
      </div>

      <UnsavedChangesDialog blocker={blocker} />
    </form>
  )
}
