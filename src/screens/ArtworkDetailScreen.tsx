import { useState } from 'react'
import { Bookmark, Camera, Check, Frame, KeyRound, MapPin, ShieldCheck } from 'lucide-react'
import {
  PRINT_MATERIALS,
  PRINT_SIZES,
  STUDIO_INFO,
  type Artwork,
} from '../data/catalog'
import { SubHeader } from '../components/SubHeader'
import { EditionRule } from '../components/EditionRule'

interface ArtworkDetailScreenProps {
  artwork: Artwork
  isSaved: boolean
  hasAccess: boolean
  onBack: () => void
  onToggleSave: () => void
  onOpenPreview: (artwork: Artwork) => void
  onOpenAR: (artwork: Artwork, sizeIndex: number, materialId: 'metallic' | 'plexiglass') => void
  onOpenAccess: () => void
}

export function ArtworkDetailScreen({
  artwork,
  isSaved,
  hasAccess,
  onBack,
  onToggleSave,
  onOpenPreview,
  onOpenAR,
  onOpenAccess,
}: ArtworkDetailScreenProps) {
  const [sizeId, setSizeId] = useState(PRINT_SIZES[2].id)
  const [materialId, setMaterialId] = useState<'metallic' | 'plexiglass'>('metallic')

  const claimed = artwork.editionTotal - artwork.editionRemaining
  const selectedSizeIndex = Math.max(0, PRINT_SIZES.findIndex((s) => s.id === sizeId))
  const selectedSize = PRINT_SIZES[selectedSizeIndex] ?? PRINT_SIZES[2]

  return (
    <div className="animate-rise space-y-5 pb-4">
      <SubHeader
        title={artwork.title}
        subtitle={artwork.collectionLabel}
        onBack={onBack}
        rightAction={
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove from saved' : 'Save print'}
            className="focus-ring hairline-border flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink transition-transform duration-150 hover:bg-raised active:scale-[0.96]"
          >
            <Bookmark
              className={['h-[17px] w-[17px]', isSaved ? 'fill-accent text-accent' : ''].join(' ')}
              strokeWidth={1.6}
            />
          </button>
        }
      />

      {/* Main gallery photograph */}
      <div className="hairline-border overflow-hidden rounded-[20px] bg-surface p-2.5 shadow-[0_1px_2px_rgba(31,27,22,0.04)]">
        <div className="aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[#1e1c1a]">
          <img
            src={artwork.image}
            alt={artwork.title}
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div className="mt-3 px-1 pb-1">
          <EditionRule
            ratio={claimed / artwork.editionTotal}
            labelLeft={`${artwork.editionRemaining} of ${artwork.editionTotal} prints remaining`}
            labelRight={`Ed. ${artwork.editionTotal}`}
          />
        </div>
      </div>

      {/* Story & metadata */}
      <section className="space-y-2.5">
        <div className="flex items-center gap-2 text-[12px] text-ink-muted">
          <MapPin className="h-3.5 w-3.5" strokeWidth={1.5} />
          <span>{artwork.location}</span>
          <span>·</span>
          <span className="font-mono tabular-nums">{artwork.year}</span>
        </div>
        <h2 className="text-[22px] font-medium tracking-[-0.02em] text-ink">
          {artwork.title}
        </h2>
        <p className="text-[14px] leading-[1.55] text-ink-secondary">
          {artwork.description}
        </p>
      </section>

      {/* Size selector */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-[14px] font-medium text-ink">Print size</h3>
          <span className="text-[12px] text-ink-muted">{selectedSize.collectorGuide.split(',')[0]}</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {PRINT_SIZES.map((s) => {
            const active = s.id === sizeId
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSizeId(s.id)}
                className={[
                  'focus-ring rounded-[12px] px-3 py-2.5 text-left transition-colors duration-150',
                  active
                    ? 'bg-ink text-white'
                    : 'hairline-border bg-surface text-ink hover:bg-raised',
                ].join(' ')}
              >
                <span className="font-mono text-[13px] font-medium tabular-nums">
                  {s.label}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Finish selector */}
      <section className="space-y-2.5">
        <h3 className="text-[14px] font-medium text-ink">Archival material</h3>
        <div className="space-y-2">
          {PRINT_MATERIALS.map((mat) => {
            const active = mat.id === materialId
            return (
              <button
                key={mat.id}
                type="button"
                onClick={() => setMaterialId(mat.id)}
                className={[
                  'focus-ring flex w-full items-start justify-between gap-3 rounded-[14px] p-3 text-left transition-colors duration-150',
                  active
                    ? 'border border-accent bg-accent-soft'
                    : 'hairline-border bg-surface hover:bg-raised',
                ].join(' ')}
              >
                <div>
                  <p className="text-[13px] font-medium text-ink">{mat.label}</p>
                  <p className="mt-0.5 text-[12px] text-ink-secondary">{mat.note}</p>
                </div>
                {active && (
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white">
                    <Check className="h-3 w-3" strokeWidth={2.2} />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </section>

      {/* Authenticity strip */}
      <div className="hairline-border flex items-center gap-3 rounded-[14px] bg-surface-soft px-3.5 py-3 text-[12px] text-ink-secondary">
        <ShieldCheck className="h-4 w-4 shrink-0 text-accent" strokeWidth={1.6} />
        <span>
          Signed & numbered with Certificate of Authenticity · Ships {STUDIO_INFO.deliveryWindow}
        </span>
      </div>

      {/* Actions */}
      <div className="flex flex-col gap-2.5 pt-1">
        <button
          type="button"
          onClick={() => onOpenAR(artwork, selectedSizeIndex, materialId)}
          className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-[14px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
        >
          <Camera className="h-4 w-4" strokeWidth={1.6} />
          View on your wall (AR)
        </button>

        <button
          type="button"
          onClick={() => onOpenPreview(artwork)}
          className="focus-ring hairline-border flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]"
        >
          <Frame className="h-4 w-4" strokeWidth={1.5} />
          Preview room scale
        </button>

        <button
          type="button"
          onClick={onOpenAccess}
          className="focus-ring hairline-border flex h-11 w-full items-center justify-center gap-2 rounded-full bg-surface px-4 text-[14px] font-medium text-ink transition-colors duration-150 hover:bg-raised active:scale-[0.98]"
        >
          <KeyRound className="h-4 w-4" strokeWidth={1.5} />
          {hasAccess ? 'Collector access active' : 'Request collector pricing'}
        </button>
      </div>
    </div>
  )
}
