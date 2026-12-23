import type { ReactNode } from 'react'
import { Wifi, Battery, Signal } from 'lucide-react'

interface AppShellProps {
  children: ReactNode
  dock: ReactNode
  scrollContainerRef: React.RefObject<HTMLDivElement | null>
  /** Optional modal overlay rendered inside the app viewport */
  overlay?: ReactNode
}

export function AppShell({ children, dock, scrollContainerRef, overlay }: AppShellProps) {
  return (
    <div className="min-h-dvh w-full bg-canvas lg:flex lg:items-center lg:justify-center lg:bg-backdrop lg:p-5">
      {/* Desktop phone frame (>= 1024px); native full-width on mobile & tablet */}
      <div
        className={[
          'relative flex min-h-dvh w-full flex-col bg-canvas',
          'lg:h-[min(852px,calc(100dvh-40px))] lg:min-h-0 lg:w-[398px] lg:overflow-hidden',
          'lg:rounded-[48px] lg:border-[8px] lg:border-[#1E1C1A]',
          'lg:shadow-[0_24px_60px_-16px_rgba(31,27,22,0.28),0_2px_6px_rgba(31,27,22,0.12)]',
        ].join(' ')}
      >
        {/* Status bar — desktop mockup frame only */}
        <div
          aria-hidden="true"
          className="hidden h-11 shrink-0 select-none items-center justify-between bg-canvas px-7 pt-1 text-[12px] font-medium text-ink lg:flex"
        >
          <span className="tabular-nums tracking-tight">9:41</span>
          {/* Dynamic Island */}
          <div className="h-[26px] w-[104px] rounded-full bg-[#141312]" />
          <div className="flex items-center gap-1.5 text-ink">
            <Signal className="h-3.5 w-3.5" strokeWidth={2} />
            <Wifi className="h-3.5 w-3.5" strokeWidth={2} />
            <Battery className="h-4 w-4" strokeWidth={1.75} />
          </div>
        </div>

        {/* Scrollable app content */}
        <main
          ref={scrollContainerRef}
          className="no-scrollbar flex-1 overflow-y-auto overflow-x-hidden pb-28 lg:pb-24"
        >
          <div className="mx-auto w-full max-w-2xl px-4 pt-3 sm:px-6 lg:max-w-none lg:px-5 lg:pt-1">
            {children}
          </div>
        </main>

        {/* Floating bottom navigation pill dock */}
        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(14px,env(safe-area-inset-bottom))] lg:absolute lg:px-3.5 lg:pb-3.5">
          {dock}
        </div>

        {/* In-frame modal/sheet overlay */}
        {overlay}
      </div>
    </div>
  )
}
