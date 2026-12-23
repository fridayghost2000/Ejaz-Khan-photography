import type { DetailedHTMLProps, HTMLAttributes, RefObject } from 'react'

export interface ModelViewerElement extends HTMLElement {
  src?: string
  'ios-src'?: string
  alt?: string
  ar?: boolean
  'ar-modes'?: string
  'ar-placement'?: 'floor' | 'wall'
  'ar-scale'?: 'auto' | 'fixed'
  'camera-controls'?: boolean
  'touch-action'?: string
  'shadow-intensity'?: string
  'environment-image'?: string
  exposure?: string
  canActivateAR?: boolean
  activateAR?: () => Promise<void>
}

declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      'model-viewer': DetailedHTMLProps<
        HTMLAttributes<ModelViewerElement> & {
          src?: string
          'ios-src'?: string
          alt?: string
          ar?: boolean
          'ar-modes'?: string
          'ar-placement'?: 'floor' | 'wall'
          'ar-scale'?: 'auto' | 'fixed'
          'camera-controls'?: boolean
          'touch-action'?: string
          'shadow-intensity'?: string
          'shadow-softness'?: string
          'environment-image'?: string
          exposure?: string
          'disable-pan'?: boolean
          'camera-orbit'?: string
          'field-of-view'?: string
          'min-camera-orbit'?: string
          'max-camera-orbit'?: string
          'interaction-prompt'?: 'auto' | 'none'
          bounds?: 'tight' | 'legacy'
          loading?: 'auto' | 'lazy' | 'eager'
          ref?: RefObject<ModelViewerElement | null>
        },
        ModelViewerElement
      >
    }
  }
}

export {}
