import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuth } from '../auth/useAuth'
import { demoUsers } from '../mocks/users'
import { isMockApi } from '../api/client'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'loginEmailRequired').email('loginEmailInvalid'),
  password: z.string().min(1, 'loginPasswordRequired'),
})

type LoginValues = z.infer<typeof loginSchema>

export default function Login() {
  const { t } = useTranslation()
  const { authError, authLoading, login } = useAuth()
  const navigate = useNavigate()
  const [loginError, setLoginError] = useState<string | null>(null)
  const [loginPending, setLoginPending] = useState(false)
  const {
    register,
    handleSubmit,
    clearErrors,
    setError,
    setValue,
    formState: { errors },
  } = useForm<LoginValues>({ defaultValues: { email: '', password: '' } })

  const completeLogin = async (email: string, password: string) => {
    setLoginPending(true)
    const result = await login(email, password)
    setLoginPending(false)
    if (!result.success) {
      setLoginError(result.error)
      return
    }
    navigate(result.user.role === 'superadmin' ? '/admin' : '/dashboard', { replace: true })
  }

  const submitForm = async (values: LoginValues) => {
    clearErrors()
    setLoginError(null)
    const result = loginSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'email' || field === 'password') {
          setError(field, { type: 'manual', message: issue.message })
        }
      })
      return
    }
    await completeLogin(result.data.email, result.data.password)
  }

  return (
    <main className="min-h-screen bg-surface-light dark:bg-navy flex items-center justify-center px-md py-xl">
      <div className="w-full max-w-md flex flex-col gap-lg">
        <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded-lg p-xl sm:p-2xl shadow-lg">
          <div className="flex flex-col items-center text-center gap-sm mb-xl">
            <Link to="/" aria-label={t('backHome')} className="inline-flex items-center gap-sm">
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                <rect width="32" height="32" rx="8" fill="#C62828" />
                <rect x="7" y="8" width="18" height="16" rx="3" stroke="#FFFFFF" strokeWidth="2" />
                <path d="M7 13H25" stroke="#FF6B6B" strokeWidth="2" />
                <rect x="11" y="16" width="4" height="4" rx="1" fill="#FF6B6B" />
              </svg>
              <span className="font-title text-title-lg text-navy dark:text-on-navy">UniRezerv</span>
            </Link>
            <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('loginHeading')}</h1>
            <p className="font-body text-body-sm text-secondary-text dark:text-navy-muted">{t('loginSubtitle')}</p>
          </div>

          <form noValidate onSubmit={handleSubmit(submitForm)} className="flex flex-col gap-md">
            {authLoading && (
              <p role="status" className="font-body text-body-sm text-secondary-text dark:text-navy-muted">
                {t('loading')}
              </p>
            )}
            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('loginEmail')}</span>
              <input
                type="email"
                autoComplete="username"
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'login-email-error' : undefined}
                {...register('email')}
                className="min-h-[44px] w-full rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy px-md py-sm text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.email && (
                <span id="login-email-error" role="alert" className="font-body text-body-sm text-primary">
                  {t(errors.email.message ?? 'loginEmailInvalid')}
                </span>
              )}
            </label>

            <label className="flex flex-col gap-xs">
              <span className="font-label text-label-lg text-navy dark:text-on-navy">{t('loginPassword')}</span>
              <input
                type="password"
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'login-password-error' : undefined}
                {...register('password')}
                className="min-h-[44px] w-full rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy px-md py-sm text-body-md text-navy dark:text-on-navy focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              />
              {errors.password && (
                <span id="login-password-error" role="alert" className="font-body text-body-sm text-primary">
                  {t(errors.password.message ?? 'loginPasswordRequired')}
                </span>
              )}
            </label>

            {(loginError ?? authError) && (
              <p role="alert" className="font-body text-body-sm text-primary dark:text-accent-cyan">
                {t(loginError ?? authError ?? 'loginInvalidCredentials')}
              </p>
            )}

            <button
              type="submit"
              disabled={loginPending}
              className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-label text-label-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {t(loginPending ? 'loading' : 'loginSubmit')}
            </button>
          </form>
        </section>

{isMockApi && <section className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg">
          <h2 className="font-title text-title-md text-navy dark:text-on-navy mb-md">{t('demoAccounts')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
            {demoUsers.map((demoUser) => (
              <button
                key={demoUser.role}
                type="button"
                disabled={loginPending}
                onClick={() => {
                  setValue('email', demoUser.email)
                  setValue('password', demoUser.password)
                  setLoginError(null)
                  void completeLogin(demoUser.email, demoUser.password)
                }}
                className="min-h-[44px] p-sm rounded border border-border-subtle dark:border-border-dark bg-surface-light dark:bg-navy text-left hover:border-primary hover:bg-hover-bg dark:hover:bg-navy-surface-soft transition-colors disabled:cursor-not-allowed disabled:opacity-50"
              >
                <span className="block font-label text-label-lg text-navy dark:text-on-navy">
                  {t(`role_${demoUser.role}`)}
                </span>
                <span className="block font-body text-body-sm text-secondary-text dark:text-navy-muted">
                  {demoUser.email}
                </span>
              </button>
            ))}
          </div>
        </section>}
      </div>
    </main>
  )
}
