import { Home, Grid3X3, Frame, BookOpen, User } from 'lucide-react'

export type TabId = 'home' | 'gallery' | 'preview' | 'journal' | 'studio'

interface BottomDockProps {
  activeTab: TabId
  onChange: (tab: TabId) => void
  savedCount: number
}

const ITEMS: { id: TabId; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'gallery', label: 'Gallery', icon: Grid3X3 },
  { id: 'preview', label: 'Preview', icon: Frame },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'studio', label: 'Studio', icon: User },
]

export function BottomDock({ activeTab, onChange, savedCount }: BottomDockProps) {
  return (
    <nav
      aria-label="Primary navigation"
      className="pointer-events-auto flex w-full max-w-[390px] items-center justify-between rounded-full border border-[#1f1b16]/10 bg-white/95 p-1.5 shadow-[0_8px_24px_-6px_rgba(31,27,22,0.14)] backdrop-blur-md"
    >
      {ITEMS.map((item) => {
        const Icon = item.icon
        const isActive = activeTab === item.id
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            aria-current={isActive ? 'page' : undefined}
            className={[
              'focus-ring relative flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full py-1.5 text-[11px] font-medium transition-[background-color,color,transform] duration-150 active:scale-[0.97]',
              isActive
                ? 'bg-accent-soft text-accent'
                : 'text-ink-muted hover:text-ink',
            ].join(' ')}
          >
            <span className="relative flex h-5 w-5 items-center justify-center">
              <Icon className="h-[18px] w-[18px]" strokeWidth={isActive ? 1.85 : 1.5} />
              {item.id === 'studio' && savedCount > 0 && (
                <span
                  aria-label={`${savedCount} saved prints`}
                  className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-accent ring-2 ring-white"
                />
              )}
            </span>
            <span className="leading-tight">{item.label}</span>
          </button>
        )
      })}
    </nav>
  )
}
