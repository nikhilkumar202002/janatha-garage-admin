import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import logo from '@/assets/brand/logo.png'
import { Button, FormField, Input } from '@/components/ui'
import { useAuth } from '@/hooks/useAuth'
import { useSubmitLock } from '@/hooks/useSubmitLock'
import { applyFieldErrors, parseApiError } from '@/utils/errors'

export default function LoginPage() {
  const { login } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState(null)
  const lock = useSubmitLock()

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: { email: '', password: '' } })

  const onSubmit = (values) =>
    lock(async () => {
      setFormError(null)
      try {
        // GuestRoute redirects to the requested page once the session is set.
        const user = await login({ email: values.email.trim(), password: values.password })
        toast.success(user?.name ? `Welcome back, ${user.name.split(' ')[0]}` : 'Signed in.')
      } catch (error) {
        const { message, fieldErrors, status } = parseApiError(error, 'Unable to sign in.')
        applyFieldErrors(fieldErrors, setError)
        setFormError(status === 401 ? 'These credentials do not match our records.' : message)
      }
    })

  return (
    <div className="flex min-h-svh bg-app">
      {/* Brand panel */}
      <aside className="relative hidden w-[44%] max-w-xl flex-col justify-between overflow-hidden bg-sidebar p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Janatha Garage" className="h-11 w-auto" />
        </div>
        <div className="relative z-10 max-w-sm">
          <p className="text-xs font-medium tracking-[0.18em] text-brand-400 uppercase">Content admin</p>
          <h1 className="mt-3 text-3xl leading-tight font-semibold">Manage your website's blog and search presence.</h1>
          <p className="mt-4 text-sm leading-relaxed text-zinc-400">
            Publish car-care articles and keep page titles and descriptions sharp for customers searching in Ajman.
          </p>
        </div>
        <p className="text-xs text-zinc-500">Janatha Garage · Al Jerf Industrial 3, Ajman</p>
        <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full border-[40px] border-brand-500/10" aria-hidden="true" />
      </aside>

      {/* Form */}
      <main className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <img src={logo} alt="Janatha Garage" className="mx-auto mb-8 h-12 w-auto lg:hidden" />
          <div className="mb-7">
            <h2 className="text-2xl font-semibold tracking-tight text-zinc-900">Sign in</h2>
            <p className="mt-1.5 text-sm text-zinc-500">Enter your admin account details to continue.</p>
          </div>

          {formError && (
            <div role="alert" className="mb-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-3 text-[13px] text-red-700">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <FormField id="email" label="Email address" error={errors.email?.message}>
              <Input
                id="email"
                type="email"
                autoComplete="username"
                placeholder="you@janathagarage.com"
                leftIcon={Mail}
                error={errors.email?.message}
                autoFocus
                {...register('email', {
                  required: 'Email is required.',
                  pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address.' },
                })}
              />
            </FormField>

            <FormField id="password" label="Password" error={errors.password?.message}>
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                leftIcon={Lock}
                error={errors.password?.message}
                rightSlot={
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="rounded-md p-1.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                  >
                    {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                }
                {...register('password', {
                  required: 'Password is required.',
                })}
              />
            </FormField>

            <Button type="submit" size="lg" className="w-full" isLoading={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>

          <p className="mt-8 text-center text-xs text-zinc-500">Forgot your password? Contact your site administrator.</p>
        </div>
      </main>
    </div>
  )
}
