import type { PrintSize } from '../data/catalog'

export type FrameStyle = 'mat' | 'black' | 'plexiglass'

export interface GeneratedARAssets {
  glbUrl: string
  usdzUrl: string | null
  dispose: () => void
}

const INCH_TO_METER = 0.0254

/**
 * Generates a realistic real-world-scaled 3D framed artwork (.glb for Android
 * Scene Viewer / WebXR and .usdz for iOS Safari AR Quick Look) using Three.js.
 *
 * Uses dynamic imports so Three.js is only loaded when the user opens AR.
 */
export async function generateFramedArtworkAssets(
  imageUrl: string,
  size: PrintSize,
  frameStyle: FrameStyle,
): Promise<GeneratedARAssets> {
  const [THREE, { GLTFExporter }, { USDZExporter }] = await Promise.all([
    import('three'),
    import('three/examples/jsm/exporters/GLTFExporter.js'),
    import('three/examples/jsm/exporters/USDZExporter.js'),
  ])

  const group = new THREE.Group()
  group.name = 'FramedArtwork'

  // Convert print inches to real-world meters (landscape orientation)
  const artW = size.widthIn * INCH_TO_METER
  const artH = size.heightIn * INCH_TO_METER

  // Frame styling parameters (in meters)
  const config =
    frameStyle === 'mat'
      ? {
          matPadding: 0.065,
          frameBorder: 0.026,
          frameDepth: 0.032,
          frameColor: 0x26221e,
          matColor: 0xfaf8f4,
          roughness: 0.65,
          metalness: 0.05,
        }
      : frameStyle === 'black'
        ? {
            matPadding: 0.0,
            frameBorder: 0.022,
            frameDepth: 0.034,
            frameColor: 0x161412,
            matColor: 0x161412,
            roughness: 0.45,
            metalness: 0.12,
          }
        : {
            // Plexiglass face-mount — sleek floating borderless depth
            matPadding: 0.0,
            frameBorder: 0.008,
            frameDepth: 0.018,
            frameColor: 0xf2f2f0,
            matColor: 0xf2f2f0,
            roughness: 0.18,
            metalness: 0.08,
          }

  const innerW = artW + config.matPadding * 2
  const innerH = artH + config.matPadding * 2
  const outerW = innerW + config.frameBorder * 2
  const outerH = innerH + config.frameBorder * 2
  const depth = config.frameDepth

  // Load image cleanly with sRGB color space for accurate print tones
  const textureLoader = new THREE.TextureLoader()
  textureLoader.setCrossOrigin('anonymous')
  const artTexture = await new Promise<InstanceType<typeof THREE.Texture>>((resolve, reject) => {
    textureLoader.load(
      imageUrl,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        tex.anisotropy = 4
        tex.needsUpdate = true
        resolve(tex)
      },
      undefined,
      (err) => reject(err),
    )
  })

  // Backing board (centered around z = -depth/2 so front rests near z = 0)
  const backingGeo = new THREE.BoxGeometry(outerW, outerH, depth * 0.65)
  const backingMat = new THREE.MeshStandardMaterial({
    color: config.matColor,
    roughness: 0.85,
    metalness: 0.0,
  })
  const backingMesh = new THREE.Mesh(backingGeo, backingMat)
  backingMesh.position.z = -depth * 0.35
  group.add(backingMesh)

  // Raised frame rails (top, bottom, left, right)
  const frameMat = new THREE.MeshStandardMaterial({
    color: config.frameColor,
    roughness: config.roughness,
    metalness: config.metalness,
  })

  const railTop = new THREE.Mesh(
    new THREE.BoxGeometry(outerW, config.frameBorder, depth),
    frameMat,
  )
  railTop.position.set(0, (innerH + config.frameBorder) / 2, -depth * 0.12)
  group.add(railTop)

  const railBottom = new THREE.Mesh(
    new THREE.BoxGeometry(outerW, config.frameBorder, depth),
    frameMat,
  )
  railBottom.position.set(0, -(innerH + config.frameBorder) / 2, -depth * 0.12)
  group.add(railBottom)

  const railLeft = new THREE.Mesh(
    new THREE.BoxGeometry(config.frameBorder, innerH, depth),
    frameMat,
  )
  railLeft.position.set(-(innerW + config.frameBorder) / 2, 0, -depth * 0.12)
  group.add(railLeft)

  const railRight = new THREE.Mesh(
    new THREE.BoxGeometry(config.frameBorder, innerH, depth),
    frameMat,
  )
  railRight.position.set((innerW + config.frameBorder) / 2, 0, -depth * 0.12)
  group.add(railRight)

  // Artwork print plane slightly in front of backing board
  const artGeo = new THREE.PlaneGeometry(artW, artH)
  const artMat = new THREE.MeshStandardMaterial({
    map: artTexture,
    roughness: frameStyle === 'plexiglass' ? 0.12 : 0.42,
    metalness: frameStyle === 'plexiglass' ? 0.08 : 0.02,
  })
  const artMesh = new THREE.Mesh(artGeo, artMat)
  artMesh.position.z = 0.002
  group.add(artMesh)

  // Export GLB (binary glTF for Android Scene Viewer / WebXR & model-viewer)
  const gltfExporter = new GLTFExporter()
  const glbBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
    gltfExporter.parse(
      group,
      (result) => {
        if (result instanceof ArrayBuffer) {
          resolve(result)
        } else {
          const json = JSON.stringify(result)
          resolve(new TextEncoder().encode(json).buffer)
        }
      },
      (err) => reject(err),
      { binary: true },
    )
  })
  const glbBlob = new Blob([glbBuffer], { type: 'model/gltf-binary' })
  const glbUrl = URL.createObjectURL(glbBlob)

  // Export USDZ for iOS Safari AR Quick Look (graceful fallback if unavailable)
  let usdzUrl: string | null = null
  try {
    const usdzExporter = new USDZExporter()
    const usdzData = await usdzExporter.parseAsync(group)
    const usdzBlob = new Blob([usdzData.buffer as ArrayBuffer], {
      type: 'model/vnd.usdz+zip',
    })
    usdzUrl = URL.createObjectURL(usdzBlob)
  } catch {
    usdzUrl = null
  }

  // Clean up GPU/Three.js resources now that buffers are exported
  backingGeo.dispose()
  backingMat.dispose()
  frameMat.dispose()
  artGeo.dispose()
  artMat.dispose()
  artTexture.dispose()

  return {
    glbUrl,
    usdzUrl,
    dispose: () => {
      URL.revokeObjectURL(glbUrl)
      if (usdzUrl) {
        URL.revokeObjectURL(usdzUrl)
      }
    },
  }
}
