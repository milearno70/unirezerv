import { useCallback, useEffect, useState } from 'react'

const THEME_KEY = 'unirezerv-theme'

function readInitial(): boolean {
  try {
    return localStorage.getItem(THEME_KEY) === 'dark'
  } catch {
    return false
  }
}

/** Qaranlıq/işıqlı rejim. <html> elementinə "dark" sinfi əlavə edir (tailwind darkMode: 'class'). */
export function useTheme() {
  const [isDark, setIsDark] = useState<boolean>(readInitial)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark)
    try {
      localStorage.setItem(THEME_KEY, isDark ? 'dark' : 'light')
    } catch {
      /* ignore */
    }
  }, [isDark])

  const toggle = useCallback(() => setIsDark((v) => !v), [])
  return { isDark, toggle }
}
