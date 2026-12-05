import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

export default function NotFound() {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen bg-surface-light dark:bg-navy flex items-center justify-center px-md py-xl">
      <section className="max-w-lg w-full bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded-lg p-xl flex flex-col items-center gap-md text-center">
        <p className="font-mono text-mono-sm text-primary dark:text-accent-cyan">404</p>
        <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('notFoundHeading')}</h1>
        <p className="font-body text-body-md text-secondary-text dark:text-navy-muted">{t('notFoundMessage')}</p>
        <Link
          to="/"
          className="inline-flex items-center justify-center min-h-[44px] px-lg rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-label text-label-lg transition-colors"
        >
          {t('backHome')}
        </Link>
      </section>
    </main>
  )
}
