import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  hasError: boolean
}

function ErrorFallback() {
  const { t } = useTranslation()

  return (
    <main className="min-h-screen bg-surface-light dark:bg-navy flex items-center justify-center px-md py-xl">
      <section
        role="alert"
        className="max-w-lg w-full bg-surface dark:bg-navy-elevated border border-border-subtle dark:border-border-dark rounded-lg p-xl flex flex-col gap-md text-center"
      >
        <h1 className="font-headline text-headline-md text-navy dark:text-on-navy">{t('unexpectedErrorTitle')}</h1>
        <p className="font-body text-body-md text-secondary-text dark:text-navy-muted">{t('unexpectedErrorMessage')}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center min-h-[44px] px-lg rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-label text-label-lg transition-colors"
        >
          {t('reloadButton')}
        </button>
      </section>
    </main>
  )
}

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Unhandled application error', error, errorInfo)
  }

  render() {
    return this.state.hasError ? <ErrorFallback /> : this.props.children
  }
}
