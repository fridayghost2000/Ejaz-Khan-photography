import { Bookmark, KeyRound, MoreHorizontal, SlidersHorizontal, ArrowUpRight } from 'lucide-react'
import { ARTWORKS, COLLECTIONS, STUDIO_INFO, type Artwork, type CollectionId } from '../data/catalog'
import { EditionRule } from '../components/EditionRule'

interface HomeScreenProps {
  savedIds: string[]
  hasAccess: boolean
  onSelectArtwork: (artwork: Artwork) => void
  onOpenCollection: (collection: CollectionId) => void
  onOpenSchedule: () => void
  onOpenAccess: () => void
  onOpenGallery: () => void
  onOpenPreview: (artwork: Artwork) => void
}

export function HomeScreen({
  savedIds,
  hasAccess,
  onSelectArtwork,
  onOpenCollection,
  onOpenSchedule,
  onOpenAccess,
  onOpenGallery,
  onOpenPreview,
}: HomeScreenProps) {
  const featured = ARTWORKS[0] // Integrity
  const claimed = featured.editionTotal - featured.editionRemaining

  return (
    <div className="animate-rise space-y-6 pb-4">
      {/* Quiet top brand bar */}
      <header className="flex items-center justify-between gap-2 pt-1">
        <div className="min-w-0">
          <div className="truncate text-[13px] font-normal uppercase tracking-[0.12em] text-ink sm:text-[14px] sm:tracking-[0.14em]">
            EJAZ KHAN PHOTOGRAPHY
          </div>
          <div className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-accent">
            {STUDIO_INFO.tagline}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={onOpenGallery}
            aria-label="Saved prints"
            className="focus-ring hairline-border relative flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink transition-[background-color,transform] duration-150 hover:bg-raised active:scale-[0.96]"
          >
            <Bookmark className="h-[17px] w-[17px]" strokeWidth={1.5} />
            {savedIds.length > 0 && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-accent ring-2 ring-white" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenAccess}
            aria-label="Collector access"
            className="focus-ring hairline-border relative flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink transition-[background-color,transform] duration-150 hover:bg-raised active:scale-[0.96]"
          >
            <KeyRound className="h-[17px] w-[17px]" strokeWidth={1.5} />
            {hasAccess && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-positive ring-2 ring-white" />
            )}
          </button>
        </div>
      </header>

      {/* Editorial mixed-tone hero headline (echoing Nicassa's calm rhythm) */}
      <section className="space-y-4">
        <h1 className="text-[32px] font-medium leading-[1.08] tracking-[-0.025em] text-ink sm:text-[36px] xl:text-[30px]">
          <span className="text-ink">Quiet presence </span>
          <span className="text-ink-muted">in wild places </span>
          <span className="text-ink">with Ejaz Khan</span>
        </h1>
        <p className="max-w-[34ch] text-[14px] leading-[1.45] text-ink-secondary">
          Limited-edition wildlife prints created with the light, gesture, and stillness of editorial portraiture
        </p>
        <div className="flex items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onOpenSchedule}
            className="focus-ring hairline-border flex h-11 flex-1 items-center justify-center rounded-full bg-surface px-4 text-[14px] font-medium text-ink transition-[background-color,transform] duration-150 hover:bg-raised active:scale-[0.98]"
          >
            Schedule visit
          </button>
          <button
            type="button"
            onClick={() => onOpenPreview(featured)}
            className="focus-ring flex h-11 flex-1 items-center justify-center rounded-full bg-accent px-4 text-[14px] font-medium text-white transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98]"
          >
            Preview wall
          </button>
        </div>
      </section>

      {/* Featured edition card (mirrors Nicassa's Active Project hero card) */}
      <section aria-labelledby="featured-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="featured-heading" className="text-[16px] font-medium text-ink">
            Featured edition
          </h2>
          <button
            type="button"
            onClick={onOpenGallery}
            aria-label="View all editions"
            className="focus-ring hairline-border flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-secondary transition-colors duration-150 hover:bg-raised hover:text-ink"
          >
            <MoreHorizontal className="h-[17px] w-[17px]" strokeWidth={1.5} />
          </button>
        </div>

        <article className="hairline-border overflow-hidden rounded-[20px] bg-surface p-3 shadow-[0_1px_2px_rgba(31,27,22,0.04)]">
          <button
            type="button"
            onClick={() => onSelectArtwork(featured)}
            className="focus-ring group block w-full overflow-hidden rounded-[12px] text-left"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#1e1c1a]">
              <img
                src={featured.image}
                alt={`${featured.title} — ${featured.subtitle}`}
                className="h-full w-full object-cover object-center transition-opacity duration-300 group-hover:opacity-95"
              />
              <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-medium text-ink backdrop-blur-sm">
                {featured.collectionLabel}
              </span>
            </div>
          </button>

          <div className="mt-3 space-y-3 px-1 pb-1">
            <div className="flex items-start justify-between gap-3">
              <div>
                <button
                  type="button"
                  onClick={() => onSelectArtwork(featured)}
                  className="focus-ring inline-flex items-center gap-1 rounded text-[16px] font-medium text-ink hover:text-accent"
                >
                  {featured.title}
                  <ArrowUpRight className="h-4 w-4 text-ink-muted" strokeWidth={1.5} />
                </button>
                <p className="text-[13px] text-ink-secondary">
                  {featured.subtitle} · {featured.location}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-raised px-2.5 py-1 font-mono text-[12px] font-medium tabular-nums text-ink">
                Ed. {featured.editionTotal}
              </span>
            </div>

            <EditionRule
              ratio={claimed / featured.editionTotal}
              labelLeft={`${featured.editionRemaining} of ${featured.editionTotal} available`}
              labelRight={`${featured.year}`}
            />
          </div>
        </article>
      </section>

      {/* Curated collections horizontal peek carousel */}
      <section aria-labelledby="collections-heading" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 id="collections-heading" className="text-[16px] font-medium text-ink">
            Browse collections
          </h2>
          <button
            type="button"
            onClick={onOpenGallery}
            aria-label="Filter collections"
            className="focus-ring hairline-border flex h-9 w-9 items-center justify-center rounded-full bg-surface text-ink-secondary transition-colors duration-150 hover:bg-raised hover:text-ink"
          >
            <SlidersHorizontal className="h-4 w-4" strokeWidth={1.5} />
          </button>
        </div>

        <div className="no-scrollbar -mx-4 flex scroll-px-4 snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 pt-0.5 sm:-mx-5 sm:scroll-px-5 sm:px-5 xl:-mx-5 xl:scroll-px-5 xl:px-5">
          {COLLECTIONS.map((col) => (
            <button
              key={col.id}
              type="button"
              onClick={() => onOpenCollection(col.id)}
              className="focus-ring hairline-border group relative aspect-square w-[148px] shrink-0 snap-start overflow-hidden rounded-[18px] bg-surface text-left transition-colors duration-150 sm:w-[164px]"
            >
              <img
                src={col.image}
                alt={col.label}
                className="h-full w-full object-cover object-center transition-opacity duration-200 group-hover:opacity-90"
              />
              <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#1f1b16]/70 via-[#1f1b16]/25 to-transparent" />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-1 text-[12px] font-medium text-ink">
                {col.label}
              </span>
              <span className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[12px] text-white/95">
                <span className="truncate">{col.tagline}</span>
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Quiet collector note */}
      <section className="hairline-border rounded-[18px] bg-surface-soft p-4">
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-[14px] font-medium text-ink">Collector access</h3>
            <p className="text-[13px] leading-[1.45] text-ink-secondary">
              {hasAccess
                ? 'Private edition pricing is unlocked for your session'
                : 'Request private pricing for signed museum editions'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAccess}
            className="focus-ring shrink-0 rounded-full bg-raised px-3.5 py-2 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-[#e4ddd1]"
          >
            {hasAccess ? 'Manage' : 'Request'}
          </button>
        </div>
      </section>
    </div>
  )
}
