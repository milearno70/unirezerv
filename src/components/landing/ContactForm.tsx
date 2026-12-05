import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

const contactSchema = z.object({
  fullName: z.string().trim().min(1, 'Ad və soyadınızı daxil edin.'),
  organization: z.string().trim().min(1, 'Qurumun adını daxil edin.'),
  email: z
    .string()
    .trim()
    .min(1, 'E-poçt ünvanını daxil edin.')
    .email('Düzgün e-poçt ünvanı daxil edin.'),
  message: z.string(),
})

type ContactValues = z.infer<typeof contactSchema>

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false)
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<ContactValues>({
    defaultValues: { fullName: '', organization: '', email: '', message: '' },
  })

  const submitContactForm = (values: ContactValues) => {
    setSubmitted(false)
    clearErrors()
    const result = contactSchema.safeParse(values)
    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const field = issue.path[0]
        if (field === 'fullName' || field === 'organization' || field === 'email' || field === 'message') {
          setError(field, { type: 'manual', message: issue.message })
        }
      })
      return
    }

    setSubmitted(true)
  }

  return (
    <form
      id="contact-form"
      noValidate
      onSubmit={handleSubmit(submitContactForm)}
      className="bg-navy-elevated border border-border-dark rounded-lg p-xl flex flex-col gap-md"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        <label
          data-component-id="input-field-dark"
          data-component-type="input-field"
          data-component-variant="dark"
          className="flex flex-col gap-xs"
        >
          <span className="font-label text-label-lg text-on-navy">Ad və soyad</span>
          <input
            type="text"
            required
            placeholder="Adınız və soyadınız"
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'contact-full-name-error' : undefined}
            {...register('fullName')}
            className="min-h-[44px] w-full rounded border border-border-dark bg-navy px-md py-sm text-body-md text-on-navy placeholder:text-navy-muted focus:border-accent-cyan focus:outline-none focus:ring-2 focus:ring-accent-cyan/30 transition-colors duration-state-change"
          />
          {errors.fullName && <span id="contact-full-name-error" role="alert" className="text-body-sm text-accent-cyan">{errors.fullName.message}</span>}
        </label>

        <label
          data-component-id="input-field-dark"
          data-component-type="input-field"
          data-component-variant="dark"
          className="flex flex-col gap-xs"
        >
          <span className="font-label text-label-lg text-on-navy">Qurum</span>
          <input
            type="text"
            required
            placeholder="Universitet və ya bölmə"
            aria-invalid={Boolean(errors.organization)}
            aria-describedby={errors.organization ? 'contact-organization-error' : undefined}
            {...register('organization')}
            className="min-h-[44px] w-full rounded border border-border-dark bg-navy px-md py-sm text-body-md text-on-navy placeholder:text-navy-muted focus:border-accent-cyan focus:outline-none focus:ring-2 focus:ring-accent-cyan/30 transition-colors duration-state-change"
          />
          {errors.organization && (
            <span id="contact-organization-error" role="alert" className="text-body-sm text-accent-cyan">{errors.organization.message}</span>
          )}
        </label>
      </div>

      <label
        data-component-id="input-field-dark"
        data-component-type="input-field"
        data-component-variant="dark"
        className="flex flex-col gap-xs"
      >
        <span className="font-label text-label-lg text-on-navy">E-poçt</span>
        <input
          type="email"
          inputMode="email"
          required
          placeholder="ad@universitet.edu.az"
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'contact-email-error' : undefined}
          {...register('email')}
          className="min-h-[44px] w-full rounded border border-border-dark bg-navy px-md py-sm text-body-md text-on-navy placeholder:text-navy-muted focus:border-accent-cyan focus:outline-none focus:ring-2 focus:ring-accent-cyan/30 transition-colors duration-state-change"
        />
        {errors.email && <span id="contact-email-error" role="alert" className="text-body-sm text-accent-cyan">{errors.email.message}</span>}
      </label>

      <label className="flex flex-col gap-xs">
        <span className="font-label text-label-lg text-on-navy">Qısa mesaj</span>
        <textarea
          rows={3}
          placeholder="Pilot müzakirəsi və ya suallarınız barədə qısa qeyd"
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          {...register('message')}
          className="w-full rounded border border-border-dark bg-navy px-md py-sm text-body-md text-on-navy placeholder:text-navy-muted focus:border-accent-cyan focus:outline-none focus:ring-2 focus:ring-accent-cyan/30 transition-colors duration-state-change"
        />
        {errors.message && (
        <span id="contact-message-error" role="alert" className="text-body-sm text-accent-cyan">
          {errors.message.message}
        </span>
        )}
      </label>

      <div className="pt-xs flex flex-wrap items-center justify-between gap-md">
        <button
          type="submit"
          data-component-id="button-primary"
          data-component-type="button"
          data-component-variant="primary"
          className="inline-flex items-center justify-center min-h-[44px] px-xl py-sm rounded bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-cyan transition-colors duration-state-change ease-state-change"
        >
          <span className="font-label text-label-lg">Əlaqə saxla</span>
        </button>
        <span
          id="form-prototype-note"
          aria-live="polite"
          className={`font-body text-body-sm ${submitted ? 'text-accent-cyan' : 'text-navy-muted'}`}
        >
          {submitted
            ? 'Bu vizual prototipdir — müraciət serverə göndərilmədi.'
            : 'Vizual forma prototipi (server bağlantısı olmadan).'}
        </span>
      </div>
    </form>
  )
}
