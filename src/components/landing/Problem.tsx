export default function Problem() {
  return (
    <section id="problem" className="bg-surface text-on-surface py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">PROBLEM</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
              Zal bron etmək hələ də zəng və kağızla gedir.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-lg items-stretch">
            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-surface border border-border-subtle rounded-md p-xl shadow-sm flex flex-col gap-md h-full">
              <div className="w-11 h-11 rounded bg-surface-light border border-border-subtle text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">call</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-navy">Əl ilə rezervasiya</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-secondary-text text-pretty">Sorğular telefonla toplanır, kağız jurnalda qeyd olunur.</p>
            </article>

            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-surface border border-border-subtle rounded-md p-xl shadow-sm flex flex-col gap-md h-full">
              <div className="w-11 h-11 rounded bg-surface-light border border-border-subtle text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">event_busy</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-navy">Üst-üstə düşən sorğular</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-secondary-text text-pretty">Eyni zal üçün fərqli bölmələrə paralel təsdiq verilə bilər.</p>
            </article>

            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-surface border border-border-subtle rounded-md p-xl shadow-sm flex flex-col gap-md h-full">
              <div className="w-11 h-11 rounded bg-surface-light border border-border-subtle text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">visibility_off</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-navy">Zəif məlumat mübadiləsi</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-secondary-text text-pretty">Bölmələr bir-birinin rezervasiyalarını görə bilmir.</p>
            </article>

            <article data-component-id="card-elevated" data-component-type="card" data-component-variant="elevated" className="bg-surface border border-border-subtle rounded-md p-xl shadow-sm flex flex-col gap-md h-full">
              <div className="w-11 h-11 rounded bg-surface-light border border-border-subtle text-primary flex items-center justify-center">
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">analytics</span>
              </div>
              <h3 data-design-text-token="title-lg" className="font-title text-title-lg text-navy">Vahid nəzarətin olmaması</h3>
              <p data-design-text-token="body-md" className="font-body text-body-md text-secondary-text text-pretty">Ümumi vəziyyət və istifadə hesabatları əlçatan deyil.</p>
            </article>
          </div>
        </div>
      </section>
  )
}
