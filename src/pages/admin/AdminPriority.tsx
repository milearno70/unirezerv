import { useTranslation } from 'react-i18next'
import AdminPageHeader from '../../components/admin/AdminPageHeader'

const PRIORITY_TIERS = [
  { priority: 'P1', title: 'priorityP1Title', description: 'priorityP1Description', style: 'border-primary bg-blue-tint dark:bg-primary/15' },
  { priority: 'P2', title: 'priorityP2Title', description: 'priorityP2Description', style: 'border-accent-cyan/50 bg-cyan-tint dark:bg-accent-cyan/10' },
  { priority: 'P3', title: 'priorityP3Title', description: 'priorityP3Description', style: 'border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated' },
  { priority: 'P4', title: 'priorityP4Title', description: 'priorityP4Description', style: 'border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated' },
  { priority: 'P5', title: 'priorityP5Title', description: 'priorityP5Description', style: 'border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated' },
]

const CONFLICT_RULES = [
  'priorityConflictRuleOne',
  'priorityConflictRuleTwo',
  'priorityConflictRuleThree',
  'priorityConflictRuleFour',
]

export default function AdminPriority() {
  const { t } = useTranslation()

  return (
    <>
      <AdminPageHeader titleKey="priorityPageHeading" subtitleKey="priorityPageSubtitle" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
        <section className="lg:col-span-8 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
          <div className="flex items-center justify-between gap-md">
            <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('priorityLevelsTitle')}</h2>
            <span className="font-mono text-mono-sm text-secondary-text dark:text-navy-muted">{t('readOnlyLabel')}</span>
          </div>
          <ol className="flex flex-col gap-sm">
            {PRIORITY_TIERS.map((tier) => (
              <li
                key={tier.priority}
                className={`rounded border p-md flex flex-col sm:flex-row sm:items-start gap-md ${tier.style}`}
              >
                <span className="font-mono text-mono-sm bg-primary text-on-primary px-sm py-xs rounded-sm shrink-0">
                  {tier.priority}
                </span>
                <div>
                  <h3 className="font-label text-label-lg text-navy dark:text-on-navy">{t(tier.title)}</h3>
                  <p className="mt-xs text-body-sm text-secondary-text dark:text-navy-muted">{t(tier.description)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside className="lg:col-span-4 bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded p-lg flex flex-col gap-md">
          <h2 className="font-title text-title-lg text-navy dark:text-on-navy">{t('priorityConflictRulesTitle')}</h2>
          <ul className="flex flex-col gap-md">
            {CONFLICT_RULES.map((rule, index) => (
              <li key={rule} className="flex items-start gap-sm text-body-sm text-secondary-text dark:text-navy-muted">
                <span className="w-6 h-6 rounded-full bg-blue-tint dark:bg-primary/20 text-primary dark:text-accent-cyan inline-flex items-center justify-center font-mono text-mono-sm shrink-0">
                  {index + 1}
                </span>
                <span>{t(rule)}</span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <p className="p-lg rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark text-body-sm text-secondary-text dark:text-navy-muted">
        {t('priorityDecisionNote')}
      </p>
    </>
  )
}
