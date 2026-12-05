export default function Hero() {
  return (
    <section id="hero" className="bg-navy text-on-navy py-2xl md:py-section border-b border-border-dark">
        <div className="max-w-7xl mx-auto px-lg md:px-xl grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-lg">
            <div className="flex items-center gap-sm">
              <span className="w-6 h-1 bg-accent-cyan rounded-full" aria-hidden="true"></span>
              <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-accent-cyan">UNİVERSİTET RESURS İDARƏETMƏSİ</span>
            </div>

            <h1 data-design-text-token="display-hero" className="font-display text-display-hero-mobile md:text-display-hero text-on-navy text-balance">
              UniRezerv
            </h1>

            <p data-design-text-token="headline-md" className="font-headline text-title-lg md:text-headline-md text-on-navy/95 text-balance">
              Universitetdə zal və avadanlıq rezervasiyası, bir platformada.
            </p>

            <p data-design-text-token="body-lg" className="font-body text-body-lg text-navy-muted max-w-prose text-pretty">
              Universitet resurslarının istifadəsini planlaşdırmaq, rezervasiya sorğularını idarə etmək və proseslərə vahid nəzarət yaratmaq üçün rəqəmsal həll.
            </p>

            <div className="flex flex-wrap items-center gap-md pt-xs">
              <a href="#pilot" data-component-id="button-primary" data-component-type="button" data-component-variant="primary" className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change ease-state-change">
                <span data-design-text-token="label-lg" className="font-label text-label-lg">Pilot təklifinə bax</span>
              </a>

              <a href="#proses" data-component-id="button-secondary-dark" data-component-type="button" data-component-variant="secondary" className="inline-flex items-center justify-center min-h-[44px] px-lg py-sm rounded border border-border-dark bg-navy-elevated text-on-navy-elevated hover:bg-navy-surface-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change ease-state-change">
                <span data-design-text-token="label-lg" className="font-label text-label-lg">Necə işləyir?</span>
              </a>
            </div>

            <div className="pt-md border-t border-border-dark flex items-center gap-sm">
              <span className="material-symbols-outlined text-[18px] text-accent-cyan" aria-hidden="true">school</span>
              <span data-design-text-token="body-sm" className="font-body text-body-sm text-navy-muted">İSV Group · BMU tələbələrindən ibarət startap komandası</span>
            </div>
          </div>

          {/* Hero Product Mockup */}
          <div className="lg:col-span-6">
            <div className="bg-navy-elevated border border-border-dark rounded-lg p-md md:p-lg shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-sm pb-md border-b border-border-dark">
                <div className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-[18px] text-accent-cyan" aria-hidden="true">calendar_month</span>
                  <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-navy">Həftəlik Rezervasiya Cədvəli</span>
                </div>
                <span data-design-text-token="mono-sm" className="font-mono text-mono-sm text-navy-muted bg-navy px-sm py-xs rounded-sm border border-border-dark tabular-nums">Konseptual maket</span>
              </div>

              {/* Weekly Calendar Grid */}
              <div className="mt-md overflow-x-auto">
                <div className="min-w-[460px]">
                  <div className="grid grid-cols-4 gap-xs pb-sm border-b border-border-dark text-navy-muted font-mono text-mono-sm">
                    <span>Məkan</span>
                    <span>09:00 – 11:00</span>
                    <span>11:30 – 13:30</span>
                    <span>14:00 – 16:00</span>
                  </div>

                  <div className="divide-y divide-border-dark">
                    <div className="grid grid-cols-4 gap-xs py-sm items-center">
                      <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-navy">Konfrans 204</span>
                      <div className="bg-primary/25 border border-primary rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-on-navy">Təsdiqlənib</span>
                        <span className="block font-body text-body-sm text-navy-muted">Elmi Şura</span>
                      </div>
                      <div className="bg-navy border border-border-dark rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-navy-muted">Boş</span>
                        <span className="block font-body text-body-sm text-navy-muted">Açıq interval</span>
                      </div>
                      <div className="bg-accent-cyan/15 border border-accent-cyan/50 rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-accent-cyan">Gözləyir</span>
                        <span className="block font-body text-body-sm text-navy-muted">Kafedra</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-xs py-sm items-center">
                      <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-navy">Akt zalı 101</span>
                      <div className="bg-navy border border-border-dark rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-navy-muted">Boş</span>
                        <span className="block font-body text-body-sm text-navy-muted">Açıq interval</span>
                      </div>
                      <div className="bg-primary/25 border border-primary rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-on-navy">Təsdiqlənib</span>
                        <span className="block font-body text-body-sm text-navy-muted">Dekanlıq</span>
                      </div>
                      <div className="bg-primary/25 border border-primary rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-on-navy">Təsdiqlənib</span>
                        <span className="block font-body text-body-sm text-navy-muted">Tədbir</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 gap-xs py-sm items-center">
                      <span data-design-text-token="label-lg" className="font-label text-label-lg text-on-navy">Lab 305</span>
                      <div className="bg-accent-cyan/15 border border-accent-cyan/50 rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-accent-cyan">Gözləyir</span>
                        <span className="block font-body text-body-sm text-navy-muted">Layihə qrupu</span>
                      </div>
                      <div className="bg-primary/25 border border-primary rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-on-navy">Təsdiqlənib</span>
                        <span className="block font-body text-body-sm text-navy-muted">Mühəndislik</span>
                      </div>
                      <div className="bg-navy border border-border-dark rounded-sm px-sm py-xs">
                        <span className="block font-label text-label-sm text-navy-muted">Boş</span>
                        <span className="block font-body text-body-sm text-navy-muted">Açıq interval</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Small Pending Requests Panel */}
              <div className="mt-md pt-md border-t border-border-dark">
                <div className="flex items-center justify-between mb-sm">
                  <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-navy-muted">Təsdiq gözləyən sorğular</span>
                  <span className="font-mono text-mono-sm text-accent-cyan tabular-nums">2 sorğu</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
                  <div className="bg-navy border border-border-dark rounded p-sm flex items-center justify-between gap-sm">
                    <div>
                      <p data-design-text-token="label-lg" className="font-label text-label-lg text-on-navy">Konfrans zalı 204</p>
                      <p data-design-text-token="mono-sm" className="font-mono text-mono-sm text-navy-muted tabular-nums">14:00 – 16:00 · P4</p>
                    </div>
                    <span className="font-label text-label-sm text-accent-cyan bg-accent-cyan/10 px-sm py-xs rounded-full">Gözləyir</span>
                  </div>
                  <div className="bg-navy border border-border-dark rounded p-sm flex items-center justify-between gap-sm">
                    <div>
                      <p data-design-text-token="label-lg" className="font-label text-label-lg text-on-navy">Laboratoriya 305</p>
                      <p data-design-text-token="mono-sm" className="font-mono text-mono-sm text-navy-muted tabular-nums">09:00 – 11:00 · P5</p>
                    </div>
                    <span className="font-label text-label-sm text-accent-cyan bg-accent-cyan/10 px-sm py-xs rounded-full">Gözləyir</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
