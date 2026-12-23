import { useState } from 'react'
import { Check, Mail, MapPin, Phone, User } from 'lucide-react'
import {
  STUDIO_INFO,
  VIEWING_TYPES,
  VISIT_DATES,
  VISIT_TIMES,
} from '../data/catalog'
import { SubHeader } from '../components/SubHeader'

interface ScheduleVisitScreenProps {
  onBack: () => void
}

export function ScheduleVisitScreen({ onBack }: ScheduleVisitScreenProps) {
  const [viewingType, setViewingType] = useState(VIEWING_TYPES[0])
  const [selectedDate, setSelectedDate] = useState(VISIT_DATES[0].id)
  const [selectedTime, setSelectedTime] = useState(VISIT_TIMES[1])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [confirmed, setConfirmed] = useState(false)

  const dateObj = VISIT_DATES.find((d) => d.id === selectedDate) ?? VISIT_DATES[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setConfirmed(true)
  }

  return (
    <div className="animate-rise space-y-5 pb-4">
      <SubHeader
        title="Schedule visit"
        subtitle="New York gallery"
        onBack={onBack}
      />

      {confirmed ? (
        <section className="hairline-border space-y-4 rounded-[20px] bg-surface p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
            <Check className="h-6 w-6" strokeWidth={1.8} />
          </div>
          <div className="space-y-1">
            <h2 className="text-[18px] font-medium text-ink">Visit requested</h2>
            <p className="text-[13px] leading-[1.5] text-ink-secondary">
              {viewingType} on {dateObj.day}, {dateObj.date} {dateObj.month} at {selectedTime}.
              Our studio will confirm by email.
            </p>
          </div>
          <div className="rounded-[12px] bg-surface-soft px-3.5 py-2.5 text-[12px] text-ink-secondary">
            {STUDIO_INFO.address}
          </div>
          <button
            type="button"
            onClick={onBack}
            className="focus-ring flex h-11 w-full items-center justify-center rounded-full bg-ink text-[14px] font-medium text-white hover:bg-[#352f27]"
          >
            Return to app
          </button>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Viewing type selector */}
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-medium text-ink">Select consultation</h2>
            <div className="flex flex-wrap gap-2">
              {VIEWING_TYPES.map((type) => {
                const active = viewingType === type
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setViewingType(type)}
                    className={[
                      'focus-ring rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-150',
                      active
                        ? 'bg-ink text-white'
                        : 'hairline-border bg-surface text-ink-secondary hover:bg-raised hover:text-ink',
                    ].join(' ')}
                  >
                    {type}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Horizontal date cards */}
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-medium text-ink">Choose date</h2>
            <div className="no-scrollbar -mx-4 flex scroll-px-4 gap-2 overflow-x-auto px-4 sm:-mx-5 sm:scroll-px-5 sm:px-5 xl:-mx-5 xl:scroll-px-5 xl:px-5">
              {VISIT_DATES.map((d) => {
                const active = d.id === selectedDate
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDate(d.id)}
                    className={[
                      'focus-ring flex w-[64px] shrink-0 flex-col items-center rounded-[16px] py-3 transition-colors duration-150',
                      active
                        ? 'bg-ink text-white'
                        : 'hairline-border bg-surface text-ink hover:bg-raised',
                    ].join(' ')}
                  >
                    <span
                      className={[
                        'text-[11px]',
                        active ? 'text-white/75' : 'text-ink-muted',
                      ].join(' ')}
                    >
                      {d.day}
                    </span>
                    <span className="mt-1 font-mono text-[18px] font-medium tabular-nums">
                      {d.date}
                    </span>
                    <span
                      className={[
                        'text-[11px]',
                        active ? 'text-white/75' : 'text-ink-muted',
                      ].join(' ')}
                    >
                      {d.month}
                    </span>
                  </button>
                )
              })}
            </div>
          </section>

          {/* Preferred time grid */}
          <section className="space-y-2.5">
            <h2 className="text-[14px] font-medium text-ink">Preferred time (EST)</h2>
            <div className="flex flex-wrap gap-2">
              {VISIT_TIMES.map((time) => {
                const active = selectedTime === time
                return (
                  <button
                    key={time}
                    type="button"
                    onClick={() => setSelectedTime(time)}
                    className={[
                      'focus-ring rounded-full px-3.5 py-2 font-mono text-[12px] font-medium tabular-nums transition-colors duration-150',
                      active
                        ? 'bg-accent text-white'
                        : 'hairline-border bg-surface text-ink-secondary hover:bg-raised hover:text-ink',
                    ].join(' ')}
                  >
                    {time}
                  </button>
                )
              })}
            </div>
          </section>

          {/* Contact details card */}
          <section className="hairline-border space-y-3 rounded-[20px] bg-surface p-4">
            <h2 className="text-[14px] font-medium text-ink">Your contact details</h2>

            <div className="relative">
              <User
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.5}
              />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                className="focus-ring hairline-border h-11 w-full rounded-full bg-surface-soft pl-10 pr-4 text-[14px] text-ink placeholder:text-ink-muted"
              />
            </div>

            <div className="relative">
              <Phone
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.5}
              />
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Phone number"
                className="focus-ring hairline-border h-11 w-full rounded-full bg-surface-soft pl-10 pr-4 text-[14px] text-ink placeholder:text-ink-muted"
              />
            </div>

            <div className="relative">
              <Mail
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
                strokeWidth={1.5}
              />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="focus-ring hairline-border h-11 w-full rounded-full bg-surface-soft pl-10 pr-4 text-[14px] text-ink placeholder:text-ink-muted"
              />
            </div>

            <div className="flex items-start gap-2 pt-1 text-[12px] text-ink-muted">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>{STUDIO_INFO.address}</span>
            </div>
          </section>

          <button
            type="submit"
            className="focus-ring flex h-12 w-full items-center justify-center rounded-full bg-accent px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
          >
            Confirm studio visit
          </button>
        </form>
      )}
    </div>
  )
}
