import { ArrowLeft } from 'lucide-react'
import type { ReactNode } from 'react'

interface SubHeaderProps {
  title: string
  subtitle?: string
  onBack: () => void
  rightAction?: ReactNode
}

export function SubHeader({ title, subtitle, onBack, rightAction }: SubHeaderProps) {
  return (
    <header className="sticky top-0 z-20 -mx-4 mb-4 flex items-center justify-between bg-canvas/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-5 lg:px-5">
      <button
        type="button"
        onClick={onBack}
        aria-label="Go back"
        className="focus-ring hairline-border flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink transition-[background-color,transform] duration-150 hover:bg-raised active:scale-[0.96]"
      >
        <ArrowLeft className="h-[18px] w-[18px]" strokeWidth={1.5} />
      </button>

      <div className="min-w-0 px-3 text-center">
        <h1 className="truncate text-[15px] font-medium text-ink">{title}</h1>
        {subtitle && (
          <p className="truncate text-[12px] text-ink-muted">{subtitle}</p>
        )}
      </div>

      <div className="flex h-10 w-10 shrink-0 items-center justify-center">
        {rightAction}
      </div>
    </header>
  )
}
