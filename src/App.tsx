import { useEffect, useRef, useState } from 'react'
import { ARTWORKS, type Artwork, type CollectionId } from './data/catalog'
import { AppShell } from './components/AppShell'
import { BottomDock, type TabId } from './components/BottomDock'
import { AccessModal } from './components/AccessModal'
import { ARWallModal, type FrameStyle } from './components/ARWallModal'
import { HomeScreen } from './screens/HomeScreen'
import { GalleryScreen } from './screens/GalleryScreen'
import { PreviewScreen } from './screens/PreviewScreen'
import { JournalScreen } from './screens/JournalScreen'
import { StudioScreen } from './screens/StudioScreen'
import { ArtworkDetailScreen } from './screens/ArtworkDetailScreen'
import { ScheduleVisitScreen } from './screens/ScheduleVisitScreen'

const STORAGE_SAVED_KEY = 'ekp_saved_prints_v1'
const STORAGE_ACCESS_KEY = 'ekp_collector_access_v1'

type SubView =
  | { type: 'none' }
  | { type: 'artwork'; artwork: Artwork }
  | { type: 'schedule' }

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('home')
  const [activeCollection, setActiveCollection] = useState<CollectionId>('all')
  const [previewArtwork, setPreviewArtwork] = useState<Artwork>(ARTWORKS[0])
  const [subView, setSubView] = useState<SubView>({ type: 'none' })
  const [accessModalOpen, setAccessModalOpen] = useState(false)
  const [arState, setArState] = useState<{
    artwork: Artwork
    sizeIndex: number
    frameStyle: FrameStyle
  } | null>(null)

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_SAVED_KEY)
      return raw ? (JSON.parse(raw) as string[]) : ['integrity']
    } catch {
      return ['integrity']
    }
  })

  const [hasAccess, setHasAccess] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_ACCESS_KEY) === 'true'
    } catch {
      return false
    }
  })

  const scrollRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds))
    } catch {
      // ignore storage quota errors
    }
  }, [savedIds])

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ACCESS_KEY, String(hasAccess))
    } catch {
      // ignore storage quota errors
    }
  }, [hasAccess])

  const scrollToTop = () => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  const handleTabChange = (tab: TabId) => {
    setSubView({ type: 'none' })
    setActiveTab(tab)
    scrollToTop()
  }

  const handleToggleSave = (id: string) => {
    setSavedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }

  const handleSelectArtwork = (artwork: Artwork) => {
    setSubView({ type: 'artwork', artwork })
    scrollToTop()
  }

  const handleOpenPreview = (artwork: Artwork) => {
    setPreviewArtwork(artwork)
    setSubView({ type: 'none' })
    setActiveTab('preview')
    scrollToTop()
  }

  const handleOpenCollection = (collection: CollectionId) => {
    setActiveCollection(collection)
    setSubView({ type: 'none' })
    setActiveTab('gallery')
    scrollToTop()
  }

  const handleOpenSchedule = () => {
    setSubView({ type: 'schedule' })
    scrollToTop()
  }

  const handleOpenAR = (
    artwork: Artwork,
    sizeIndex: number,
    materialId: 'metallic' | 'plexiglass',
  ) => {
    setArState({
      artwork,
      sizeIndex,
      frameStyle: materialId === 'plexiglass' ? 'plexiglass' : 'mat',
    })
  }

  const renderContent = () => {
    if (subView.type === 'artwork') {
      return (
        <ArtworkDetailScreen
          artwork={subView.artwork}
          isSaved={savedIds.includes(subView.artwork.id)}
          hasAccess={hasAccess}
          onBack={() => {
            setSubView({ type: 'none' })
            scrollToTop()
          }}
          onToggleSave={() => handleToggleSave(subView.artwork.id)}
          onOpenPreview={handleOpenPreview}
          onOpenAR={handleOpenAR}
          onOpenAccess={() => setAccessModalOpen(true)}
        />
      )
    }

    if (subView.type === 'schedule') {
      return (
        <ScheduleVisitScreen
          onBack={() => {
            setSubView({ type: 'none' })
            scrollToTop()
          }}
        />
      )
    }

    switch (activeTab) {
      case 'home':
        return (
          <HomeScreen
            savedIds={savedIds}
            hasAccess={hasAccess}
            onSelectArtwork={handleSelectArtwork}
            onOpenCollection={handleOpenCollection}
            onOpenSchedule={handleOpenSchedule}
            onOpenAccess={() => setAccessModalOpen(true)}
            onOpenGallery={() => handleTabChange('gallery')}
            onOpenPreview={handleOpenPreview}
          />
        )
      case 'gallery':
        return (
          <GalleryScreen
            activeCollection={activeCollection}
            onCollectionChange={setActiveCollection}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onSelectArtwork={handleSelectArtwork}
            onOpenPreview={handleOpenPreview}
          />
        )
      case 'preview':
        return (
          <PreviewScreen
            selectedArtwork={previewArtwork}
            onSelectArtwork={setPreviewArtwork}
            onOpenSchedule={handleOpenSchedule}
            onOpenAR={handleOpenAR}
            hasAccess={hasAccess}
            onOpenAccess={() => setAccessModalOpen(true)}
          />
        )
      case 'journal':
        return <JournalScreen />
      case 'studio':
        return (
          <StudioScreen
            savedIds={savedIds}
            hasAccess={hasAccess}
            onSelectArtwork={handleSelectArtwork}
            onOpenSchedule={handleOpenSchedule}
            onOpenAccess={() => setAccessModalOpen(true)}
          />
        )
    }
  }

  return (
    <AppShell
      scrollContainerRef={scrollRef}
      dock={
        <BottomDock
          activeTab={activeTab}
          onChange={handleTabChange}
          savedCount={savedIds.length}
        />
      }
      overlay={
        <>
          {accessModalOpen && (
            <AccessModal
              hasAccess={hasAccess}
              onClose={() => setAccessModalOpen(false)}
              onUnlock={() => setHasAccess(true)}
              onLock={() => setHasAccess(false)}
            />
          )}
          {arState && (
            <ARWallModal
              artwork={arState.artwork}
              initialSizeIndex={arState.sizeIndex}
              initialFrameStyle={arState.frameStyle}
              onClose={() => setArState(null)}
            />
          )}
        </>
      }
    >
      {renderContent()}
    </AppShell>
  )
}

export default App
