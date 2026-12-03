import { ArrowLeft, ExternalLink, Lock, Save } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import SearchPreview from '@/components/seo/SearchPreview'
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  CharacterCounter,
  ErrorState,
  FormField,
  FormSkeleton,
  Input,
  PageHeader,
  Textarea,
  UnsavedChangesDialog,
} from '@/components/ui'
import { env } from '@/config/env'
import { useSubmitLock } from '@/hooks/useSubmitLock'
import { useUnsavedChangesWarning } from '@/hooks/useUnsavedChangesWarning'
import { useSeoPage, useUpdateSeoPage } from '@/queries/hooks'
import { PATHS } from '@/routes/paths'
import { SEO_LIMITS } from '@/utils/constants'
import { applyFieldErrors, notifyError } from '@/utils/errors'
import { formatDateTime } from '@/utils/format'

function SeoForm({ page }) {
  const navigate = useNavigate()
  const { mutateAsync: updateSeo } = useUpdateSeoPage(page.id)
  const [formError, setFormError] = useState(null)
  const lock = useSubmitLock()
  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({
    defaultValues: { meta_title: page.meta_title ?? '', meta_description: page.meta_description ?? '' },
    mode: 'onChange',
  })
  const [metaTitle, metaDescription] = useWatch({ control, name: ['meta_title', 'meta_description'] })
  const { blocker } = useUnsavedChangesWarning(isDirty && !isSubmitting)

  // Locked against double submits (Enter key + button click).
  const onSubmit = (values) =>
    lock(async () => {
      setFormError(null)
      try {
        const response = await updateSeo({
          meta_title: values.meta_title.trim(),
          meta_description: values.meta_description.trim(),
        })
        // Keep read-only fields if the API returns a partial record.
        const saved = { ...page, ...response }
        reset({ meta_title: saved.meta_title ?? '', meta_description: saved.meta_description ?? '' })
        toast.success(`SEO settings for “${saved.page_name}” saved.`)
      } catch (error) {
        const { message, fieldErrors } = notifyError(error, 'Changes could not be saved.')
        applyFieldErrors(fieldErrors, setError)
        setFormError(message)
      }
    })

  const liveUrl = `${env.publicSiteUrl}${page.page_url}`

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      {formError && (
        <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {formError}
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_420px]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Page" description="Page names and routes are defined by the website and cannot be changed here." />
            <CardBody className="grid gap-5 sm:grid-cols-2">
              <FormField id="page_name" label="Page name">
                <Input id="page_name" value={page.page_name} readOnly leftIcon={Lock} aria-readonly="true" />
              </FormField>
              <FormField
                id="page_url"
                label="Page URL"
                aside={
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900">
                    View live <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                }
              >
                <Input id="page_url" value={page.page_url} readOnly leftIcon={Lock} aria-readonly="true" className="font-mono text-[13px]" />
              </FormField>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Search metadata" description="Shown in Google results and when the page is shared." />
            <CardBody className="space-y-6">
              <FormField id="meta_title" label="Meta title" required error={errors.meta_title?.message}>
                <Input
                  id="meta_title"
                  placeholder={`${page.page_name} | Janatha Garage`}
                  error={errors.meta_title?.message}
                  {...register('meta_title', {
                    validate: (value) => Boolean(value.trim()) || 'Meta title is required.',
                    maxLength: { value: SEO_LIMITS.title.hardMax, message: `Meta title must be ${SEO_LIMITS.title.hardMax} characters or fewer.` },
                  })}
                />
                <CharacterCounter length={metaTitle.length} limits={SEO_LIMITS.title} />
              </FormField>
              <FormField id="meta_description" label="Meta description" required error={errors.meta_description?.message}>
                <Textarea
                  id="meta_description"
                  rows={4}
                  placeholder="Summarise what customers will find on this page."
                  error={errors.meta_description?.message}
                  {...register('meta_description', {
                    validate: (value) => Boolean(value.trim()) || 'Meta description is required.',
                    maxLength: {
                      value: SEO_LIMITS.description.hardMax,
                      message: `Meta description must be ${SEO_LIMITS.description.hardMax} characters or fewer.`,
                    },
                  })}
                />
                <CharacterCounter length={metaDescription.length} limits={SEO_LIMITS.description} />
              </FormField>
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card>
            <CardHeader title="Google search preview" description="Updates as you type. Google may still rewrite snippets." />
            <CardBody>
              <SearchPreview title={metaTitle} description={metaDescription} path={page.page_url} fallbackTitle={page.page_name} />
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-3">
              <p className="text-xs text-zinc-500">Last updated {formatDateTime(page.updated_at)}</p>
              {isDirty && <p className="rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-800">You have unsaved changes.</p>}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  variant="secondary"
                  onClick={() => navigate(PATHS.seo)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" leftIcon={Save} isLoading={isSubmitting} disabled={!isDirty}>
                  Save changes
                </Button>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
      <UnsavedChangesDialog blocker={blocker} />
    </form>
  )
}

export default function SeoEditPage() {
  const { id } = useParams()
  const { data: page, error, isLoading, reload } = useSeoPage(id)

  if (error) {
    return (
      <Card>
        <ErrorState
          title={error.status === 404 ? 'Page not found' : 'Could not load SEO settings'}
          message={error.message}
          onRetry={error.status === 404 ? undefined : reload}
        />
        <div className="flex justify-center pb-10">
          <Button to={PATHS.seo} variant="secondary" leftIcon={ArrowLeft}>
            Back to SEO pages
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <>
      <PageHeader title={page ? `SEO · ${page.page_name}` : 'Edit SEO'} description="Edit the meta title and description for this page." />
      {isLoading && !page ? (
        <Card className="p-5">
          <FormSkeleton />
        </Card>
      ) : (
        <SeoForm key={page.id} page={page} />
      )}
    </>
  )
}
