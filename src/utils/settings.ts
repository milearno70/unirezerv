import type { Lang } from '../i18n'

export const SETTINGS_STORAGE_KEY = 'unirezerv_settings_v1'

export interface UserSettings {
  language: Lang
  theme: 'light' | 'dark'
  emailNotifications: boolean
}

const defaultSettings: UserSettings = {
  language: 'az',
  theme: 'light',
  emailNotifications: true,
}

const subscribers = new Set<() => void>()
let listeningForStorageChanges = false
let settings = readStoredSettings()

function isLanguage(value: unknown): value is Lang {
  return value === 'az' || value === 'en' || value === 'ru'
}

function readStoredSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (typeof parsed === 'object' && parsed !== null) {
        const value = parsed as Partial<UserSettings>
        return {
          language: isLanguage(value.language) ? value.language : defaultSettings.language,
          theme: value.theme === 'dark' ? 'dark' : 'light',
          emailNotifications:
            typeof value.emailNotifications === 'boolean'
              ? value.emailNotifications
              : defaultSettings.emailNotifications,
        }
      }
    }

    const savedLanguage = localStorage.getItem('unirezerv_lang_v1')
    return {
      ...defaultSettings,
      language: isLanguage(savedLanguage) ? savedLanguage : defaultSettings.language,
      theme: localStorage.getItem('unirezerv-theme') === 'dark' ? 'dark' : 'light',
    }
  } catch {
    return defaultSettings
  }
}

function handleStorageChange(event: StorageEvent) {
  if (event.key === null || event.key === SETTINGS_STORAGE_KEY) {
    settings = readStoredSettings()
    subscribers.forEach((subscriber) => subscriber())
  }
}

export function getSettings(): UserSettings {
  return settings
}

export function subscribeToSettings(subscriber: () => void): () => void {
  subscribers.add(subscriber)
  if (!listeningForStorageChanges) {
    window.addEventListener('storage', handleStorageChange)
    listeningForStorageChanges = true
  }

  return () => {
    subscribers.delete(subscriber)
    if (subscribers.size === 0 && listeningForStorageChanges) {
      window.removeEventListener('storage', handleStorageChange)
      listeningForStorageChanges = false
    }
  }
}

export function updateSettings(update: Partial<UserSettings>): UserSettings {
  const nextSettings = { ...settings, ...update }
  try {
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(nextSettings))
  } catch {
    throw new Error('settingsStorageError')
  }

  settings = nextSettings
  subscribers.forEach((subscriber) => subscriber())
  return settings
}
