import { useTranslation } from 'react-i18next'

export default function PageLoader() {
  const { t } = useTranslation()

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[40vh] flex flex-col items-center justify-center gap-md text-secondary-text dark:text-navy-muted"
    >
      <span
        className="w-8 h-8 rounded-full border-2 border-border-subtle dark:border-border-dark border-t-primary animate-spin"
        aria-hidden="true"
      />
      <span>{t('loading')}</span>
    </div>
  )
}
