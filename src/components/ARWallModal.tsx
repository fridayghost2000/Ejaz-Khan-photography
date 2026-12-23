import { useEffect, useRef, useState } from 'react'
import {
  Box,
  Camera,
  Check,
  Download,
  Loader2,
  RotateCcw,
  Upload,
  X,
} from 'lucide-react'
import { PRINT_SIZES, type Artwork } from '../data/catalog'
import {
  generateFramedArtworkAssets,
  type FrameStyle,
  type GeneratedARAssets,
} from '../utils/arFrameGenerator'
import type { ModelViewerElement } from '../types/model-viewer'

export type { FrameStyle }

interface ARWallModalProps {
  artwork: Artwork
  initialSizeIndex?: number
  initialFrameStyle?: FrameStyle
  onClose: () => void
}

type ModalTab = 'ar3d' | 'photo'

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
  const [activeTab, setActiveTab] = useState<ModalTab>('ar3d')
  const [sizeIndex, setSizeIndex] = useState(initialSizeIndex)
  const [frameStyle, setFrameStyle] = useState<FrameStyle>(initialFrameStyle)

  // 3D / Wall-Locked AR state
  const [arReady, setArReady] = useState(false)
  const [arAssets, setArAssets] = useState<GeneratedARAssets | null>(null)
  const [arLoading, setArLoading] = useState(true)
  const [arError, setArError] = useState<string | null>(null)
  const [arHint, setArHint] = useState<string | null>(null)
  const modelViewerRef = useRef<ModelViewerElement | null>(null)

  // Wall photo overlay state
  const [roomPhotoUrl, setRoomPhotoUrl] = useState<string | null>(null)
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
  // Real public HTTPS URL required by Android Google Scene Viewer (blob: URLs are rejected)
  const staticGlbUrl = `${window.location.origin}/ar/${artwork.id}.glb`

  // Lazy-load <model-viewer> custom element only when modal opens
  useEffect(() => {
    let mounted = true
    import('@google/model-viewer')
      .then(() => {
        if (mounted) setArReady(true)
      })
      .catch(() => {
        if (mounted) setArError('3D viewer failed to load. Switch to Wall photo tab.')
      })
    return () => {
      mounted = false
    }
  }, [])

  // Dynamically generate real-world-scaled .glb + .usdz whenever artwork/size/frame changes
  useEffect(() => {
    if (activeTab !== 'ar3d') return
    let cancelled = false
    let localAssets: GeneratedARAssets | null = null

    setArLoading(true)
    setArError(null)
    setArHint(null)

    generateFramedArtworkAssets(artwork.image, currentSize, frameStyle)
      .then((assets) => {
        if (cancelled) {
          assets.dispose()
          return
        }
        localAssets = assets
        setArAssets((prev) => {
          prev?.dispose()
          return assets
        })
        setArLoading(false)
      })
      .catch(() => {
        if (!cancelled) {
          setArError('Could not prepare 3D frame. Try the Wall photo tab instead.')
          setArLoading(false)
        }
      })

    return () => {
      cancelled = true
      if (localAssets) {
        // disposed when replaced or unmounted
      }
    }
  }, [activeTab, artwork.image, currentSize, frameStyle])

  // Clean up blob URLs on unmount
  useEffect(() => {
    return () => {
      arAssets?.dispose()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    return () => {
      if (roomPhotoUrl) {
        URL.revokeObjectURL(roomPhotoUrl)
      }
    }
  }, [roomPhotoUrl])

  const handleLaunchAR = async () => {
    setArHint(null)
    const mv = modelViewerRef.current
    const ua = navigator.userAgent || ''
    const isAndroid = /Android/i.test(ua)
    const isIOS = /iPhone|iPad|iPod/i.test(ua)

    // 1. Try model-viewer's native AR launcher directly (don't gate solely on canActivateAR)
    if (mv && typeof mv.activateAR === 'function' && mv.canActivateAR) {
      try {
        await mv.activateAR()
        return
      } catch {
        // fall through to platform-native launcher
      }
    }

    // 2. Android direct Google Scene Viewer intent (works with real public HTTPS GLB URL)
    if (isAndroid) {
      const encodedFile = encodeURIComponent(staticGlbUrl)
      const encodedTitle = encodeURIComponent(`${artwork.title} — ${currentSize.label}`)
      const sceneViewerUrl = `intent://arvr.google.com/scene-viewer/1.0?file=${encodedFile}&mode=ar_preferred&enable_vertical_placement=true&title=${encodedTitle}#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;end;`
      window.location.href = sceneViewerUrl
      setArHint(
        'If AR did not open, ensure Google Play Services for AR is installed on your phone, or use the Wall photo tab.',
      )
      return
    }

    // 3. iOS direct AR Quick Look anchor fallback
    if (isIOS && arAssets?.usdzUrl) {
      const a = document.createElement('a')
      a.setAttribute('rel', 'ar')
      a.setAttribute('href', arAssets.usdzUrl)
      const img = document.createElement('img')
      a.appendChild(img)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      return
    }

    // 4. Desktop / non-AR fallback
    setArHint(
      'Wall-locked AR opens on iPhone Safari or ARCore Android over HTTPS. Use Wall photo on this device.',
    )
  }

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
    setActiveTab('photo')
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

    const img = photoImgRef.current
    if (img.naturalWidth > 0 && img.naturalHeight > 0) {
      const scale = Math.max(rect.width / img.naturalWidth, rect.height / img.naturalHeight)
      const drawW = img.naturalWidth * scale
      const drawH = img.naturalHeight * scale
      const dx = (rect.width - drawW) / 2
      const dy = (rect.height - drawH) / 2
      ctx.drawImage(img, dx, dy, drawW, drawH)
    }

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
      <div className="z-30 flex flex-col gap-2.5 bg-[#141210]/95 px-4 pb-3 pt-[max(14px,env(safe-area-inset-top))] xl:pt-12">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0 pr-2">
            <p className="truncate text-[14px] font-medium text-white">
              {artwork.title}
            </p>
            <p className="font-mono text-[11px] tabular-nums text-white/70">
              {currentSize.label} · True scale
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {activeTab === 'photo' && roomPhotoUrl && (
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset position"
                className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
              >
                <RotateCcw className="h-4 w-4" strokeWidth={1.6} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close AR preview"
              className="focus-ring flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition-colors hover:bg-white/25"
            >
              <X className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Mode switcher: 3D Wall-Locked AR vs Wall Photo fallback */}
        <div className="grid grid-cols-2 gap-1 rounded-full bg-white/10 p-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab('ar3d')
              setArHint(null)
            }}
            className={[
              'focus-ring inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[12px] font-medium transition-colors',
              activeTab === 'ar3d'
                ? 'bg-white text-[#1f1b16]'
                : 'text-white/75 hover:text-white',
            ].join(' ')}
          >
            <Box className="h-3.5 w-3.5" strokeWidth={1.65} />
            3D / Wall AR
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('photo')}
            className={[
              'focus-ring inline-flex items-center justify-center gap-1.5 rounded-full py-1.5 text-[12px] font-medium transition-colors',
              activeTab === 'photo'
                ? 'bg-white text-[#1f1b16]'
                : 'text-white/75 hover:text-white',
            ].join(' ')}
          >
            <Camera className="h-3.5 w-3.5" strokeWidth={1.65} />
            Wall photo
          </button>
        </div>
      </div>

      {/* Stage Area */}
      {activeTab === 'ar3d' ? (
        <div className="relative flex flex-1 flex-col bg-[#1d1a17]">
          <div className="relative flex flex-1 items-center justify-center overflow-hidden">
            {arLoading || !arReady ? (
              <div className="flex flex-col items-center gap-2.5 text-white/75">
                <Loader2 className="h-6 w-6 animate-spin" strokeWidth={1.6} />
                <p className="text-[13px]">Preparing 3D frame...</p>
              </div>
            ) : arError ? (
              <div className="max-w-[280px] space-y-3 px-6 text-center">
                <p className="text-[13px] leading-[1.45] text-[#f3d1c4]">{arError}</p>
                <button
                  type="button"
                  onClick={() => setActiveTab('photo')}
                  className="focus-ring rounded-full bg-white/15 px-4 py-2 text-[13px] font-medium text-white hover:bg-white/25"
                >
                  Use wall photo
                </button>
              </div>
            ) : (
              <model-viewer
                ref={modelViewerRef}
                src={staticGlbUrl}
                ios-src={arAssets?.usdzUrl ?? undefined}
                alt={`${artwork.title} framed fine art print`}
                ar
                ar-placement="wall"
                ar-modes="scene-viewer webxr quick-look"
                ar-scale="auto"
                camera-controls
                touch-action="pan-y"
                shadow-intensity="0.85"
                shadow-softness="0.8"
                exposure="1.05"
                interaction-prompt="none"
                camera-orbit="8deg 86deg auto"
                bounds="tight"
                style={{ width: '100%', height: '100%', backgroundColor: '#1d1a17' }}
              />
            )}

            {/* Subtle interaction cue */}
            {!arLoading && !arError && arAssets && (
              <span className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-3 py-1 text-[11px] text-white/80 backdrop-blur-sm">
                Drag to rotate · Pinch to zoom
              </span>
            )}
          </div>

          {/* Bottom AR Controls */}
          <div className="z-30 space-y-3 bg-[#141210]/95 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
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

            {arHint && (
              <p className="rounded-[12px] bg-white/10 px-3 py-2 text-[12px] leading-[1.4] text-[#f3d1c4]">
                {arHint}
              </p>
            )}

            <button
              type="button"
              disabled={!arReady}
              onClick={handleLaunchAR}
              className="focus-ring flex h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-4 text-[14px] font-medium text-white transition-colors hover:bg-accent-hover disabled:opacity-50"
            >
              <Camera className="h-4 w-4" strokeWidth={1.7} />
              View on your wall (AR)
            </button>
          </div>
        </div>
      ) : !roomPhotoUrl ? (
        <div className="flex flex-1 flex-col items-center justify-center px-6 py-12 text-center">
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
            Place on a wall photo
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

          {/* Bottom Wall Photo controls */}
          <div className="z-30 space-y-3 bg-[#141210]/95 px-4 pb-[max(16px,env(safe-area-inset-bottom))] pt-3">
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
