export default function Hell() {
  return (
    <section id="hell" className="bg-surface-light text-on-surface-light py-2xl md:py-section border-y border-border-subtle fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
          <div className="lg:col-span-5 flex flex-col gap-xl">
            <div className="flex flex-col gap-md">
              <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">HƏLL</span>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
                Universitetin resursları vahid platformada.
              </h2>
            </div>

            <ul className="flex flex-col gap-lg">
              <li className="flex items-start gap-md">
                <div className="w-10 h-10 rounded bg-surface border border-border-subtle text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">edit_calendar</span>
                </div>
                <div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Onlayn bron sorğusu</h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Bölmələr boş vaxt intervallarını görərək birbaşa rəqəmsal sorğu yaradır.</p>
                </div>
              </li>
              <li className="flex items-start gap-md">
                <div className="w-10 h-10 rounded bg-surface border border-border-subtle text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">notifications_active</span>
                </div>
                <div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Avtomatik bildirişlər</h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Sorğuların statusu dəyişdikdə müraciət edən və məsul şəxs anında xəbərdar edilir.</p>
                </div>
              </li>
              <li className="flex items-start gap-md">
                <div className="w-10 h-10 rounded bg-surface border border-border-subtle text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">rule</span>
                </div>
                <div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Toqquşmaların aşkarlanması</h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Eyni zal və ya avadanlıq üçün üst-üstə düşən vaxt intervalları avtomatik işarələnir.</p>
                </div>
              </li>
              <li className="flex items-start gap-md">
                <div className="w-10 h-10 rounded bg-surface border border-border-subtle text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">history</span>
                </div>
                <div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Rezervasiya tarixçəsi</h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Bütün müraciətlər, təsdiq qərarları və dəyişikliklər xronoloji qeydiyyatda saxlanılır.</p>
                </div>
              </li>
              <li className="flex items-start gap-md">
                <div className="w-10 h-10 rounded bg-surface border border-border-subtle text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">monitoring</span>
                </div>
                <div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">İdarəetmə və hesabatlar</h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Rəhbərlik resursların istifadə vəziyyətini vahid panel üzərindən izləyə bilir.</p>
                </div>
              </li>
            </ul>
          </div>

          {/* Detailed Reservation Calendar Mockup */}
          <div className="lg:col-span-7">
            <div className="bg-surface border border-border-subtle rounded-lg p-lg shadow-lg">
              <div className="flex flex-wrap items-center justify-between gap-md pb-md border-b border-border-subtle">
                <div>
                  <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Resurs Təqvimi</h3>
                  <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Günlük zal və avadanlıq planlaması</p>
                </div>
                <div className="flex flex-wrap items-center gap-sm">
                  <span className="inline-flex items-center gap-xs font-label text-label-sm bg-blue-tint text-primary px-sm py-xs rounded-full">
                    <span className="w-2 h-2 rounded-full bg-primary"></span>Təsdiqlənib
                  </span>
                  <span className="inline-flex items-center gap-xs font-label text-label-sm bg-cyan-tint text-navy px-sm py-xs rounded-full">
                    <span className="w-2 h-2 rounded-full bg-accent-cyan"></span>Gözləyir
                  </span>
                  <span className="inline-flex items-center gap-xs font-label text-label-sm bg-surface-light border border-border-subtle text-secondary-text px-sm py-xs rounded-full">
                    <span className="w-2 h-2 rounded-full bg-border-subtle"></span>Boş
                  </span>
                </div>
              </div>

              <div className="mt-md flex flex-col gap-md">
                <div className="border border-border-subtle rounded-md p-md bg-surface">
                  <div className="flex flex-wrap items-center justify-between gap-sm mb-sm">
                    <div className="flex items-center gap-sm">
                      <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">meeting_room</span>
                      <span data-design-text-token="title-md" className="font-title text-title-md text-navy">Konfrans zalı 204</span>
                    </div>
                    <span className="font-mono text-mono-sm text-secondary-text tabular-nums">40 yer · Proyektor</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                    <div className="rounded bg-blue-tint border border-primary/30 p-sm">
                      <span className="font-mono text-mono-sm text-primary tabular-nums block">09:00 – 11:00</span>
                      <span className="font-label text-label-sm text-navy block mt-xs">Təsdiqlənib</span>
                      <span className="font-body text-body-sm text-secondary-text">Akademik şura</span>
                    </div>
                    <div className="rounded bg-cyan-tint border border-accent-cyan/50 p-sm">
                      <span className="font-mono text-mono-sm text-navy tabular-nums block">11:30 – 13:00</span>
                      <span className="font-label text-label-sm text-navy block mt-xs">Gözləyir</span>
                      <span className="font-body text-body-sm text-secondary-text">Beynəlxalq əlaqələr</span>
                    </div>
                    <div className="rounded bg-surface-light border border-border-subtle p-sm">
                      <span className="font-mono text-mono-sm text-secondary-text tabular-nums block">14:00 – 16:00</span>
                      <span className="font-label text-label-sm text-secondary-text block mt-xs">Boş</span>
                      <span className="font-body text-body-sm text-secondary-text">Bron üçün açıqdır</span>
                    </div>
                  </div>
                </div>

                <div className="border border-border-subtle rounded-md p-md bg-surface">
                  <div className="flex flex-wrap items-center justify-between gap-sm mb-sm">
                    <div className="flex items-center gap-sm">
                      <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">podium</span>
                      <span data-design-text-token="title-md" className="font-title text-title-md text-navy">Akt zalı 101</span>
                    </div>
                    <span className="font-mono text-mono-sm text-secondary-text tabular-nums">280 yer · Səs sistemi</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                    <div className="rounded bg-surface-light border border-border-subtle p-sm">
                      <span className="font-mono text-mono-sm text-secondary-text tabular-nums block">09:00 – 11:00</span>
                      <span className="font-label text-label-sm text-secondary-text block mt-xs">Boş</span>
                      <span className="font-body text-body-sm text-secondary-text">Bron üçün açıqdır</span>
                    </div>
                    <div className="rounded bg-blue-tint border border-primary/30 p-sm">
                      <span className="font-mono text-mono-sm text-primary tabular-nums block">11:30 – 13:30</span>
                      <span className="font-label text-label-sm text-navy block mt-xs">Təsdiqlənib</span>
                      <span className="font-body text-body-sm text-secondary-text">Mühəndislik fakültəsi</span>
                    </div>
                    <div className="rounded bg-blue-tint border border-primary/30 p-sm">
                      <span className="font-mono text-mono-sm text-primary tabular-nums block">14:00 – 17:00</span>
                      <span className="font-label text-label-sm text-navy block mt-xs">Təsdiqlənib</span>
                      <span className="font-body text-body-sm text-secondary-text">Ümumi tədbir</span>
                    </div>
                  </div>
                </div>

                <div className="border border-border-subtle rounded-md p-md bg-surface">
                  <div className="flex flex-wrap items-center justify-between gap-sm mb-sm">
                    <div className="flex items-center gap-sm">
                      <span className="material-symbols-outlined text-[18px] text-primary" aria-hidden="true">computer</span>
                      <span data-design-text-token="title-md" className="font-title text-title-md text-navy">Laboratoriya 305</span>
                    </div>
                    <span className="font-mono text-mono-sm text-secondary-text tabular-nums">24 iş stansiyası</span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-sm">
                    <div className="rounded bg-cyan-tint border border-accent-cyan/50 p-sm">
                      <span className="font-mono text-mono-sm text-navy tabular-nums block">09:00 – 11:00</span>
                      <span className="font-label text-label-sm text-navy block mt-xs">Gözləyir</span>
                      <span className="font-body text-body-sm text-secondary-text">Tələbə klubu</span>
                    </div>
                    <div className="rounded bg-surface-light border border-border-subtle p-sm">
                      <span className="font-mono text-mono-sm text-secondary-text tabular-nums block">11:30 – 13:30</span>
                      <span className="font-label text-label-sm text-secondary-text block mt-xs">Boş</span>
                      <span className="font-body text-body-sm text-secondary-text">Bron üçün açıqdır</span>
                    </div>
                    <div className="rounded bg-blue-tint border border-primary/30 p-sm">
                      <span className="font-mono text-mono-sm text-primary tabular-nums block">14:00 – 16:00</span>
                      <span className="font-label text-label-sm text-navy block mt-xs">Təsdiqlənib</span>
                      <span className="font-body text-body-sm text-secondary-text">Praktiki məşğələ</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-md pt-sm border-t border-border-light flex items-center justify-between">
                <span data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Konseptual interfeys maketi</span>
                <span className="font-mono text-mono-sm text-primary">UniRezerv UI</span>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
