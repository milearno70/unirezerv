import { useRef, useState, useSyncExternalStore } from 'react'
import { useTranslation } from 'react-i18next'
import { useModalFocusTrap } from '../hooks/useModalFocusTrap'
import { LANGUAGES, type Lang } from '../i18n'
import type { AuthUser } from '../mocks/users'
import { getSettings, subscribeToSettings, updateSettings } from '../utils/settings'

interface SettingsModalProps {
  user: AuthUser
  onClose: () => void
}

export default function SettingsModal({ user, onClose }: SettingsModalProps) {
  const { t, i18n } = useTranslation()
  const settings = useSyncExternalStore(subscribeToSettings, getSettings)
  const dialogRef = useRef<HTMLDivElement>(null)
  const [error, setError] = useState<string | null>(null)
  useModalFocusTrap(dialogRef, onClose)

  const save = (update: Parameters<typeof updateSettings>[0]) => {
    setError(null)
    try {
      updateSettings(update)
      if (update.language) void i18n.changeLanguage(update.language)
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'settingsStorageError')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-navy/60 flex items-center justify-center p-lg"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-modal-title"
        tabIndex={-1}
        className="bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded w-full max-w-md p-lg flex flex-col gap-md"
      >
        <div className="flex items-center justify-between border-b border-border-subtle dark:border-border-dark pb-sm">
          <h2 id="settings-modal-title" className="font-title text-title-md text-navy dark:text-on-navy">
            {t('navSettings')}
          </h2>
          <button
            type="button"
            aria-label={t('closeBtn')}
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded text-secondary-text dark:text-navy-muted"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
        <div className="flex flex-col gap-sm text-body-sm text-navy dark:text-on-navy">
          <p className="text-secondary-text dark:text-navy-muted">{t('settingsDesc', { name: user.name })}</p>
          <div className="p-sm rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark flex items-center justify-between gap-md">
            <div>
              <p>{t('settingsNameLabel')}</p>
              <p className="font-label text-label-lg">{user.name}</p>
              <p className="text-secondary-text dark:text-navy-muted">
                {t('settingsRoleLabel')}: {t(`role_${user.role}`)}
              </p>
            </div>
          </div>
          <label className="p-sm rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark flex items-center justify-between gap-md">
            <span>{t('languageLabel')}</span>
            <select
              value={i18n.language}
              onChange={(event) => save({ language: event.target.value as Lang })}
              className="h-10 px-sm rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated text-navy dark:text-on-navy"
            >
              {LANGUAGES.map((language) => (
                <option key={language} value={language}>
                  {language.toUpperCase()}
                </option>
              ))}
            </select>
          </label>
          <label className="p-sm rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark flex items-center justify-between gap-md">
            <span>{t('themeToggle')}</span>
            <select
              value={settings.theme}
              onChange={(event) => save({ theme: event.target.value as 'light' | 'dark' })}
              className="h-10 px-sm rounded border border-border-subtle dark:border-border-dark bg-surface dark:bg-navy-elevated text-navy dark:text-on-navy"
            >
              <option value="light">{t('themeLight')}</option>
              <option value="dark">{t('themeDark')}</option>
            </select>
          </label>
          <div className="p-sm rounded bg-surface-light dark:bg-navy border border-border-subtle dark:border-border-dark flex items-center justify-between gap-md">
            <span>{t('emailNotifLabel')}</span>
            <button
              type="button"
              role="switch"
              aria-checked={settings.emailNotifications}
              aria-label={t('emailNotifLabel')}
              onClick={() => save({ emailNotifications: !settings.emailNotifications })}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                settings.emailNotifications ? 'bg-primary' : 'bg-secondary-text'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                  settings.emailNotifications ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </button>
            <span className="font-mono text-mono-sm text-primary dark:text-accent-cyan">
              {settings.emailNotifications ? t('enabledLabel') : t('disabledLabel')}
            </span>
          </div>
          {error && (
            <p role="alert" className="text-primary dark:text-accent-cyan">
              {t(error)}
            </p>
          )}
        </div>
        <div className="flex justify-end pt-sm border-t border-border-light dark:border-border-dark">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-md rounded bg-primary text-on-primary font-label text-label-lg"
          >
            {t('closeBtn')}
          </button>
        </div>
      </div>
    </div>
  )
}
