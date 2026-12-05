import { useTranslation } from 'react-i18next'

interface AsyncStateProps {
  loading: boolean
  error?: unknown
}

export default function AsyncState({ loading, error }: AsyncStateProps) {
  const { t } = useTranslation()

  if (loading) {
    return (
      <p role="status" className="font-body text-body-md text-secondary-text dark:text-navy-muted">
        {t('loading')}
      </p>
    )
  }

  if (error) {
    return (
      <p role="alert" className="font-body text-body-md text-primary dark:text-accent-cyan">
        {t('dataLoadError')}
      </p>
    )
  }

  return null
}
