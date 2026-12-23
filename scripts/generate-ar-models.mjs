import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const IMAGES_DIR = path.join(ROOT, 'public', 'images')
const OUT_DIR = path.join(ROOT, 'public', 'ar')

// Standard 34.5 x 48" landscape print in real-world meters (1 in = 0.0254 m)
const ART_W = 48 * 0.0254 // 1.2192 m
const ART_H = 34.5 * 0.0254 // 0.8763 m
const MAT_PAD = 0.06
const FRAME_BORDER = 0.026
const FRAME_DEPTH = 0.032

const ARTWORKS = [
  { id: 'integrity', file: 'integrity.jpg', title: 'Integrity' },
  { id: 'in-the-moment', file: 'arctic-wolves.jpg', title: 'In the Moment' },
  { id: 'inevitable', file: 'inevitable-lion.jpg', title: 'Inevitable' },
  { id: 'mystic-gallop', file: 'mystic-gallop.jpg', title: 'Mystic Gallop' },
  { id: 'couture-predator', file: 'couture-predator.jpg', title: 'Couture Predator' },
  { id: 'elegance-in-motion', file: 'elegance-motion.jpg', title: 'Elegance in Motion' },
]

function pad4(buf) {
  const rem = buf.length % 4
  if (rem === 0) return buf
  return Buffer.concat([buf, Buffer.alloc(4 - rem)])
}

function buildBoxGeometry(w, h, d, cx, cy, cz) {
  const hw = w / 2
  const hh = h / 2
  const hd = d / 2
  const x0 = cx - hw, x1 = cx + hw
  const y0 = cy - hh, y1 = cy + hh
  const z0 = cz - hd, z1 = cz + hd

  // 6 faces x 4 vertices = 24 vertices (flat normals)
  const positions = [
    // +Z front
    x0, y0, z1,  x1, y0, z1,  x1, y1, z1,  x0, y1, z1,
    // -Z back
    x1, y0, z0,  x0, y0, z0,  x0, y1, z0,  x1, y1, z0,
    // +X right
    x1, y0, z1,  x1, y0, z0,  x1, y1, z0,  x1, y1, z1,
    // -X left
    x0, y0, z0,  x0, y0, z1,  x0, y1, z1,  x0, y1, z0,
    // +Y top
    x0, y1, z1,  x1, y1, z1,  x1, y1, z0,  x0, y1, z0,
    // -Y bottom
    x0, y0, z0,  x1, y0, z0,  x1, y0, z1,  x0, y0, z1,
  ]
  const normals = [
    0,0,1, 0,0,1, 0,0,1, 0,0,1,
    0,0,-1, 0,0,-1, 0,0,-1, 0,0,-1,
    1,0,0, 1,0,0, 1,0,0, 1,0,0,
    -1,0,0, -1,0,0, -1,0,0, -1,0,0,
    0,1,0, 0,1,0, 0,1,0, 0,1,0,
    0,-1,0, 0,-1,0, 0,-1,0, 0,-1,0,
  ]
  const indices = []
  for (let f = 0; f < 6; f++) {
    const o = f * 4
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3)
  }
  return { positions, normals, indices }
}

function mergeBoxes(boxes) {
  const positions = []
  const normals = []
  const indices = []
  let vertOffset = 0
  for (const b of boxes) {
    positions.push(...b.positions)
    normals.push(...b.normals)
    for (const i of b.indices) indices.push(i + vertOffset)
    vertOffset += b.positions.length / 3
  }
  return { positions, normals, indices }
}

function minMaxVec3(arr) {
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < arr.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      if (arr[i + k] < min[k]) min[k] = arr[i + k]
      if (arr[i + k] > max[k]) max[k] = arr[i + k]
    }
  }
  return { min, max }
}

function createFramedArtworkGLB(jpegBuffer, name) {
  const innerW = ART_W + MAT_PAD * 2
  const innerH = ART_H + MAT_PAD * 2
  const outerW = innerW + FRAME_BORDER * 2
  const outerH = innerH + FRAME_BORDER * 2

  // Frame rails (dark gallery wood)
  const frameGeo = mergeBoxes([
    buildBoxGeometry(outerW, FRAME_BORDER, FRAME_DEPTH, 0, (innerH + FRAME_BORDER) / 2, -FRAME_DEPTH * 0.12),
    buildBoxGeometry(outerW, FRAME_BORDER, FRAME_DEPTH, 0, -(innerH + FRAME_BORDER) / 2, -FRAME_DEPTH * 0.12),
    buildBoxGeometry(FRAME_BORDER, innerH, FRAME_DEPTH, -(innerW + FRAME_BORDER) / 2, 0, -FRAME_DEPTH * 0.12),
    buildBoxGeometry(FRAME_BORDER, innerH, FRAME_DEPTH, (innerW + FRAME_BORDER) / 2, 0, -FRAME_DEPTH * 0.12),
  ])

  // Backing / archival white mat
  const matGeo = buildBoxGeometry(innerW, innerH, FRAME_DEPTH * 0.65, 0, 0, -FRAME_DEPTH * 0.35)

  // Artwork print plane (+Z face, subtle offset in front of mat)
  const hw = ART_W / 2
  const hh = ART_H / 2
  const artZ = 0.002
  const artPos = [-hw, -hh, artZ,  hw, -hh, artZ,  hw, hh, artZ,  -hw, hh, artZ]
  const artNorm = [0,0,1, 0,0,1, 0,0,1, 0,0,1]
  // glTF UV origin is top-left (v=1 bottom, v=0 top)
  const artUV = [0,1, 1,1, 1,0, 0,0]
  const artIdx = [0, 1, 2, 0, 2, 3]

  const chunks = []
  const bufferViews = []
  const accessors = []
  let byteOffset = 0

  function addChunk(buf, target) {
    const padded = pad4(buf)
    const viewIndex = bufferViews.length
    const bv = { buffer: 0, byteOffset, byteLength: buf.length }
    if (target) bv.target = target
    bufferViews.push(bv)
    chunks.push(padded)
    byteOffset += padded.length
    return viewIndex
  }

  function addFloatAccessor(arr, type) {
    const f32 = new Float32Array(arr)
    const bv = addChunk(Buffer.from(f32.buffer), 34962) // ARRAY_BUFFER
    const compCount = type === 'VEC3' ? 3 : 2
    const acc = {
      bufferView: bv,
      componentType: 5126, // FLOAT
      count: arr.length / compCount,
      type,
    }
    if (type === 'VEC3') {
      const mm = minMaxVec3(arr)
      acc.min = mm.min
      acc.max = mm.max
    }
    const idx = accessors.length
    accessors.push(acc)
    return idx
  }

  function addIndexAccessor(arr) {
    const u16 = new Uint16Array(arr)
    const bv = addChunk(Buffer.from(u16.buffer), 34963) // ELEMENT_ARRAY_BUFFER
    const idx = accessors.length
    accessors.push({
      bufferView: bv,
      componentType: 5123, // UNSIGNED_SHORT
      count: arr.length,
      type: 'SCALAR',
    })
    return idx
  }

  // Frame attributes
  const fPos = addFloatAccessor(frameGeo.positions, 'VEC3')
  const fNorm = addFloatAccessor(frameGeo.normals, 'VEC3')
  const fIdx = addIndexAccessor(frameGeo.indices)

  // Mat attributes
  const mPos = addFloatAccessor(matGeo.positions, 'VEC3')
  const mNorm = addFloatAccessor(matGeo.normals, 'VEC3')
  const mIdx = addIndexAccessor(matGeo.indices)

  // Art attributes
  const aPos = addFloatAccessor(artPos, 'VEC3')
  const aNorm = addFloatAccessor(artNorm, 'VEC3')
  const aUV = addFloatAccessor(artUV, 'VEC2')
  const aIdx = addIndexAccessor(artIdx)

  // Embedded JPEG image bufferView
  const imgBV = addChunk(jpegBuffer)

  const binBuffer = Buffer.concat(chunks)

  const gltf = {
    asset: { version: '2.0', generator: 'ejaz-khan-ar-generator' },
    scene: 0,
    scenes: [{ name, nodes: [0] }],
    nodes: [{ name: 'FramedArtwork', mesh: 0 }],
    materials: [
      {
        name: 'GalleryFrame',
        pbrMetallicRoughness: {
          baseColorFactor: [0.11, 0.1, 0.09, 1.0],
          metallicFactor: 0.08,
          roughnessFactor: 0.55,
        },
      },
      {
        name: 'ArchivalMat',
        pbrMetallicRoughness: {
          baseColorFactor: [0.96, 0.95, 0.92, 1.0],
          metallicFactor: 0.0,
          roughnessFactor: 0.88,
        },
      },
      {
        name: 'ArtworkPrint',
        pbrMetallicRoughness: {
          baseColorTexture: { index: 0 },
          metallicFactor: 0.02,
          roughnessFactor: 0.38,
        },
      },
    ],
    textures: [{ sampler: 0, source: 0 }],
    samplers: [{ magFilter: 9729, minFilter: 9987, wrapS: 33071, wrapT: 33071 }],
    images: [{ bufferView: imgBV, mimeType: 'image/jpeg', name }],
    meshes: [
      {
        name: 'FramedArtworkMesh',
        primitives: [
          { attributes: { POSITION: fPos, NORMAL: fNorm }, indices: fIdx, material: 0 },
          { attributes: { POSITION: mPos, NORMAL: mNorm }, indices: mIdx, material: 1 },
          { attributes: { POSITION: aPos, NORMAL: aNorm, TEXCOORD_0: aUV }, indices: aIdx, material: 2 },
        ],
      },
    ],
    accessors,
    bufferViews,
    buffers: [{ byteLength: binBuffer.length }],
  }

  let jsonBuf = Buffer.from(JSON.stringify(gltf), 'utf8')
  const jsonRem = jsonBuf.length % 4
  if (jsonRem !== 0) {
    jsonBuf = Buffer.concat([jsonBuf, Buffer.alloc(4 - jsonRem, 0x20)]) // space padding per GLB spec
  }

  const totalLength = 12 + 8 + jsonBuf.length + 8 + binBuffer.length
  const header = Buffer.alloc(12)
  header.writeUInt32LE(0x46546c67, 0) // 'glTF'
  header.writeUInt32LE(2, 4)          // version 2
  header.writeUInt32LE(totalLength, 8)

  const jsonChunkHeader = Buffer.alloc(8)
  jsonChunkHeader.writeUInt32LE(jsonBuf.length, 0)
  jsonChunkHeader.writeUInt32LE(0x4e4f534a, 4) // 'JSON'

  const binChunkHeader = Buffer.alloc(8)
  binChunkHeader.writeUInt32LE(binBuffer.length, 0)
  binChunkHeader.writeUInt32LE(0x004e4942, 4) // 'BIN\0'

  return Buffer.concat([header, jsonChunkHeader, jsonBuf, binChunkHeader, binBuffer])
}

fs.mkdirSync(OUT_DIR, { recursive: true })

for (const art of ARTWORKS) {
  const imgPath = path.join(IMAGES_DIR, art.file)
  const jpeg = fs.readFileSync(imgPath)
  const glb = createFramedArtworkGLB(jpeg, art.title)
  const outPath = path.join(OUT_DIR, `${art.id}.glb`)
  fs.writeFileSync(outPath, glb)
  console.log(`Generated public/ar/${art.id}.glb (${Math.round(glb.length / 1024)} KB)`)
}
