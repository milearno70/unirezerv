export default function Pilot() {
  return (
    <section id="pilot" className="bg-surface text-on-surface py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">PİLOT TƏKLİFİ</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
              BMU-da bir semestrlik pilot təklifi.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-lg mb-2xl">
            <article className="bg-surface border border-border-subtle rounded-md p-lg flex flex-col gap-sm">
              <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">meeting_room</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">2–3 seçilmiş zal</h3>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Pilot müddətində məhdud sayda əsas zal üzərindən sınaq.</p>
            </article>

            <article className="bg-surface border border-border-subtle rounded-md p-lg flex flex-col gap-sm">
              <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">badge</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Məsul şəxslərin profilləri</h3>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Təsdiq və nəzarət səlahiyyətlərinin rollara görə təyini.</p>
            </article>

            <article className="bg-surface border border-border-subtle rounded-md p-lg flex flex-col gap-sm">
              <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">sync_alt</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">Bron və təsdiq mexanizmi</h3>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Onlayn sorğu göndərilməsi və məsul şəxs təsdiqi axını.</p>
            </article>

            <article className="bg-surface border border-border-subtle rounded-md p-lg flex flex-col gap-sm">
              <span className="material-symbols-outlined text-[24px] text-primary" aria-hidden="true">summarize</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy">İlkin hesabat sistemi</h3>
              <p data-design-text-token="body-sm" className="font-body text-body-sm text-secondary-text">Semestr sonunda istifadə və proses göstəricilərinin icmalı.</p>
            </article>
          </div>

          <div className="bg-surface-light border border-border-subtle rounded-md p-xl">
            <h3 data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary mb-md">Ölçmə göstəriciləri</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-md">
              <div className="bg-surface border border-border-subtle rounded p-md flex items-center gap-sm">
                <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">compare_arrows</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Bron toqquşmalarının sayı</span>
              </div>
              <div className="bg-surface border border-border-subtle rounded p-md flex items-center gap-sm">
                <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">schedule</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Təsdiq müddəti</span>
              </div>
              <div className="bg-surface border border-border-subtle rounded p-md flex items-center gap-sm">
                <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">hourglass_top</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Bron saatları</span>
              </div>
              <div className="bg-surface border border-border-subtle rounded p-md flex items-center gap-sm">
                <span className="material-symbols-outlined text-[20px] text-primary" aria-hidden="true">rate_review</span>
                <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">İstifadəçi rəyləri</span>
              </div>
            </div>
            <p data-design-text-token="body-sm" className="mt-lg font-body text-body-sm text-secondary-text">
              Pilot hələ icra olunmayıb.
            </p>
          </div>
        </div>
      </section>
  )
}
