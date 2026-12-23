import { useState } from 'react'
import { Camera, Calendar, Check, Frame, ArrowUpRight, Send } from 'lucide-react'
import {
  ARTWORKS,
  PRINT_MATERIALS,
  PRINT_SIZES,
  STUDIO_INFO,
  type Artwork,
} from '../data/catalog'
import { EditionRule } from '../components/EditionRule'

interface PreviewScreenProps {
  selectedArtwork: Artwork
  onSelectArtwork: (art: Artwork) => void
  onOpenSchedule: () => void
  onOpenAR: (artwork: Artwork, sizeIndex: number, materialId: 'metallic' | 'plexiglass') => void
  hasAccess: boolean
  onOpenAccess: () => void
}

export function PreviewScreen({
  selectedArtwork,
  onSelectArtwork,
  onOpenSchedule,
  onOpenAR,
  hasAccess,
  onOpenAccess,
}: PreviewScreenProps) {
  const [sizeIndex, setSizeIndex] = useState(2) // Default 34.5 x 48"
  const [materialId, setMaterialId] = useState<'metallic' | 'plexiglass'>('metallic')
  const [note, setNote] = useState('')
  const [submitted, setSubmitted] = useState(false)

  const currentSize = PRINT_SIZES[sizeIndex]
  const currentMaterial = PRINT_MATERIALS.find((m) => m.id === materialId) ?? PRINT_MATERIALS[0]

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="animate-rise space-y-5 pb-4">
      <header className="pt-1">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-ink">
          Wall scale preview
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-secondary">
          Compare museum dimensions and request print guidance
        </p>
      </header>

      {/* 2-column quick action cards (inspired by Nicassa Plan tab) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="hairline-border flex flex-col justify-between rounded-[16px] bg-accent-soft p-3.5">
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-accent">
              <Frame className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <span className="text-[11px] font-medium text-accent">Active</span>
          </div>
          <div className="mt-3">
            <p className="text-[14px] font-medium text-ink">Room scale</p>
            <p className="font-mono text-[12px] tabular-nums text-ink-secondary">
              {currentSize.label}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenSchedule}
          className="focus-ring hairline-border flex flex-col justify-between rounded-[16px] bg-surface p-3.5 text-left transition-colors duration-150 hover:bg-raised"
        >
          <div className="flex items-center justify-between">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-raised text-ink">
              <Calendar className="h-4 w-4" strokeWidth={1.5} />
            </span>
            <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
          </div>
          <div className="mt-3">
            <p className="text-[14px] font-medium text-ink">Studio visit</p>
            <p className="text-[12px] text-ink-secondary">New York studio</p>
          </div>
        </button>
      </div>

      {/* Signature interactive wall-scale room visualization */}
      <section className="hairline-border overflow-hidden rounded-[20px] bg-surface p-3 shadow-[0_1px_2px_rgba(31,27,22,0.04)]">
        <div className="relative flex aspect-[16/11] w-full flex-col items-center justify-end overflow-hidden rounded-[12px] bg-[#ebe6dd] px-4 pb-0 pt-5">
          {/* Quiet gallery wall light gradient (single neutral ramp) */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#f4f1ea] to-[#e4ded3]" />

          {/* Scaled artwork frame */}
          <div
            className={[
              'relative z-10 mb-5 overflow-hidden bg-white transition-[width,padding,box-shadow] duration-300',
              materialId === 'plexiglass'
                ? 'p-[3px] shadow-[0_10px_22px_-6px_rgba(31,27,22,0.30)] ring-1 ring-black/10'
                : 'p-[6px] shadow-[0_12px_24px_-8px_rgba(31,27,22,0.28)] ring-1 ring-[#1f1b16]/15',
            ].join(' ')}
            style={{
              width: `${currentSize.wallWidthPct}%`,
              transitionTimingFunction: 'var(--ease-ui)',
            }}
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#1e1c1a]">
              <img
                src={selectedArtwork.image}
                alt={`${selectedArtwork.title} on gallery wall`}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          {/* Minimal sofa silhouette for true human scale */}
          <div
            aria-hidden="true"
            className="relative z-10 flex w-[76%] flex-col items-center"
          >
            <div className="h-7 w-full rounded-t-[10px] border border-b-0 border-[#1f1b16]/10 bg-[#d5cec2]" />
            <div className="h-5 w-[104%] rounded-t-[6px] border border-b-0 border-[#1f1b16]/12 bg-[#cbc3b5]" />
          </div>

          {/* View in AR trigger chip */}
          <button
            type="button"
            onClick={() => onOpenAR(selectedArtwork, sizeIndex, materialId)}
            className="focus-ring absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1.5 rounded-full bg-ink/90 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-sm transition-[background-color,transform] duration-150 hover:bg-ink active:scale-[0.97]"
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={1.65} />
            View in AR
          </button>

          {/* Dimension label chip */}
          <span className="absolute right-2.5 top-2.5 z-10 rounded-full bg-white/95 px-2.5 py-1 font-mono text-[11px] font-medium tabular-nums text-ink">
            {currentSize.label}
          </span>
        </div>

        {/* Size selector + hairline slider rule */}
        <div className="mt-4 space-y-3 px-1 pb-1">
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-2">
            {PRINT_SIZES.map((s, idx) => {
              const active = idx === sizeIndex
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSizeIndex(idx)
                    setSubmitted(false)
                  }}
                  className={[
                    'focus-ring rounded-[10px] px-2.5 py-2.5 text-center font-mono text-[12px] font-medium tabular-nums transition-colors duration-150',
                    active
                      ? 'bg-ink text-white'
                      : 'bg-raised text-ink-secondary hover:text-ink',
                  ].join(' ')}
                >
                  {s.label}
                </button>
              )
            })}
          </div>

          <EditionRule
            ratio={(sizeIndex + 1) / PRINT_SIZES.length}
            labelLeft={currentSize.collectorGuide}
            labelRight={`${sizeIndex + 1}/4`}
            accentKnob
          />
        </div>
      </section>

      {/* Artwork horizontal picker */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-[14px] font-medium text-ink">Select artwork</h2>
          <span className="text-[12px] text-ink-muted">{selectedArtwork.title}</span>
        </div>
        <div className="no-scrollbar -mx-4 flex scroll-px-4 gap-2.5 overflow-x-auto px-4 py-1.5 sm:-mx-5 sm:scroll-px-5 sm:px-5 xl:-mx-5 xl:scroll-px-5 xl:px-5">
          {ARTWORKS.map((art) => {
            const active = art.id === selectedArtwork.id
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => {
                  onSelectArtwork(art)
                  setSubmitted(false)
                }}
                className={[
                  'focus-ring w-[96px] shrink-0 overflow-hidden rounded-[12px] bg-surface p-1 text-left transition-[border-color,background-color] duration-150',
                  active
                    ? 'border-2 border-accent'
                    : 'hairline-border hover:bg-raised',
                ].join(' ')}
              >
                <div className="aspect-[4/3] w-full overflow-hidden rounded-[8px] bg-[#1e1c1a]">
                  <img
                    src={art.image}
                    alt={art.title}
                    className="h-full w-full object-cover object-center"
                  />
                </div>
                <p className="mt-1 truncate px-0.5 text-[11px] font-medium text-ink">
                  {art.title}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Print medium choice */}
      <section className="space-y-2.5">
        <h2 className="text-[14px] font-medium text-ink">Finish</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {PRINT_MATERIALS.map((mat) => {
            const active = materialId === mat.id
            return (
              <button
                key={mat.id}
                type="button"
                onClick={() => {
                  setMaterialId(mat.id)
                  setSubmitted(false)
                }}
                className={[
                  'focus-ring rounded-[14px] p-3 text-left transition-colors duration-150',
                  active
                    ? 'border border-accent bg-accent-soft'
                    : 'hairline-border bg-surface hover:bg-raised',
                ].join(' ')}
              >
                <p className="text-[13px] font-medium text-ink">{mat.label}</p>
                <p className="mt-1 text-[12px] leading-[1.35] text-ink-secondary">
                  {mat.id === 'metallic' ? 'Rolled museum tube' : 'Ready to float-hang'}
                </p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Private print enquiry form */}
      <section className="hairline-border rounded-[20px] bg-surface p-4">
        {submitted ? (
          <div className="space-y-3 py-2 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Check className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <p className="text-[15px] font-medium text-ink">Enquiry prepared</p>
              <p className="mt-1 text-[13px] leading-[1.45] text-ink-secondary">
                {selectedArtwork.title} in {currentSize.label} ({currentMaterial.label}).
                Contact {STUDIO_INFO.galleryEmail} to confirm availability.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false)
                setNote('')
              }}
              className="focus-ring rounded-full bg-raised px-4 py-2 text-[13px] font-medium text-ink hover:bg-[#e4ddd1]"
            >
              Adjust selection
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-[14px] font-medium text-ink">Private print enquiry</h2>
              <span className="font-mono text-[11px] text-ink-muted">
                {STUDIO_INFO.deliveryWindow}
              </span>
            </div>

            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Share wall width, room lighting, or framing notes"
              className="focus-ring hairline-border w-full resize-none rounded-[12px] bg-surface-soft px-3 py-2.5 text-[13px] text-ink placeholder:text-ink-muted"
            />

            <div className="flex items-center justify-between gap-2 text-[12px] text-ink-secondary">
              <span>{hasAccess ? 'Collector access active' : 'Price shared via access code'}</span>
              {!hasAccess && (
                <button
                  type="button"
                  onClick={onOpenAccess}
                  className="focus-ring font-medium text-accent hover:text-accent-hover"
                >
                  Enter code
                </button>
              )}
            </div>

            <button
              type="submit"
              className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
            >
              <Send className="h-4 w-4" strokeWidth={1.6} />
              Request availability
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
