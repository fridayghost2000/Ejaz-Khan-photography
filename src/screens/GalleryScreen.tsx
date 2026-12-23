import { useMemo, useState } from 'react'
import { Search, Bookmark, ArrowRight, X } from 'lucide-react'
import { ARTWORKS, type Artwork, type CollectionId } from '../data/catalog'

interface GalleryScreenProps {
  activeCollection: CollectionId
  onCollectionChange: (id: CollectionId) => void
  savedIds: string[]
  onToggleSave: (id: string) => void
  onSelectArtwork: (artwork: Artwork) => void
  onOpenPreview: (artwork: Artwork) => void
}

const FILTER_PILLS: { id: CollectionId; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'horses', label: 'Horses' },
  { id: 'wolves', label: 'Arctic wolves' },
  { id: 'new', label: 'New releases' },
  { id: 'quiet-presence', label: 'Quiet presence' },
  { id: 'fluid-motion', label: 'Fluid motion' },
  { id: 'big-cats', label: 'Big cats' },
]

export function GalleryScreen({
  activeCollection,
  onCollectionChange,
  savedIds,
  onToggleSave,
  onSelectArtwork,
  onOpenPreview,
}: GalleryScreenProps) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ARTWORKS.filter((art) => {
      const matchesCollection =
        activeCollection === 'all' ||
        art.collection === activeCollection ||
        art.secondaryTags.includes(activeCollection)
      if (!matchesCollection) return false
      if (!q) return true
      return (
        art.title.toLowerCase().includes(q) ||
        art.subtitle.toLowerCase().includes(q) ||
        art.collectionLabel.toLowerCase().includes(q) ||
        art.location.toLowerCase().includes(q)
      )
    })
  }, [activeCollection, query])

  const featuredCard = filtered[0]
  const restCards = filtered.slice(1)

  return (
    <div className="animate-rise space-y-5 pb-4">
      <header className="pt-1">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-ink">
          Wildlife gallery
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-secondary">
          Signed limited editions across 4 museum sizes
        </p>
      </header>

      {/* Search bar */}
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-ink-muted"
          strokeWidth={1.5}
        />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search series, animals, titles"
          aria-label="Search artworks"
          className="focus-ring hairline-border h-11 w-full rounded-full bg-surface pl-10 pr-10 text-[14px] text-ink placeholder:text-ink-muted"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="focus-ring absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink-muted hover:bg-raised hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {/* Category filter pills */}
      <div className="no-scrollbar -mx-4 flex scroll-px-4 gap-2 overflow-x-auto px-4 sm:-mx-5 sm:scroll-px-5 sm:px-5 xl:-mx-5 xl:scroll-px-5 xl:px-5">
        {FILTER_PILLS.map((pill) => {
          const isActive = activeCollection === pill.id
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => onCollectionChange(pill.id)}
              className={[
                'focus-ring shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-150',
                isActive
                  ? 'bg-ink text-white'
                  : 'hairline-border bg-surface text-ink-secondary hover:bg-raised hover:text-ink',
              ].join(' ')}
            >
              {pill.label}
            </button>
          )
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="hairline-border rounded-[20px] bg-surface p-8 text-center">
          <p className="text-[15px] font-medium text-ink">No matching works</p>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Try clearing your search or choosing another series
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              onCollectionChange('all')
            }}
            className="focus-ring mt-4 rounded-full bg-raised px-4 py-2 text-[13px] font-medium text-ink hover:bg-[#e4ddd1]"
          >
            Show all works
          </button>
        </div>
      ) : (
        <>
          {/* Featured vertical artwork card */}
          {featuredCard && (
            <section className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="text-[14px] font-medium text-ink-secondary">
                  {activeCollection === 'all' ? 'Highlighted print' : 'Top in series'}
                </h2>
                <span className="font-mono text-[12px] tabular-nums text-ink-muted">
                  {filtered.length} {filtered.length === 1 ? 'work' : 'works'}
                </span>
              </div>

              <article className="hairline-border overflow-hidden rounded-[20px] bg-surface p-3 shadow-[0_1px_2px_rgba(31,27,22,0.04)]">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[12px] bg-[#1e1c1a]">
                  <button
                    type="button"
                    onClick={() => onSelectArtwork(featuredCard)}
                    className="focus-ring block h-full w-full"
                  >
                    <img
                      src={featuredCard.image}
                      alt={featuredCard.title}
                      className="h-full w-full object-cover object-center"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleSave(featuredCard.id)}
                    aria-label={savedIds.includes(featuredCard.id) ? 'Remove from saved' : 'Save print'}
                    className="focus-ring absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-ink backdrop-blur-sm transition-transform duration-150 active:scale-95"
                  >
                    <Bookmark
                      className={[
                        'h-4 w-4',
                        savedIds.includes(featuredCard.id) ? 'fill-accent text-accent' : 'text-ink',
                      ].join(' ')}
                      strokeWidth={1.6}
                    />
                  </button>
                </div>

                <div className="mt-3 space-y-3 px-1 pb-1">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-[17px] font-medium text-ink">{featuredCard.title}</h3>
                      <p className="text-[13px] text-ink-secondary">
                        {featuredCard.subtitle} · {featuredCard.location}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-raised px-2.5 py-1 font-mono text-[12px] tabular-nums text-ink">
                      {featuredCard.editionRemaining}/{featuredCard.editionTotal} left
                    </span>
                  </div>

                  <p className="text-[13px] leading-[1.45] text-ink-secondary">
                    {featuredCard.description}
                  </p>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => onOpenPreview(featuredCard)}
                      className="focus-ring flex h-10 flex-1 items-center justify-center rounded-full bg-accent px-4 text-[13px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover active:scale-[0.98]"
                    >
                      Preview on wall
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectArtwork(featuredCard)}
                      className="focus-ring hairline-border flex h-10 items-center justify-center rounded-full bg-surface px-4 text-[13px] font-medium text-ink hover:bg-raised"
                    >
                      Details
                    </button>
                  </div>
                </div>
              </article>
            </section>
          )}

          {/* Stacked horizontal edition list */}
          {restCards.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="text-[14px] font-medium text-ink-secondary">
                More editions
              </h2>
              <div className="space-y-3">
                {restCards.map((art) => {
                  const isSaved = savedIds.includes(art.id)
                  return (
                    <article
                      key={art.id}
                      className="hairline-border flex gap-3 rounded-[16px] bg-surface p-2.5 shadow-[0_1px_2px_rgba(31,27,22,0.03)]"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectArtwork(art)}
                        className="focus-ring h-24 w-24 shrink-0 overflow-hidden rounded-[10px] bg-[#1e1c1a]"
                      >
                        <img
                          src={art.image}
                          alt={art.title}
                          className="h-full w-full object-cover object-center"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-[11px] font-medium text-accent">
                              {art.collectionLabel}
                            </span>
                            <button
                              type="button"
                              onClick={() => onToggleSave(art.id)}
                              aria-label={isSaved ? 'Remove from saved' : 'Save print'}
                              className="focus-ring -mr-1 -mt-1 flex h-7 w-7 items-center justify-center rounded-full text-ink-muted hover:bg-raised hover:text-ink"
                            >
                              <Bookmark
                                className={[
                                  'h-3.5 w-3.5',
                                  isSaved ? 'fill-accent text-accent' : '',
                                ].join(' ')}
                                strokeWidth={1.6}
                              />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => onSelectArtwork(art)}
                            className="focus-ring block truncate text-left text-[15px] font-medium text-ink hover:text-accent"
                          >
                            {art.title}
                          </button>
                          <p className="truncate text-[12px] text-ink-secondary">
                            {art.subtitle}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-1">
                          <span className="font-mono text-[12px] tabular-nums text-ink-muted">
                            Ed. {art.editionRemaining}/{art.editionTotal}
                          </span>
                          <button
                            type="button"
                            onClick={() => onSelectArtwork(art)}
                            className="focus-ring inline-flex items-center gap-1 text-[12px] font-medium text-accent hover:text-accent-hover"
                          >
                            View
                            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  )
}
