import { Eye, EyeOff, KeyRound, Lock, LogOut, Mail, Save, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { Button, Card, CardBody, CardHeader, FormField, Input, PageHeader } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useSubmitLock } from '@/hooks/useSubmitLock'
import { applyFieldErrors, parseApiError } from '@/utils/errors'
import { initials } from '@/utils/format'

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/

function FormAlert({ message }) {
  if (!message) return null
  return (
    <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] text-red-700">
      {message}
    </div>
  )
}

function ProfileForm({ user }) {
  const { updateProfile } = useAuth()
  const [formError, setFormError] = useState(null)
  const lock = useSubmitLock()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty, isSubmitting },
  } = useForm({ defaultValues: { name: user?.name ?? '', email: user?.email ?? '' } })

  const onSubmit = (values) =>
    lock(async () => {
      setFormError(null)
      const payload = { name: values.name.trim(), email: values.email.trim() }
      try {
        const updated = await updateProfile(payload)
        reset({ name: updated?.name ?? payload.name, email: updated?.email ?? payload.email })
        toast.success('Profile updated.')
      } catch (error) {
        const { message, fieldErrors } = parseApiError(error, 'Your profile could not be updated.')
        applyFieldErrors(fieldErrors, setError)
        setFormError(message)
      }
    })

  return (
    <Card>
      <CardHeader title="Account information" description="Update the name and email address used to sign in." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardBody className="space-y-5">
          <FormAlert message={formError} />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="name" label="Name" required error={errors.name?.message}>
              <Input
                id="name"
                autoComplete="name"
                leftIcon={UserRound}
                error={errors.name?.message}
                {...register('name', {
                  validate: (value) => Boolean(value.trim()) || 'Name is required.',
                  maxLength: { value: 255, message: 'Name must be 255 characters or fewer.' },
                })}
              />
            </FormField>
            <FormField id="email" label="Email address" required error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                leftIcon={Mail}
                error={errors.email?.message}
                {...register('email', {
                  required: 'Email is required.',
                  pattern: { value: EMAIL_PATTERN, message: 'Enter a valid email address.' },
                })}
              />
            </FormField>
          </div>
          <div className="flex justify-end">
            <Button type="submit" leftIcon={Save} isLoading={isSubmitting} disabled={!isDirty}>
              Save profile
            </Button>
          </div>
        </CardBody>
      </form>
    </Card>
  )
}

function PasswordForm() {
  const { changePassword } = useAuth()
  const [formError, setFormError] = useState(null)
  const [showPasswords, setShowPasswords] = useState(false)
  const lock = useSubmitLock()
  const {
    register,
    handleSubmit,
    setError,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { current_password: '', password: '', password_confirmation: '' } })

  const onSubmit = (values) =>
    lock(async () => {
      setFormError(null)
      try {
        // The API revokes every token; the session ends here and the route
        // guard redirects to the login page.
        await changePassword(values)
        toast.success('Password changed. Please sign in with your new password.', { id: 'password-changed' })
      } catch (error) {
        const { message, fieldErrors } = parseApiError(error, 'Your password could not be changed.')
        applyFieldErrors(fieldErrors, setError)
        setFormError(message)
      }
    })

  const type = showPasswords ? 'text' : 'password'
  const toggle = (
    <button
      type="button"
      onClick={() => setShowPasswords((value) => !value)}
      className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
      aria-label={showPasswords ? 'Hide passwords' : 'Show passwords'}
      aria-pressed={showPasswords}
    >
      {showPasswords ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
    </button>
  )

  return (
    <Card>
      <CardHeader title="Change password" description="At least 8 characters with upper and lower case letters, a number and a symbol. You will be asked to sign in again." />
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <CardBody className="space-y-5">
          <FormAlert message={formError} />
          <FormField id="current_password" label="Current password" required error={errors.current_password?.message}>
            <Input
              id="current_password"
              type={type}
              autoComplete="current-password"
              leftIcon={Lock}
              rightSlot={toggle}
              error={errors.current_password?.message}
              {...register('current_password', { required: 'Current password is required.' })}
            />
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField id="password" label="New password" required error={errors.password?.message}>
              <Input
                id="password"
                type={type}
                autoComplete="new-password"
                leftIcon={KeyRound}
                error={errors.password?.message}
                {...register('password', {
                  required: 'New password is required.',
                  minLength: { value: 8, message: 'Password must be at least 8 characters.' },
                  pattern: {
                    value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/,
                    message: 'Use upper and lower case letters, a number and a symbol.',
                  },
                  validate: (value) => value !== getValues('current_password') || 'Choose a password different from the current one.',
                })}
              />
            </FormField>
            <FormField id="password_confirmation" label="Confirm new password" required error={errors.password_confirmation?.message}>
              <Input
                id="password_confirmation"
                type={type}
                autoComplete="new-password"
                leftIcon={KeyRound}
                error={errors.password_confirmation?.message}
                {...register('password_confirmation', {
                  required: 'Confirm the new password.',
                  validate: (value) => value === getValues('password') || 'Passwords do not match.',
                })}
              />
            </FormField>
          </div>
          <div className="flex justify-end">
            <Button type="submit" leftIcon={Save} isLoading={isSubmitting}>
              Change password
            </Button>
          </div>
        </CardBody>
      </form>
    </Card>
  )
}

export default function ProfilePage() {
  const { user } = useAuth()

  return (
    <>
      <PageHeader title="Profile" description="Your admin account details." />
      <div className="grid max-w-3xl gap-6">
        <Card>
          <CardBody className="flex items-center gap-4">
            <span className="flex size-14 items-center justify-center rounded-full bg-brand-500 text-lg font-semibold text-white">
              {initials(user?.name)}
            </span>
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold text-zinc-900">{user?.name}</p>
              <p className="truncate text-sm text-zinc-500">{user?.email}</p>
            </div>
            <span className="ml-auto hidden items-center gap-1.5 text-[13px] text-zinc-500 sm:inline-flex">
              <ShieldCheck className="size-4 text-zinc-400" aria-hidden="true" />
              {user?.role ?? 'Administrator'}
            </span>
          </CardBody>
        </Card>
        <ProfileForm key={`${user?.id}-${user?.email}`} user={user} />
        <PasswordForm />
        <p className="flex items-center gap-2 text-xs text-zinc-500">
          <LogOut className="size-3.5" aria-hidden="true" />
          Use “Log out” in the sidebar or profile menu to end your session.
        </p>
      </div>
    </>
  )
}
