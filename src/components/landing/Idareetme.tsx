export default function Idareetme() {
  return (
    <section id="idareetme" className="bg-surface text-on-surface py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl grid grid-cols-1 lg:grid-cols-12 gap-2xl items-center">
          <div className="lg:col-span-6 flex flex-col gap-xl">
            <div className="flex flex-col gap-md">
              <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">İDARƏETMƏ</span>
              <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
                Nəzarət universitetdə qalır.
              </h2>
            </div>

            <ul className="flex flex-col gap-md">
              <li className="flex items-center gap-md p-md rounded bg-surface-light border border-border-subtle">
                <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">domain</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Resursları universitet idarə edir.</span>
              </li>
              <li className="flex items-center gap-md p-md rounded bg-surface-light border border-border-subtle">
                <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">admin_panel_settings</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Superadmin universitet tərəfindən təyin olunur.</span>
              </li>
              <li className="flex items-center gap-md p-md rounded bg-surface-light border border-border-subtle">
                <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">fact_check</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Təsdiq səlahiyyəti universitetdə qalır.</span>
              </li>
              <li className="flex items-center gap-md p-md rounded bg-surface-light border border-border-subtle">
                <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">dns</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Məlumat universitetin serverində yerləşir.</span>
              </li>
              <li className="flex items-center gap-md p-md rounded bg-surface-light border border-border-subtle">
                <span className="material-symbols-outlined text-[20px] text-primary shrink-0" aria-hidden="true">handshake</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Hesabat və təhvil şərtləri universitetlə razılaşdırılır.</span>
              </li>
            </ul>
          </div>

          {/* Technical Architecture Diagram */}
          <div className="lg:col-span-6">
            <div className="bg-surface-light border border-border-subtle rounded-lg p-xl flex flex-col items-center gap-md">
              <div className="w-full bg-navy text-on-navy rounded-md p-lg border border-border-dark flex items-center justify-center gap-md">
                <span className="material-symbols-outlined text-[24px] text-accent-cyan" aria-hidden="true">dns</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg uppercase tracking-wider">UNİVERSİTET SERVERİ</span>
              </div>

              <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">arrow_downward</span>

              <div className="w-full bg-surface border-2 border-primary rounded-md p-lg flex items-center justify-center gap-md shadow-sm">
                <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">layers</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg uppercase tracking-wider text-navy">UNIREZERV MÜHİTİ</span>
              </div>

              <span className="material-symbols-outlined text-[28px] text-primary" aria-hidden="true">arrow_downward</span>

              <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-md">
                <div className="bg-surface border border-border-subtle rounded-md p-md flex flex-col items-center text-center gap-sm">
                  <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">database</span>
                  <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Məlumat bazası</span>
                </div>
                <div className="bg-surface border border-border-subtle rounded-md p-md flex flex-col items-center text-center gap-sm">
                  <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">manage_accounts</span>
                  <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">İstifadəçi idarəsi</span>
                </div>
                <div className="bg-surface border border-border-subtle rounded-md p-md flex flex-col items-center text-center gap-sm">
                  <span className="material-symbols-outlined text-[22px] text-primary" aria-hidden="true">lan</span>
                  <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Şəbəkə</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
  )
}
