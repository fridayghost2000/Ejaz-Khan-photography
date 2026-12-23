import { useState } from 'react'
import { ChevronDown, Award } from 'lucide-react'
import { COLLECTOR_FAQS, PRESS_ITEMS, STUDIO_INFO } from '../data/catalog'

type JournalFilter = 'all' | 'about' | 'faq' | 'press'

const FILTERS: { id: JournalFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'about', label: 'About' },
  { id: 'faq', label: 'Collector FAQ' },
  { id: 'press', label: 'Press' },
]

export function JournalScreen() {
  const [filter, setFilter] = useState<JournalFilter>('all')
  const [openFaqId, setOpenFaqId] = useState<string | null>(COLLECTOR_FAQS[0].id)

  const showAbout = filter === 'all' || filter === 'about'
  const showFaq = filter === 'all' || filter === 'faq'
  const showPress = filter === 'all' || filter === 'press'

  return (
    <div className="animate-rise space-y-5 pb-4">
      <header className="pt-1">
        <h1 className="text-[24px] font-medium tracking-[-0.02em] text-ink">
          Artist & journal
        </h1>
        <p className="mt-0.5 text-[13px] text-ink-secondary">
          Story, conservation mission, and collector guide
        </p>
      </header>

      <div className="no-scrollbar -mx-4 flex scroll-px-4 gap-2 overflow-x-auto px-4 sm:-mx-5 sm:scroll-px-5 sm:px-5 xl:-mx-5 xl:scroll-px-5 xl:px-5">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFilter(f.id)}
            className={[
              'focus-ring shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium transition-colors duration-150',
              filter === f.id
                ? 'bg-ink text-white'
                : 'hairline-border bg-surface text-ink-secondary hover:bg-raised hover:text-ink',
            ].join(' ')}
          >
            {f.label}
          </button>
        ))}
      </div>

      {showAbout && (
        <section className="space-y-3">
          <article className="hairline-border overflow-hidden rounded-[20px] bg-surface p-4 shadow-[0_1px_2px_rgba(31,27,22,0.04)]">
            <div className="flex items-center gap-3.5">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full bg-raised">
                <img
                  src={STUDIO_INFO.headshot}
                  alt={STUDIO_INFO.artistName}
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-accent">Fine art photographer</p>
                <h2 className="text-[18px] font-medium text-ink">
                  {STUDIO_INFO.artistName}
                </h2>
                <p className="text-[12px] text-ink-muted">New York City</p>
              </div>
            </div>

            <div className="mt-4 space-y-2.5 text-[13px] leading-[1.55] text-ink-secondary">
              <p>
                Born into a family of filmmakers in India, Ejaz Khan moved to New York
                and spent over three decades photographing couture fashion for global
                publications before solitude in Alaska shifted his focus to wildlife.
              </p>
              <p>
                Today he treats every wild encounter like a high-fashion portrait,
                directing mood, silence, and contrast to reveal the fragility and
                dignity of the natural world.
              </p>
            </div>
          </article>

          {/* Canada Post Arctic World Stamp recognition */}
          <div className="hairline-border flex items-start gap-3 rounded-[16px] bg-surface-soft p-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
              <Award className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <div>
              <h3 className="text-[14px] font-medium text-ink">
                Canada Post Arctic World Stamp
              </h3>
              <p className="mt-0.5 text-[12px] leading-[1.45] text-ink-secondary">
                Ejaz Khan’s Arctic wildlife photography was featured on a commemorative
                stamp celebrating life in the far north.
              </p>
            </div>
          </div>
        </section>
      )}

      {showFaq && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[16px] font-medium text-ink">Collector support</h2>
            <span className="font-mono text-[12px] tabular-nums text-ink-muted">
              {COLLECTOR_FAQS.length} topics
            </span>
          </div>

          <div className="hairline-border divide-y divide-[#1f1b16]/[0.08] overflow-hidden rounded-[18px] bg-surface">
            {COLLECTOR_FAQS.map((faq) => {
              const isOpen = openFaqId === faq.id
              return (
                <div key={faq.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                    className="focus-ring flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left transition-colors duration-150 hover:bg-surface-soft"
                  >
                    <span className="text-[14px] font-medium text-ink">{faq.question}</span>
                    <ChevronDown
                      className={[
                        'h-4 w-4 shrink-0 text-ink-muted transition-transform duration-200',
                        isOpen ? 'rotate-180 text-accent' : '',
                      ].join(' ')}
                      strokeWidth={1.6}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-[13px] leading-[1.5] text-ink-secondary">
                      {faq.answer}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>
      )}

      {showPress && (
        <section className="space-y-2.5">
          <h2 className="text-[16px] font-medium text-ink">Featured press</h2>
          <div className="hairline-border divide-y divide-[#1f1b16]/[0.08] overflow-hidden rounded-[18px] bg-surface">
            {PRESS_ITEMS.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-medium text-ink">{item.name}</p>
                  <p className="truncate text-[12px] text-ink-secondary">{item.note}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
