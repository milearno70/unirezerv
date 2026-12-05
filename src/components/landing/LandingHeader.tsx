import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../auth/useAuth'

export default function LandingHeader() {
  const { user } = useAuth()
  const [scrolled, setScrolled] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const updateScrollState = () => setScrolled(window.scrollY > 24)
    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  const closeMobileMenu = () => setMobileMenuOpen(false)
  const panelPath = user?.role === 'superadmin' ? '/admin' : '/dashboard'
  const panelLabel = user ? 'Panelə keç' : 'Daxil ol'
  const panelLink = user ? panelPath : '/login'

  return (
    <header
      id="site-header"
      className={`sticky top-0 z-50 w-full bg-navy border-b border-border-dark/60 transition-colors duration-state-change ease-state-change ${
        scrolled ? 'shadow-md' : ''
      }`}
    >
      <div className="max-w-7xl mx-auto px-lg md:px-xl h-[72px] flex items-center justify-between gap-md">
        <a
          href="#hero"
          onClick={closeMobileMenu}
          className="flex items-center gap-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm px-xs py-xs"
        >
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
            <rect width="32" height="32" rx="8" fill="#3B4BFF" />
            <rect x="7" y="8" width="18" height="16" rx="3" stroke="#FFFFFF" strokeWidth="2" />
            <path d="M7 13H25" stroke="#22C7FF" strokeWidth="2" />
            <rect x="11" y="16" width="4" height="4" rx="1" fill="#22C7FF" />
          </svg>
          <span data-design-text-token="title-lg" className="font-title text-title-lg text-on-navy tracking-tight">
            UniRezerv
          </span>
        </a>

        <nav aria-label="Əsas naviqasiya" className="hidden md:flex items-center gap-xl">
          <a href="#problem" className="font-label text-label-lg text-navy-muted hover:text-on-navy transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm px-xs py-xs">Problem</a>
          <a href="#hell" className="font-label text-label-lg text-navy-muted hover:text-on-navy transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm px-xs py-xs">Həll</a>
          <a href="#proses" className="font-label text-label-lg text-navy-muted hover:text-on-navy transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm px-xs py-xs">Proses</a>
          <a href="#idareetme" className="font-label text-label-lg text-navy-muted hover:text-on-navy transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm px-xs py-xs">İdarəetmə</a>
          <a href="#pilot" className="font-label text-label-lg text-navy-muted hover:text-on-navy transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan rounded-sm px-xs py-xs">Pilot</a>
        </nav>

        <div className="flex items-center gap-sm">
          <Link
            to={panelLink}
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-md py-sm rounded border border-border-dark text-on-navy hover:bg-navy-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors"
          >
            <span className="font-label text-label-lg">{panelLabel}</span>
          </Link>
          <a
            href="#elaqe"
            className="hidden sm:inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">Əlaqə</span>
          </a>

          <button
            id="mobile-menu-toggle"
            type="button"
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Naviqasiya menyusunu bağla' : 'Naviqasiya menyusunu aç'}
            onClick={() => setMobileMenuOpen((open) => !open)}
            className="md:hidden inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded border border-border-dark bg-navy-elevated text-on-navy hover:bg-navy-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      <div
        id="mobile-menu"
        className={`${mobileMenuOpen ? 'block' : 'hidden'} md:hidden bg-navy-elevated border-t border-border-dark px-lg py-lg`}
      >
        <nav aria-label="Mobil naviqasiya" className="flex flex-col gap-sm">
          <a href="#problem" onClick={closeMobileMenu} className="mobile-nav-link min-h-[44px] flex items-center px-md rounded text-body-md text-on-navy hover:bg-navy-surface-soft">Problem</a>
          <a href="#hell" onClick={closeMobileMenu} className="mobile-nav-link min-h-[44px] flex items-center px-md rounded text-body-md text-on-navy hover:bg-navy-surface-soft">Həll</a>
          <a href="#proses" onClick={closeMobileMenu} className="mobile-nav-link min-h-[44px] flex items-center px-md rounded text-body-md text-on-navy hover:bg-navy-surface-soft">Proses</a>
          <a href="#idareetme" onClick={closeMobileMenu} className="mobile-nav-link min-h-[44px] flex items-center px-md rounded text-body-md text-on-navy hover:bg-navy-surface-soft">İdarəetmə</a>
          <a href="#pilot" onClick={closeMobileMenu} className="mobile-nav-link min-h-[44px] flex items-center px-md rounded text-body-md text-on-navy hover:bg-navy-surface-soft">Pilot</a>
          <Link
            to={panelLink}
            onClick={closeMobileMenu}
            className="mobile-nav-link min-h-[44px] flex items-center px-md rounded text-body-md text-on-navy hover:bg-navy-surface-soft"
          >
            {panelLabel}
          </Link>
          <a href="#elaqe" onClick={closeMobileMenu} className="mobile-nav-link mt-sm inline-flex items-center justify-center min-h-[44px] px-lg rounded bg-primary text-on-primary font-label text-label-lg">Əlaqə</a>
        </nav>
      </div>
    </header>
  )
}
