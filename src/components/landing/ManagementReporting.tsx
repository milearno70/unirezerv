export default function ManagementReporting() {
  return (
    <section className="bg-surface-light text-on-surface-light py-2xl md:py-section border-y border-border-subtle fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">HESABAT VƏ NƏZARƏT</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
              Rəhbərlik üçün ümumi mənzərə.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            <div className="lg:col-span-5 flex flex-col gap-lg">
              <article data-component-id="card-selected" data-component-type="card" data-component-variant="outlined" className="relative overflow-hidden bg-surface border border-border-subtle rounded-md p-xl shadow-sm flex flex-col gap-md">
                <div className="absolute top-0 left-0 right-0 h-1 bg-accent-cyan"></div>
                <h3 data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">REKTOR</h3>
                <ul className="flex flex-col gap-sm">
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">check</span>
                    <span data-design-text-token="body-md" className="font-body text-body-md text-navy">Universitet resurslarının ümumi istifadəsi.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">check</span>
                    <span data-design-text-token="body-md" className="font-body text-body-md text-navy">Rezervasiya aktivliyi.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">check</span>
                    <span data-design-text-token="body-md" className="font-body text-body-md text-navy">Ümumi idarəetmə mənzərəsi.</span>
                  </li>
                </ul>
              </article>

              <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-surface border border-border-subtle rounded-md p-xl shadow-sm flex flex-col gap-md h-full">
                <h3 data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">MALİYYƏ-TƏSƏRRÜFAT PROREKTORU</h3>
                <ul className="flex flex-col gap-sm">
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">check</span>
                    <span data-design-text-token="body-md" className="font-body text-body-md text-navy">Zal və avadanlıq istifadəsi.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">check</span>
                    <span data-design-text-token="body-md" className="font-body text-body-md text-navy">Resursların yüklənməsi.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">check</span>
                    <span data-design-text-token="body-md" className="font-body text-body-md text-navy">İstifadə hesabatları.</span>
                  </li>
                </ul>
              </article>
            </div>

            <div className="lg:col-span-7">
              <div className="bg-surface border border-border-subtle rounded-lg p-lg shadow-lg flex flex-col gap-lg">
                <div className="flex flex-wrap items-center justify-between gap-md pb-md border-b border-border-subtle">
                  <div className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">dashboard</span>
                    <span data-design-text-token="title-md" className="font-title text-title-md text-navy">İdarəetmə Paneli</span>
                  </div>
                  <span className="font-mono text-mono-sm text-secondary-text bg-surface-light border border-border-subtle px-sm py-xs rounded-sm">Konseptual nümunə məlumatları</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  <div className="bg-surface-light border border-border-subtle rounded-md p-md">
                    <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-secondary-text">Resursların vəziyyəti</span>
                    <div className="mt-sm flex items-baseline justify-between">
                      <span className="font-headline text-headline-md text-navy tabular-nums">12 zal</span>
                      <span className="font-mono text-mono-sm text-primary bg-blue-tint px-sm py-xs rounded-full">Aktiv</span>
                    </div>
                  </div>
                  <div className="bg-surface-light border border-border-subtle rounded-md p-md">
                    <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-secondary-text">Təsdiq gözləyən sorğular</span>
                    <div className="mt-sm flex items-baseline justify-between">
                      <span className="font-headline text-headline-md text-navy tabular-nums">5 sorğu</span>
                      <span className="font-mono text-mono-sm text-navy bg-cyan-tint px-sm py-xs rounded-full">Baxılır</span>
                    </div>
                  </div>
                </div>

                <div className="border border-border-subtle rounded-md p-md flex flex-col gap-md">
                  <div className="flex items-center justify-between">
                    <span data-design-text-token="title-md" className="font-title text-title-md text-navy">Rezervasiya statistikası və istifadə göstəriciləri</span>
                    <span className="font-mono text-mono-sm text-secondary-text">Nümunə</span>
                  </div>
                  <div className="flex flex-col gap-sm">
                    <div>
                      <div className="flex justify-between text-body-sm mb-xs">
                        <span className="text-navy font-medium">Konfrans zalı 204</span>
                        <span className="font-mono text-primary tabular-nums">68%</span>
                      </div>
                      <div className="h-2.5 w-full bg-surface-light rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: '68%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-body-sm mb-xs">
                        <span className="text-navy font-medium">Akt zalı 101</span>
                        <span className="font-mono text-primary tabular-nums">54%</span>
                      </div>
                      <div className="h-2.5 w-full bg-surface-light rounded-full overflow-hidden">
                        <div className="h-full bg-primary rounded-full" style={{ width: '54%' }}></div>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-body-sm mb-xs">
                        <span className="text-navy font-medium">Laboratoriya 305</span>
                        <span className="font-mono text-primary tabular-nums">76%</span>
                      </div>
                      <div className="h-2.5 w-full bg-surface-light rounded-full overflow-hidden">
                        <div className="h-full bg-accent-cyan rounded-full" style={{ width: '76%' }}></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
