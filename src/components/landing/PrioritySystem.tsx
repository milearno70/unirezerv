export default function PrioritySystem() {
  return (
    <section className="bg-navy text-on-navy py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-accent-cyan">PRİORİTET SİSTEMİ</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-navy text-balance">
              Rezervasiyalarda müəyyən edilmiş prioritet qaydası.
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-xl items-start">
            <div className="lg:col-span-7 flex flex-col gap-sm">
              <div className="bg-navy-elevated border border-primary rounded-md p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <span className="font-mono text-mono-sm bg-primary text-on-primary px-sm py-xs rounded-sm tabular-nums">P1</span>
                  <span data-design-text-token="title-md" className="font-title text-title-md text-on-navy">Rektor</span>
                </div>
                <span className="w-3 h-3 rounded-full bg-accent-cyan" aria-hidden="true"></span>
              </div>

              <div className="bg-navy-elevated border border-border-dark rounded-md p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <span className="font-mono text-mono-sm bg-navy-surface-soft text-on-navy px-sm py-xs rounded-sm tabular-nums">P2</span>
                  <span data-design-text-token="title-md" className="font-title text-title-md text-on-navy">Prorektorlar</span>
                </div>
              </div>

              <div className="bg-navy-elevated border border-border-dark rounded-md p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <span className="font-mono text-mono-sm bg-navy-surface-soft text-on-navy px-sm py-xs rounded-sm tabular-nums">P3</span>
                  <span data-design-text-token="title-md" className="font-title text-title-md text-on-navy">Dekanlıqlar və şöbələr</span>
                </div>
              </div>

              <div className="bg-navy-elevated border border-border-dark rounded-md p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <span className="font-mono text-mono-sm bg-navy-surface-soft text-on-navy px-sm py-xs rounded-sm tabular-nums">P4</span>
                  <span data-design-text-token="title-md" className="font-title text-title-md text-on-navy">Kafedralar</span>
                </div>
              </div>

              <div className="bg-navy-elevated border border-border-dark rounded-md p-md flex items-center justify-between gap-md">
                <div className="flex items-center gap-md">
                  <span className="font-mono text-mono-sm bg-navy-surface-soft text-on-navy px-sm py-xs rounded-sm tabular-nums">P5</span>
                  <span data-design-text-token="title-md" className="font-title text-title-md text-on-navy">Tələbə təşkilatları</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <article data-component-id="card-dark" data-component-type="card" data-component-variant="dark" className="relative overflow-hidden bg-navy-elevated border border-border-dark rounded-md p-xl flex flex-col gap-lg">
                <div className="absolute top-0 left-0 right-0 h-1 bg-accent-cyan"></div>
                <header className="flex items-center gap-sm">
                  <span className="material-symbols-outlined text-[22px] text-accent-cyan" aria-hidden="true">gavel</span>
                  <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-on-navy">Konflikt qaydaları</h3>
                </header>
                <ul className="flex flex-col gap-md">
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-accent-cyan shrink-0" aria-hidden="true">check_circle</span>
                    <span data-design-text-token="body-sm" className="font-body text-body-sm text-navy-muted">Eyni vaxt intervalına düşən sorğular prioritet səviyyəsinə görə sıralanır.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-accent-cyan shrink-0" aria-hidden="true">check_circle</span>
                    <span data-design-text-token="body-sm" className="font-body text-body-sm text-navy-muted">Üst-üstə düşmə yarandıqda məsul şəxsə dərhal bildiriş təqdim olunur.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-accent-cyan shrink-0" aria-hidden="true">check_circle</span>
                    <span data-design-text-token="body-sm" className="font-body text-body-sm text-navy-muted">Avtomatik ləğv tətbiq olunmur; yekun qərar səlahiyyətli əməkdaş tərəfindən verilir.</span>
                  </li>
                  <li className="flex items-center gap-sm">
                    <span className="material-symbols-outlined text-[18px] text-accent-cyan shrink-0" aria-hidden="true">check_circle</span>
                    <span data-design-text-token="body-sm" className="font-body text-body-sm text-navy-muted">Bütün konflikt və dəyişiklik halları sistem jurnalında qeydə alınır.</span>
                  </li>
                </ul>
              </article>
            </div>
          </div>

          <div className="mt-xl border border-border-dark bg-navy-elevated rounded-md p-lg flex items-center gap-md">
            <span className="material-symbols-outlined text-[20px] text-accent-cyan shrink-0" aria-hidden="true">info</span>
            <p data-design-text-token="body-md" className="font-body text-body-md text-on-navy">
              Prioritet yalnız baxılma qaydasını müəyyən edir; son qərar universitetindir.
            </p>
          </div>
        </div>
      </section>
  )
}
