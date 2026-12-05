export default function Proses() {
  return (
    <section id="proses" className="bg-surface text-on-surface py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">PROSES</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
              4 addımda rezervasiya
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-xl">
            <div className="hidden md:block absolute top-6 left-[12%] right-[12%] border-t-2 border-border-subtle" aria-hidden="true"></div>

            <div className="relative flex md:flex-col items-start gap-md pl-xl md:pl-0 border-l-2 md:border-l-0 border-border-subtle pb-lg md:pb-0">
              <div className="w-12 h-12 rounded-full bg-surface-light border-2 border-primary text-primary flex items-center justify-center font-mono text-mono-sm font-semibold shrink-0 relative z-10 tabular-nums">01</div>
              <div>
                <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">İcazəli hesabla giriş</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text mt-xs">Universitet tərəfindən verilmiş səlahiyyətli hesabla sistemə daxil olunur.</p>
              </div>
            </div>

            <div className="relative flex md:flex-col items-start gap-md pl-xl md:pl-0 border-l-2 md:border-l-0 border-border-subtle pb-lg md:pb-0">
              <div className="w-12 h-12 rounded-full bg-surface-light border-2 border-primary text-primary flex items-center justify-center font-mono text-mono-sm font-semibold shrink-0 relative z-10 tabular-nums">02</div>
              <div>
                <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Zal və avadanlıq seçimi</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text mt-xs">Uyğun tarix, vaxt intervalı və tələb olunan resurslar seçilir.</p>
              </div>
            </div>

            <div className="relative flex md:flex-col items-start gap-md pl-xl md:pl-0 border-l-2 md:border-l-0 border-border-subtle pb-lg md:pb-0">
              <div className="w-12 h-12 rounded-full bg-surface-light border-2 border-primary text-primary flex items-center justify-center font-mono text-mono-sm font-semibold shrink-0 relative z-10 tabular-nums">03</div>
              <div>
                <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Sorğunun göndərilməsi</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text mt-xs">Tədbir məlumatları ilə birlikdə rezervasiya sorğusu məsul şəxsə yönləndirilir.</p>
              </div>
            </div>

            <div className="relative flex md:flex-col items-start gap-md pl-xl md:pl-0 border-l-2 md:border-l-0 border-transparent">
              <div className="w-12 h-12 rounded-full bg-primary border-2 border-primary text-on-primary flex items-center justify-center font-mono text-mono-sm font-semibold shrink-0 relative z-10 tabular-nums">04</div>
              <div>
                <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Təsdiq və bildiriş</h3>
                <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text mt-xs">Qərar təsdiqləndikdən sonra tərəflərə avtomatik bildiriş göndərilir.</p>
              </div>
            </div>
          </div>

          <div className="mt-2xl bg-surface-light border border-border-subtle rounded-md p-lg flex items-center gap-md">
            <span className="material-symbols-outlined text-[22px] text-primary shrink-0" aria-hidden="true">verified_user</span>
            <p data-design-text-token="label-lg" className="font-label text-label-lg text-navy">
              Təsdiq və rədd qərarı həmişə məsul şəxsin səlahiyyətindədir.
            </p>
          </div>
        </div>
      </section>
  )
}
