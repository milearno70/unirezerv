import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { getSettings, subscribeToSettings, updateSettings } from '../utils/settings'

/** Qaranlıq/işıqlı rejim. <html> elementinə "dark" sinfi əlavə edir (tailwind darkMode: 'class'). */
export function useTheme() {
  const settings = useSyncExternalStore(subscribeToSettings, getSettings)
  const isDark = settings.theme === 'dark'

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
  }, [isDark])

  const setDark = useCallback((value: boolean) => {
    updateSettings({ theme: value ? 'dark' : 'light' })
  }, [])
  const toggle = useCallback(() => setDark(!isDark), [isDark, setDark])
  return { isDark, toggle, setDark }
}
