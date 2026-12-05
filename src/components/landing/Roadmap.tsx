export default function Roadmap() {
  return (
    <section className="bg-surface-light text-on-surface-light py-2xl md:py-section border-t border-border-subtle fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">YOL XƏRİTƏSİ</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
              İnkişaf istiqamətimiz.
            </h2>
          </div>

          <div className="relative grid grid-cols-1 md:grid-cols-4 gap-lg">
            <div className="hidden md:block absolute top-4 left-[10%] right-[10%] border-t-2 border-border-subtle" aria-hidden="true"></div>

            <div className="relative pl-lg md:pl-0 border-l-2 md:border-l-0 border-primary pb-lg md:pb-0">
              <div className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center mb-md relative z-10">
                <span className="w-2.5 h-2.5 rounded-full bg-accent-cyan"></span>
              </div>
              <span className="font-mono text-mono-sm text-primary font-semibold block tabular-nums">2027 I RÜB</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy mt-xs">MVP</h3>
            </div>

            <div className="relative pl-lg md:pl-0 border-l-2 md:border-l-0 border-border-subtle pb-lg md:pb-0">
              <div className="w-8 h-8 rounded-full bg-surface border-2 border-primary flex items-center justify-center mb-md relative z-10">
                <span className="w-2.5 h-2.5 rounded-full bg-primary"></span>
              </div>
              <span className="font-mono text-mono-sm text-primary font-semibold block tabular-nums">2027 II RÜB</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy mt-xs">5 universitet</h3>
            </div>

            <div className="relative pl-lg md:pl-0 border-l-2 md:border-l-0 border-border-subtle pb-lg md:pb-0">
              <div className="w-8 h-8 rounded-full bg-surface border-2 border-border-subtle flex items-center justify-center mb-md relative z-10">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-text"></span>
              </div>
              <span className="font-mono text-mono-sm text-secondary-text font-semibold block">SONRAKI MƏRHƏLƏ</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy mt-xs">Azərbaycan üzrə genişlənmə</h3>
            </div>

            <div className="relative pl-lg md:pl-0 border-l-2 md:border-l-0 border-transparent">
              <div className="w-8 h-8 rounded-full bg-surface border-2 border-border-subtle flex items-center justify-center mb-md relative z-10">
                <span className="w-2.5 h-2.5 rounded-full bg-secondary-text"></span>
              </div>
              <span className="font-mono text-mono-sm text-secondary-text font-semibold block">UZUNMÜDDƏTLİ</span>
              <h3 data-design-text-token="title-md" className="font-title text-title-md text-navy mt-xs">Regional və beynəlxalq inkişaf</h3>
            </div>
          </div>

          <p data-design-text-token="body-sm" className="mt-xl font-body text-body-sm text-secondary-text">
            Bütün mərhələlər hədəfdir; heç biri hələ tamamlanmış nəticə deyil.
          </p>
        </div>
      </section>
  )
}
