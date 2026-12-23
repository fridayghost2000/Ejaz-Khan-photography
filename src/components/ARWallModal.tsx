import { useEffect, useRef, useState } from 'react'
import {
  Camera,
  Check,
  Download,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import { PRINT_SIZES, type Artwork } from '../data/catalog'

export type FrameStyle = 'mat' | 'black' | 'plexiglass'

interface ARWallModalProps {
  artwork: Artwork
  initialSizeIndex?: number
  initialFrameStyle?: FrameStyle
  onClose: () => void
}

const FRAME_OPTIONS: { id: FrameStyle; label: string }[] = [
  { id: 'mat', label: 'Gallery mat' },
  { id: 'black', label: 'Slim black' },
  { id: 'plexiglass', label: 'Plexiglass' },
]

export function ARWallModal({
  artwork,
  initialSizeIndex = 2,
  initialFrameStyle = 'mat',
  onClose,
}: ARWallModalProps) {
  const [roomPhotoUrl, setRoomPhotoUrl] = useState<string | null>(null)
  const [sizeIndex, setSizeIndex] = useState(initialSizeIndex)
  const [frameStyle, setFrameStyle] = useState<FrameStyle>(initialFrameStyle)

  // Position (offset in px from stage center) & fine scale multiplier
  const [offset, setOffset] = useState({ x: 0, y: -24 })
  const [zoom, setZoom] = useState(1)
  const [snapshotSaved, setSnapshotSaved] = useState(false)

  const stageRef = useRef<HTMLDivElement | null>(null)
  const photoImgRef = useRef<HTMLImageElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const cameraInputRef = useRef<HTMLInputElement | null>(null)

  // Pointer drag + pinch state
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const dragOriginRef = useRef<{
    x: number
    y: number
    ox: number
    oy: number
    pinchDist: number | null
    startZoom: number
  } | null>(null)

  const currentSize = PRINT_SIZES[sizeIndex] ?? PRINT_SIZES[2]

  useEffect(() => {
    return () => {
      if (roomPhotoUrl) {
        URL.revokeObjectURL(roomPhotoUrl)
      }
    }
  }, [roomPhotoUrl])

  const handleUploadPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (roomPhotoUrl) {
      URL.revokeObjectURL(roomPhotoUrl)
    }
    const nextUrl = URL.createObjectURL(file)
    setRoomPhotoUrl(nextUrl)
    setOffset({ x: 0, y: -24 })
    setZoom(1)
    e.target.value = ''
  }

  const handleReset = () => {
    setOffset({ x: 0, y: -24 })
    setZoom(1)
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    const pts = Array.from(pointersRef.current.values())
    if (pts.length === 1) {
      dragOriginRef.current = {
        x: pts[0].x,
        y: pts[0].y,
        ox: offset.x,
        oy: offset.y,
        pinchDist: null,
        startZoom: zoom,
      }
    } else if (pts.length >= 2) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
      dragOriginRef.current = {
        x: (pts[0].x + pts[1].x) / 2,
        y: (pts[0].y + pts[1].y) / 2,
        ox: offset.x,
        oy: offset.y,
        pinchDist: dist,
        startZoom: zoom,
      }
    }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointersRef.current.has(e.pointerId)) return
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })

    const origin = dragOriginRef.current
    if (!origin) return

    const pts = Array.from(pointersRef.current.values())
    if (pts.length >= 2 && origin.pinchDist && origin.pinchDist > 10) {
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
      const nextZoom = Math.max(0.45, Math.min(1.6, origin.startZoom * (dist / origin.pinchDist)))
      setZoom(nextZoom)
      return
    }

    const dx = pts[0].x - origin.x
    const dy = pts[0].y - origin.y
    setOffset({ x: origin.ox + dx, y: origin.oy + dy })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    pointersRef.current.delete(e.pointerId)
    if (pointersRef.current.size === 0) {
      dragOriginRef.current = null
    }
  }

  const handleSaveSnapshot = async () => {
    const stage = stageRef.current
    if (!stage || !photoImgRef.current) return

    const rect = stage.getBoundingClientRect()
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(rect.width * dpr)
    canvas.height = Math.round(rect.height * dpr)
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.scale(dpr, dpr)
    ctx.fillStyle = '#181614'
    ctx.fillRect(0, 0, rect.width, rect.height)

    // Draw room photo with object-cover scaling
    const img = photoImgRef.current
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight)
      const drawW = img.naturalWidth * scale
      const drawH = img.naturalHeight * scale
      const dx = (rect.width - drawW) / 2
      const dy = (rect.height - drawH) / 2
      ctx.drawImage(img, dx, dy, drawW, drawH)
    }

    // Load artwork image for canvas composition
    const artImg = new Image()
    artImg.crossOrigin = 'anonymous'
    artImg.src = artwork.image
    await new Promise<void>((resolve) => {
      if (artImg.complete) return resolve()
      artImg.onload = () => resolve()
      artImg.onerror = () => resolve()
    })

    const baseWidthPct = currentSize.wallWidthPct / 100
    const frameW = rect.width * baseWidthPct * zoom
    const frameH = frameW * 0.75
    const pad = frameStyle === 'mat' ? 14 : frameStyle === 'black' ? 6 : 3
    const centerX = rect.width / 2 + offset.x
    const centerY = rect.height / 2 + offset.y
    const x = centerX - (frameW + pad * 2) / 2
    const y = centerY - (frameH + pad * 2) / 2

    ctx.save()
    ctx.shadowColor = 'rgba(0,0,0,0.45)'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 12
    ctx.fillStyle = frameStyle === 'black' ? '#1c1a18' : '#ffffff'
    ctx.fillRect(x, y, frameW + pad * 2, frameH + pad * 2)
    ctx.restore()

    if (artImg.naturalWidth > 0) {
      ctx.drawImage(artImg, x + pad, y + pad, frameW, frameH)
    }

    // Quiet dimension watermark at bottom-left
    ctx.fillStyle = 'rgba(20, 18, 16, 0.72)'
    const tag = `${artwork.title} · ${currentSize.label}`
    ctx.font = '500 12px "Geist", system-ui, sans-serif'
    const tw = ctx.measureText(tag).width + 20
    ctx.fillRect(14, rect.height - 42, tw, 26)
    ctx.fillStyle = '#f7f4ee'
    ctx.fillText(tag, 24, rect.height - 25)

    const link = document.createElement('a')
    link.download = `ejaz-khan-${artwork.id}-ar-preview.png`
    link.href = canvas.toDataURL('image/png')
    link.click()

    setSnapshotSaved(true)
    window.setTimeout(() => setSnapshotSaved(false), 2200)
  }

  const frameClasses =
    frameStyle === 'mat'
      ? 'bg-white p-3.5 shadow-[0_18px_40px_-8px_rgba(0,0,0,0.5)] ring-1 ring-[#1f1b16]/15'
      : frameStyle === 'black'
        ? 'bg-[#1c1a18] p-1.5 shadow-[0_18px_40px_-8px_rgba(0,0,0,0.55)] ring-1 ring-white/15'
        : 'bg-white/95 p-[3px] shadow-[0_14px_34px_-6px_rgba(0,0,0,0.45)] ring-1 ring-white/40'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`AR Wall Preview for ${artwork.title}`}
      className="fixed inset-0 z-50 flex flex-col bg-[#141210] text-[#f7f4ee] xl:absolute"
    >
      {/* Hidden file inputs for room photo upload & native camera capture */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadPhoto}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={handleUploadPhoto}
      />

      {/* Top translucent HUD */}
      <div className="absolute inset-x-0 top-0 z-30 flex items-center justify-between bg-gradient-to-b from-black/70 via-black/30 to-transparent px-4 pb-6 pt-[max(14px,env(safe-area-inset-top))] xl:pt-12">
        <div className="min-w-0 pr-3">
          <p className="truncate text-[14px] font-medium text-white">
            {artwork.title}
          </p>
          <p className="font-mono text-[11px] tabular-nums text-white/75">
            {roomPhotoUrl
              ? `${currentSize.label} · Drag or pinch`
              : 'AR Wall Preview'}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {roomPhotoUrl && (
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset position"
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
            >
              <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close AR preview"
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition-colors hover:bg-white/25"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {/* Stage area */}
      {!roomPhotoUrl ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-20 text-center">
          <div className="mb-6 w-full max-w-[240px] overflow-hidden bg-white p-2.5 shadow-[0_24px_50px_-12px_rgba(0,0,0,0.6)]">
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#1e1c1a]">
              <img
                src={artwork.image}
                alt={artwork.title}
                className="h-full w-full object-cover object-center"
              />
            </div>
          </div>

          <h2 className="text-[20px] font-medium text-white">
            View on your wall
          </h2>
          <p className="mt-1.5 max-w-[28ch] text-[13px] leading-[1.45] text-white/70">
            Take a photo of your wall or upload a room image to position {artwork.title}
          </p>

          <div className="mt-6 flex w-full max-w-[280px] flex-col gap-2.5">
            <button
              type="button"
              onClick={() => cameraInputRef.current?.click()}
              className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-[14px] font-medium text-white transition-colors hover:bg-accent-hover"
            >
              <Camera className="h-4 w-4" strokeWidth={1.7} />
              Take wall photo
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white/15 px-4 text-[14px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/25"
            >
              <Upload className="h-4 w-4" strokeWidth={1.6} />
              Upload room photo
            </button>
          </div>
        </div>
      ) : (
        <>
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="relative flex-1 touch-none select-none overflow-hidden bg-[#181614]"
          >
            <img
              ref={photoImgRef}
              src={roomPhotoUrl}
              alt="Uploaded room background"
              className="h-full w-full object-cover"
            />

            {/* Draggable framed artwork */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 cursor-grab active:cursor-grabbing"
              style={{
                width: `${currentSize.wallWidthPct}%`,
                transform: `translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: 'center center',
              }}
            >
              <div className={frameClasses}>
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#1e1c1a]">
                  <img
                    src={artwork.image}
                    alt={`${artwork.title} preview`}
                    className="h-full w-full object-cover object-center"
                    draggable={false}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bottom AR control HUD */}
          <div className="z-30 space-y-3 bg-[#141210]/90 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3 backdrop-blur-md">
            {/* Frame finish toggle */}
            <div className="grid grid-cols-3 gap-1.5">
              {FRAME_OPTIONS.map((opt) => {
                const active = frameStyle === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setFrameStyle(opt.id)}
                    className={[
                      'focus-ring rounded-full py-1.5 text-[12px] font-medium transition-colors',
                      active
                        ? 'bg-white text-[#1f1b16]'
                        : 'bg-white/10 text-white/80 hover:bg-white/20',
                    ].join(' ')}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>

            {/* Real print size presets */}
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
              {PRINT_SIZES.map((s, idx) => {
                const active = idx === sizeIndex
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSizeIndex(idx)}
                    className={[
                      'focus-ring shrink-0 rounded-full px-3 py-1.5 font-mono text-[11px] font-medium tabular-nums transition-colors',
                      active
                        ? 'bg-accent text-white'
                        : 'bg-white/10 text-white/80 hover:bg-white/20',
                    ].join(' ')}
                  >
                    {s.label}
                  </button>
                )
              })}
            </div>

            {/* Scale slider */}
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-white/65">Scale</span>
              <input
                type="range"
                min={0.45}
                max={1.6}
                step={0.05}
                value={zoom}
                onChange={(e) => setZoom(Number(e.target.value))}
                aria-label="Artwork scale"
                className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/25 accent-[#c05532]"
              />
              <span className="w-10 text-right font-mono text-[11px] tabular-nums text-white/85">
                {Math.round(zoom * 100)}%
              </span>
            </div>

            {/* Primary actions */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="focus-ring flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-full bg-white/15 px-3.5 text-[13px] font-medium text-white transition-colors hover:bg-white/25"
              >
                <Upload className="h-4 w-4" strokeWidth={1.6} />
                Change
              </button>

              <button
                type="button"
                onClick={handleSaveSnapshot}
                className="focus-ring flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-4 text-[13px] font-medium text-white transition-colors hover:bg-accent-hover"
              >
                {snapshotSaved ? (
                  <>
                    <Check className="h-4 w-4" strokeWidth={1.9} />
                    Snapshot saved
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4" strokeWidth={1.6} />
                    Save snapshot
                  </>
                )}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
