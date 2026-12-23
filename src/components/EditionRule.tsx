interface EditionRuleProps {
  /** Fraction between 0 and 1 */
  ratio: number
  labelLeft: string
  labelRight: string
  accentKnob?: boolean
}

export function EditionRule({
  ratio,
  labelLeft,
  labelRight,
  accentKnob = false,
}: EditionRuleProps) {
  const clamped = Math.max(0.04, Math.min(1, ratio))
  const pct = `${Math.round(clamped * 100)}%`

  return (
    <div className="w-full">
      <div className="relative flex h-4 items-center">
        <div className="h-[2px] w-full rounded-full bg-raised" />
        <div
          className="absolute left-0 h-[2px] rounded-full bg-ink transition-[width] duration-300"
          style={{ width: pct, transitionTimingFunction: 'var(--ease-ui)' }}
        />
        <span
          className={[
            'absolute h-2.5 w-2.5 -translate-x-1/2 rounded-full border-[1.75px] bg-white transition-[left] duration-300',
            accentKnob ? 'border-accent' : 'border-ink',
          ].join(' ')}
          style={{ left: pct, transitionTimingFunction: 'var(--ease-ui)' }}
        />
      </div>
      <div className="mt-1 flex items-center justify-between text-[12px] text-ink-muted">
        <span>{labelLeft}</span>
        <span className="font-mono tabular-nums text-ink-secondary">{labelRight}</span>
      </div>
    </div>
  )
}
