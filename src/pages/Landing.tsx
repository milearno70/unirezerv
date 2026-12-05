import Comparison from '../components/landing/Comparison'
import Elaqe from '../components/landing/Elaqe'
import Hell from '../components/landing/Hell'
import Hero from '../components/landing/Hero'
import InitialSurvey from '../components/landing/InitialSurvey'
import Idareetme from '../components/landing/Idareetme'
import LandingHeader from '../components/landing/LandingHeader'
import ManagementReporting from '../components/landing/ManagementReporting'
import Pilot from '../components/landing/Pilot'
import PrioritySystem from '../components/landing/PrioritySystem'
import Problem from '../components/landing/Problem'
import Proses from '../components/landing/Proses'
import Roadmap from '../components/landing/Roadmap'

function LandingFooter() {
  return (
    <footer className="bg-navy text-on-navy border-t border-border-dark py-xl">
      <div className="max-w-7xl mx-auto px-lg md:px-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-lg pb-lg border-b border-border-dark">
          <div className="flex items-center gap-sm">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="#3B4BFF" />
              <rect x="7" y="8" width="18" height="16" rx="3" stroke="#FFFFFF" strokeWidth="2" />
              <path d="M7 13H25" stroke="#22C7FF" strokeWidth="2" />
              <rect x="11" y="16" width="4" height="4" rx="1" fill="#22C7FF" />
            </svg>
            <span className="font-title text-title-md text-on-navy">UniRezerv · İSV Group · 2026</span>
          </div>

          <nav aria-label="Alt naviqasiya" className="flex flex-wrap items-center gap-lg">
            <a href="#problem" className="font-body text-body-sm text-navy-muted hover:text-on-navy transition-colors">Problem</a>
            <a href="#hell" className="font-body text-body-sm text-navy-muted hover:text-on-navy transition-colors">Həll</a>
            <a href="#proses" className="font-body text-body-sm text-navy-muted hover:text-on-navy transition-colors">Proses</a>
            <a href="#idareetme" className="font-body text-body-sm text-navy-muted hover:text-on-navy transition-colors">İdarəetmə</a>
            <a href="#pilot" className="font-body text-body-sm text-navy-muted hover:text-on-navy transition-colors">Pilot</a>
          </nav>
        </div>

        <div className="pt-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-sm">
          <p className="font-body text-body-sm text-navy-muted">
            © 2026 UniRezerv · İSV Group. Bütün hüquqlar qorunur.
          </p>
          <p className="font-body text-body-sm text-navy-muted">
            BMU tələbələrindən ibarət startap komandası
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function Landing() {
  return (
    <div className="min-h-[1024px] flex flex-col bg-surface text-on-surface font-body antialiased selection:bg-primary selection:text-on-primary">
      <LandingHeader />
      <main className="flex-1">
        <Hero />
        <Problem />
        <Hell />
        <Proses />
        <PrioritySystem />
        <Idareetme />
        <ManagementReporting />
        <Comparison />
        <InitialSurvey />
        <Pilot />
        <Roadmap />
        <Elaqe />
      </main>
      <LandingFooter />
    </div>
  )
}
