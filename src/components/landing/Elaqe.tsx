import ContactForm from './ContactForm'

export default function Elaqe() {
  return (
    <section id="elaqe" className="bg-navy text-on-navy py-2xl md:py-section fade-section">
        <div className="max-w-7xl mx-auto px-lg md:px-xl grid grid-cols-1 lg:grid-cols-12 gap-2xl items-start">
          <div className="lg:col-span-5 flex flex-col gap-md">
            <h2 data-design-text-token="headline-lg" className="font-headline text-headline-lg-mobile md:text-headline-lg text-on-navy text-balance">
              UniRezerv-i universitetinizdə sınaqdan keçirək.
            </h2>
            <p data-design-text-token="body-lg" className="font-body text-body-lg text-navy-muted text-pretty">
              Universitetiniz üçün uyğun pilot imkanlarını birlikdə müzakirə edək.
            </p>
          </div>

          <div className="lg:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>
  )
}
