import { useTranslation } from 'react-i18next'

/**
 * Hələ çevrilməmiş səhifələr üçün müvəqqəti yer.
 * Hər səhifəni Stitch HTML-indən çevirdikdən sonra App.tsx-də bunu real komponentlə əvəz edin.
 */
export default function Placeholder({ title, source }: { title: string; source: string }) {
  const { t } = useTranslation()
  return (
    <div className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg">
      <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{title}</h1>
      <p className="font-body text-body-md text-secondary-text dark:text-navy-muted mt-xs">
        {t('sampleData')} · çevrilməlidir: <span className="font-mono text-mono-sm">{source}</span>
      </p>
    </div>
  )
}
