import { useState } from 'react'
import { Check, KeyRound, X } from 'lucide-react'
import { STUDIO_INFO } from '../data/catalog'

interface AccessModalProps {
  hasAccess: boolean
  onClose: () => void
  onUnlock: () => void
  onLock: () => void
}

export function AccessModal({
  hasAccess,
  onClose,
  onUnlock,
  onLock,
}: AccessModalProps) {
  const [mode, setMode] = useState<'request' | 'code'>('request')
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return
    setSent(true)
  }

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (code.trim().length < 3) return
    onUnlock()
    onClose()
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="access-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#1f1b16]/45 p-0 backdrop-blur-[2px] sm:items-center sm:p-4 xl:absolute"
      onClick={onClose}
    >
      <div
        className="animate-rise w-full max-w-md rounded-t-[24px] bg-surface p-5 pb-[max(20px,env(safe-area-inset-bottom))] shadow-[0_-10px_30px_rgba(31,27,22,0.16)] sm:rounded-[24px] sm:pb-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-soft text-accent">
              <KeyRound className="h-4 w-4" strokeWidth={1.6} />
            </span>
            <div>
              <h2 id="access-modal-title" className="text-[16px] font-medium text-ink">
                Collector access
              </h2>
              <p className="text-[12px] text-ink-muted">
                Private pricing for limited editions
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="focus-ring flex h-8 w-8 items-center justify-center rounded-full text-ink-muted hover:bg-raised hover:text-ink"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        {hasAccess ? (
          <div className="mt-5 space-y-4">
            <div className="flex items-center gap-2.5 rounded-[14px] bg-[#e6f2ec] p-3.5 text-[13px] font-medium text-positive">
              <Check className="h-4 w-4 shrink-0" strokeWidth={2} />
              Collector access is active on this device
            </div>
            <p className="text-[13px] leading-[1.5] text-ink-secondary">
              Contact {STUDIO_INFO.galleryEmail} for the current price list across all
              four archival sizes.
            </p>
            <button
              type="button"
              onClick={() => {
                onLock()
                onClose()
              }}
              className="focus-ring hairline-border h-11 w-full rounded-full bg-surface text-[14px] font-medium text-ink hover:bg-raised"
            >
              Sign out of access code
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            <div className="grid grid-cols-2 gap-1 rounded-full bg-raised p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('request')
                  setSent(false)
                }}
                className={[
                  'focus-ring rounded-full py-2 text-[13px] font-medium transition-colors duration-150',
                  mode === 'request'
                    ? 'bg-white text-ink shadow-[0_1px_2px_rgba(31,27,22,0.06)]'
                    : 'text-ink-secondary hover:text-ink',
                ].join(' ')}
              >
                Request access
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('code')
                  setSent(false)
                }}
                className={[
                  'focus-ring rounded-full py-2 text-[13px] font-medium transition-colors duration-150',
                  mode === 'code'
                    ? 'bg-white text-ink shadow-[0_1px_2px_rgba(31,27,22,0.06)]'
                    : 'text-ink-secondary hover:text-ink',
                ].join(' ')}
              >
                Have a code
              </button>
            </div>

            {mode === 'request' ? (
              sent ? (
                <div className="space-y-3 py-2 text-center">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                    <Check className="h-5 w-5" strokeWidth={1.8} />
                  </div>
                  <p className="text-[14px] font-medium text-ink">Request noted</p>
                  <p className="text-[13px] leading-[1.45] text-ink-secondary">
                    The gallery sends private collector codes from {STUDIO_INFO.galleryEmail}.
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="focus-ring h-10 w-full rounded-full bg-ink text-[13px] font-medium text-white"
                  >
                    Done
                  </button>
                </div>
              ) : (
                <form onSubmit={handleRequest} className="space-y-3">
                  <p className="text-[13px] leading-[1.45] text-ink-secondary">
                    Enter your email to receive private edition pricing and studio availability.
                  </p>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email address"
                    className="focus-ring hairline-border h-11 w-full rounded-full bg-surface-soft px-4 text-[14px] text-ink placeholder:text-ink-muted"
                  />
                  <button
                    type="submit"
                    className="focus-ring h-11 w-full rounded-full bg-accent text-[14px] font-medium text-white transition-colors duration-150 hover:bg-accent-hover"
                  >
                    Request collector code
                  </button>
                </form>
              )
            ) : (
              <form onSubmit={handleCodeSubmit} className="space-y-3">
                <p className="text-[13px] leading-[1.45] text-ink-secondary">
                  Enter the access code shared by our New York gallery team.
                </p>
                <input
                  type="text"
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Access code"
                  className="focus-ring hairline-border h-11 w-full rounded-full bg-surface-soft px-4 font-mono text-[14px] text-ink placeholder:font-sans placeholder:text-ink-muted"
                />
                <button
                  type="submit"
                  className="focus-ring h-11 w-full rounded-full bg-ink text-[14px] font-medium text-white transition-colors duration-150 hover:bg-[#352f27]"
                >
                  Unlock collector view
                </button>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
