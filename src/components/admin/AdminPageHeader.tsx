import { useTranslation } from 'react-i18next'

interface AdminPageHeaderProps {
  titleKey: string
  subtitleKey: string
}

export default function AdminPageHeader({ titleKey, subtitleKey }: AdminPageHeaderProps) {
  const { t } = useTranslation()

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-md">
      <div>
        <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t(titleKey)}</h1>
        <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">
          {t(subtitleKey)}
        </p>
      </div>
      <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark px-sm py-xs rounded-sm self-start">
        {t('sampleData')}
      </span>
    </div>
  )
}
