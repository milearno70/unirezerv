export default function Comparison() {
  return (
    <section className="bg-surface text-on-surface py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl">
          <div className="max-w-2xl mb-2xl flex flex-col gap-md">
            <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-primary">MÜQAYİSƏ</span>
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-navy text-balance">
              UniRezerv və mövcud rezervasiya həlləri.
            </h2>
          </div>

          <div data-component-id="table-standard" data-component-type="table" data-component-variant="standard" className="overflow-x-auto border border-border-subtle rounded-md bg-surface">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="border-b border-border-subtle">
                  <th scope="col" className="py-md px-lg">
                    <span data-design-text-token="label-sm" className="font-label text-label-sm uppercase text-secondary-text">Meyar</span>
                  </th>
                  <th scope="col" className="py-md px-lg">
                    <span data-design-text-token="title-md" className="font-title text-title-md text-navy">EMS</span>
                  </th>
                  <th scope="col" className="py-md px-lg">
                    <span data-design-text-token="title-md" className="font-title text-title-md text-navy">Mazévo</span>
                  </th>
                  <th scope="col" className="py-md px-lg">
                    <span data-design-text-token="title-md" className="font-title text-title-md text-navy">Skedda</span>
                  </th>
                  <th scope="col" className="py-md px-lg bg-surface-light border-x border-border-subtle">
                    <span data-design-text-token="title-md" className="font-title text-title-md text-primary">UniRezerv</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-light">
                <tr>
                  <td className="py-md px-lg">
                    <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Zal və avadanlıq rezervasiyası</span>
                  </td>
                  <td className="py-md px-lg text-body-md text-secondary-text">Mövcuddur</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">Mövcuddur</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">Mövcuddur</td>
                  <td className="py-md px-lg bg-surface-light border-x border-border-subtle text-label-lg text-navy">Əsas funksionallıq</td>
                </tr>
                <tr>
                  <td className="py-md px-lg">
                    <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Azərbaycan dilində interfeys</span>
                  </td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg bg-surface-light border-x border-border-subtle text-label-lg text-navy">Tam dəstək</td>
                </tr>
                <tr>
                  <td className="py-md px-lg">
                    <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">P1–P5 prioritet sistemi</span>
                  </td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg bg-surface-light border-x border-border-subtle">
                    <span className="inline-flex items-center font-label text-label-sm bg-blue-tint text-primary px-sm py-xs rounded-full">Planlaşdırılır</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-md px-lg">
                    <span data-design-text-token="label-lg" className="font-label text-label-lg text-navy">Universitetin öz serverində quraşdırma</span>
                  </td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg text-body-md text-secondary-text">—</td>
                  <td className="py-md px-lg bg-surface-light border-x border-border-subtle">
                    <span className="inline-flex items-center font-label text-label-sm bg-blue-tint text-primary px-sm py-xs rounded-full">Planlaşdırılır</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p data-design-text-token="body-sm" className="mt-md font-body text-body-sm text-secondary-text">
            &#34;—&#34; məhsulun məhdudiyyəti kimi şərh edilməməlidir.
          </p>
        </div>
      </section>
  )
}
