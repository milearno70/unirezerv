export default function InitialSurvey() {
  return (
    <section className="bg-navy text-on-navy py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="bg-navy-elevated border border-border-dark rounded-lg p-xl md:p-2xl grid grid-cols-1 md:grid-cols-12 gap-xl items-center">
            <div className="md:col-span-5 flex justify-center">
              <div className="relative w-48 h-48 flex items-center justify-center">
                <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90" aria-hidden="true">
                  <circle cx="60" cy="60" r="52" stroke="#1E2756" strokeWidth="10" fill="none"></circle>
                  <circle cx="60" cy="60" r="52" stroke="#22C7FF" strokeWidth="10" fill="none" strokeDasharray="326.7" strokeDashoffset="98" strokeLinecap="round"></circle>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="font-display text-display-hero-mobile md:text-headline-lg text-on-navy tabular-nums">70%</span>
                </div>
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col gap-md">
              <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-accent-cyan">İLKİN SORĞU</span>
              <p data-design-text-token="headline-md" className="font-headline text-title-lg md:text-headline-md text-on-navy tabular-nums">
                21 nəfər müsbət cavab · 30 nəfər iştirakçı · BMU
              </p>
              <div className="mt-sm pt-md border-t border-border-dark">
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-navy-muted">
                  Bu nəticə ilkin sorğudur; bazar tələbatının sübutu kimi qiymətləndirilmir.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
