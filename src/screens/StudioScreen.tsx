import { useState } from 'react'
import {
  Bookmark,
  Calendar,
  ChevronRight,
  ExternalLink,
  KeyRound,
  Mail,
  MapPin,
  Phone,
  Check,
} from 'lucide-react'
import { ARTWORKS, STUDIO_INFO, type Artwork } from '../data/catalog'

interface StudioScreenProps {
  savedIds: string[]
  hasAccess: boolean
  onSelectArtwork: (artwork: Artwork) => void
  onOpenSchedule: () => void
  onOpenAccess: () => void
}

export function StudioScreen({
  savedIds,
  hasAccess,
  onSelectArtwork,
  onOpenSchedule,
  onOpenAccess,
}: StudioScreenProps) {
  const [showSaved, setShowSaved] = useState(false)
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterJoined, setNewsletterJoined] = useState(false)

  const savedArtworks = ARTWORKS.filter((a) => savedIds.includes(a.id))

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newsletterEmail.trim()) return
    setNewsletterJoined(true)
  }

  return (
    <div className="animate-rise space-y-5 pb-4">
      {/* Centered artist profile block (echoing Nicassa Profile tab) */}
      <section className="flex flex-col items-center pt-3 text-center">
        <div className="relative">
          <div className="hairline-border h-20 w-20 overflow-hidden rounded-full bg-surface p-0.5 shadow-[0_2px_10px_rgba(31,27,22,0.08)]">
            <img
              src={STUDIO_INFO.headshot}
              alt={STUDIO_INFO.artistName}
              className="h-full w-full rounded-full object-cover object-top"
            />
          </div>
          <span
            aria-hidden="true"
            className="absolute bottom-0.5 right-0.5 h-4 w-4 rounded-full border-2 border-canvas bg-positive"
          />
        </div>
        <h1 className="mt-3 text-[20px] font-medium text-ink">
          {STUDIO_INFO.brand}
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-secondary">
          {STUDIO_INFO.galleryEmail}
        </p>
        <p className="font-mono text-[12px] tabular-nums text-ink-muted">
          {STUDIO_INFO.phone}
        </p>
      </section>

      {/* Primary studio actions */}
      <section className="hairline-border divide-y divide-[#1f1b16]/[0.08] overflow-hidden rounded-[18px] bg-surface">
        <button
          type="button"
          onClick={() => setShowSaved((s) => !s)}
          className="focus-ring flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-surface-soft"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-ink">
              <Bookmark className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[14px] font-medium text-ink">Saved prints</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="rounded-full bg-raised px-2 py-0.5 font-mono text-[12px] tabular-nums text-ink-secondary">
              {savedArtworks.length}
            </span>
            <ChevronRight
              className={[
                'h-4 w-4 text-ink-muted transition-transform duration-200',
                showSaved ? 'rotate-90 text-accent' : '',
              ].join(' ')}
              strokeWidth={1.5}
            />
          </span>
        </button>

        {showSaved && (
          <div className="bg-surface-soft px-4 py-3">
            {savedArtworks.length === 0 ? (
              <p className="text-[13px] text-ink-secondary">
                No prints saved yet. Tap the bookmark icon in Gallery to keep a shortlist.
              </p>
            ) : (
              <div className="space-y-2">
                {savedArtworks.map((art) => (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => onSelectArtwork(art)}
                    className="focus-ring flex w-full items-center gap-3 rounded-[10px] bg-white p-2 text-left transition-colors duration-150 hover:bg-raised"
                  >
                    <img
                      src={art.image}
                      alt={art.title}
                      className="h-10 w-12 rounded-[6px] object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-medium text-ink">{art.title}</p>
                      <p className="truncate text-[12px] text-ink-muted">{art.collectionLabel}</p>
                    </div>
                    <ChevronRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={onOpenAccess}
          className="focus-ring flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-surface-soft"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-ink">
              <KeyRound className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[14px] font-medium text-ink">Collector access</span>
          </span>
          <span className="flex items-center gap-2">
            <span
              className={[
                'rounded-full px-2.5 py-0.5 text-[11px] font-medium',
                hasAccess
                  ? 'bg-[#e6f2ec] text-positive'
                  : 'bg-accent-soft text-accent',
              ].join(' ')}
            >
              {hasAccess ? 'Active' : 'Request'}
            </span>
            <ChevronRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenSchedule}
          className="focus-ring flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-surface-soft"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-ink">
              <Calendar className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[14px] font-medium text-ink">Schedule studio visit</span>
          </span>
          <span className="flex items-center gap-2">
            <span className="rounded-full bg-raised px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
              NY 10018
            </span>
            <ChevronRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
          </span>
        </button>
      </section>

      {/* Contact & location */}
      <section className="hairline-border divide-y divide-[#1f1b16]/[0.08] overflow-hidden rounded-[18px] bg-surface">
        <div className="flex items-start gap-3 px-4 py-3.5">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-raised text-ink">
            <MapPin className="h-4 w-4" strokeWidth={1.5} />
          </span>
          <div className="min-w-0">
            <p className="text-[13px] font-medium text-ink">New York studio</p>
            <p className="mt-0.5 text-[12px] leading-[1.45] text-ink-secondary">
              {STUDIO_INFO.address}
            </p>
          </div>
        </div>

        <a
          href={`mailto:${STUDIO_INFO.galleryEmail}`}
          className="focus-ring flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-surface-soft"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-ink">
              <Mail className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[14px] font-medium text-ink">Email gallery</span>
          </span>
          <ChevronRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
        </a>

        <a
          href={`tel:${STUDIO_INFO.phone.replace(/[^0-9]/g, '')}`}
          className="focus-ring flex items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-surface-soft"
        >
          <span className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-ink">
              <Phone className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <span className="text-[14px] font-medium text-ink">Call studio</span>
          </span>
          <span className="font-mono text-[12px] tabular-nums text-ink-muted">
            {STUDIO_INFO.phone}
          </span>
        </a>
      </section>

      {/* Collector updates newsletter */}
      <section className="hairline-border rounded-[18px] bg-surface p-4">
        <h2 className="text-[14px] font-medium text-ink">Collector updates</h2>
        <p className="mt-0.5 text-[12px] text-ink-secondary">
          Receive quiet notices when new limited editions open
        </p>

        {newsletterJoined ? (
          <div className="mt-3 flex items-center gap-2 rounded-[10px] bg-accent-soft px-3 py-2.5 text-[13px] font-medium text-accent">
            <Check className="h-4 w-4 shrink-0" strokeWidth={1.75} />
            Subscribed to collector updates
          </div>
        ) : (
          <form onSubmit={handleNewsletter} className="mt-3 flex gap-2">
            <input
              type="email"
              required
              value={newsletterEmail}
              onChange={(e) => setNewsletterEmail(e.target.value)}
              placeholder="Email address"
              aria-label="Email address"
              className="focus-ring hairline-border h-10 min-w-0 flex-1 rounded-full bg-surface-soft px-3.5 text-[13px] text-ink placeholder:text-ink-muted"
            />
            <button
              type="submit"
              className="focus-ring h-10 shrink-0 rounded-full bg-ink px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-[#352f27]"
            >
              Join
            </button>
          </form>
        )}
      </section>

      {/* Social links */}
      <section className="hairline-border divide-y divide-[#1f1b16]/[0.08] overflow-hidden rounded-[18px] bg-surface">
        {STUDIO_INFO.socials.map((s) => (
          <a
            key={s.label}
            href={s.url}
            target="_blank"
            rel="noreferrer"
            className="focus-ring flex items-center justify-between px-4 py-3 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-surface-soft"
          >
            <span>{s.label}</span>
            <ExternalLink className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
          </a>
        ))}
      </section>
    </div>
  )
}
