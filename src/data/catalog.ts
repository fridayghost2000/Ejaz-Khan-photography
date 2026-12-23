export type CollectionId =
  | 'all'
  | 'horses'
  | 'wolves'
  | 'new'
  | 'quiet-presence'
  | 'fluid-motion'
  | 'big-cats'

export interface PrintSize {
  id: string
  label: string
  widthIn: number
  heightIn: number
  /** Visual width percentage inside the wall-scale preview room */
  wallWidthPct: number
  collectorGuide: string
}

export interface Artwork {
  id: string
  title: string
  subtitle: string
  collection: Exclude<CollectionId, 'all'>
  collectionLabel: string
  secondaryTags: Exclude<CollectionId, 'all'>[]
  location: string
  year: string
  editionTotal: number
  editionRemaining: number
  image: string
  description: string
  orientation: 'landscape' | 'portrait'
  featured?: boolean
  isNew?: boolean
  mediumNote: string
}

export interface CollectionItem {
  id: Exclude<CollectionId, 'all'>
  label: string
  tagline: string
  count: number
  image: string
}

export interface FaqItem {
  id: string
  question: string
  answer: string
}

export const PRINT_SIZES: PrintSize[] = [
  {
    id: 'small',
    label: '19.5 × 27"',
    widthIn: 27,
    heightIn: 19.5,
    wallWidthPct: 42,
    collectorGuide: 'Intimate study, hallway, or private reading corner',
  },
  {
    id: 'medium',
    label: '23.5 × 32.75"',
    widthIn: 32.75,
    heightIn: 23.5,
    wallWidthPct: 54,
    collectorGuide: 'Bedroom suite, office focal wall, or dining alcove',
  },
  {
    id: 'large',
    label: '34.5 × 48"',
    widthIn: 48,
    heightIn: 34.5,
    wallWidthPct: 68,
    collectorGuide: 'Primary living room centerpiece above console or sofa',
  },
  {
    id: 'monumental',
    label: '43 × 60"',
    widthIn: 60,
    heightIn: 43,
    wallWidthPct: 82,
    collectorGuide: 'Gallery wall statement, double-height foyer, or penthouse',
  },
]

export const PRINT_MATERIALS = [
  {
    id: 'metallic',
    label: 'Kodak Metallic Paper',
    note: 'Archival luminous finish with deep blacks, shipped rolled in museum tube',
  },
  {
    id: 'plexiglass',
    label: 'Plexiglass Face-Mount',
    note: 'Optically clear acrylic face-mount for modern gallery depth and contrast',
  },
] as const

export const COLLECTIONS: CollectionItem[] = [
  {
    id: 'horses',
    label: 'Horses',
    tagline: 'Motion as art',
    count: 20,
    image: '/images/mystic-gallop.jpg',
  },
  {
    id: 'wolves',
    label: 'Arctic wolves',
    tagline: 'Silence has a weight',
    count: 14,
    image: '/images/arctic-wolves.jpg',
  },
  {
    id: 'new',
    label: 'New releases',
    tagline: 'Latest studio editions',
    count: 6,
    image: '/images/inevitable-lion.jpg',
  },
  {
    id: 'quiet-presence',
    label: 'Quiet presence',
    tagline: 'The stillness of giants',
    count: 11,
    image: '/images/couture-predator.jpg',
  },
  {
    id: 'fluid-motion',
    label: 'Fluid motion',
    tagline: 'Grace in movement',
    count: 9,
    image: '/images/elegance-motion.jpg',
  },
]

export const ARTWORKS: Artwork[] = [
  {
    id: 'integrity',
    title: 'Integrity',
    subtitle: 'Wild horses in open surf',
    collection: 'horses',
    collectionLabel: 'Horses',
    secondaryTags: ['fluid-motion'],
    location: 'Outer Banks, NC',
    year: '2026',
    editionTotal: 15,
    editionRemaining: 4,
    image: '/images/integrity.jpg',
    description:
      'Captured at the shoreline as wild stallions collided in breaking surf. High-contrast monochrome freezes spray and muscle like sculptural stone.',
    orientation: 'landscape',
    featured: true,
    mediumNote: 'Signed & numbered edition of 15 with Certificate of Authenticity',
  },
  {
    id: 'in-the-moment',
    title: 'In the Moment',
    subtitle: 'Two arctic wolves in snow',
    collection: 'wolves',
    collectionLabel: 'Arctic wolves',
    secondaryTags: ['quiet-presence'],
    location: 'Canadian High Arctic',
    year: '2022',
    editionTotal: 15,
    editionRemaining: 5,
    image: '/images/arctic-wolves.jpg',
    description:
      'Shot in sub-zero whiteout where horizon and sky vanish. Two arctic wolves turn back in unison, emerging from calm negative space.',
    orientation: 'landscape',
    featured: true,
    mediumNote: 'Signed & numbered edition of 15 with Certificate of Authenticity',
  },
  {
    id: 'inevitable',
    title: 'Inevitable',
    subtitle: 'Roaring lion study',
    collection: 'new',
    collectionLabel: 'New releases',
    secondaryTags: ['big-cats'],
    location: 'East Africa',
    year: '2026',
    editionTotal: 15,
    editionRemaining: 11,
    image: '/images/inevitable-lion.jpg',
    description:
      'A stark black-and-white portrait from the 2026 New Releases series. Low-key fashion lighting isolates breath, mane, and raw quiet force.',
    orientation: 'landscape',
    isNew: true,
    mediumNote: 'Signed & numbered edition of 15 with Certificate of Authenticity',
  },
  {
    id: 'mystic-gallop',
    title: 'Mystic Gallop',
    subtitle: 'White horse charging water',
    collection: 'horses',
    collectionLabel: 'Horses',
    secondaryTags: ['fluid-motion'],
    location: 'Camargue, France',
    year: '2022',
    editionTotal: 15,
    editionRemaining: 3,
    image: '/images/mystic-gallop.jpg',
    description:
      'From the equine collection inspired by couture editorial rhythm. A lone white stallion cuts through shallow marsh water at full stride.',
    orientation: 'landscape',
    mediumNote: 'Signed & numbered edition of 15 with Certificate of Authenticity',
  },
  {
    id: 'couture-predator',
    title: 'Couture Predator',
    subtitle: 'Quiet presence study',
    collection: 'quiet-presence',
    collectionLabel: 'Quiet presence',
    secondaryTags: ['big-cats', 'new'],
    location: 'Savannah Reserve',
    year: '2026',
    editionTotal: 15,
    editionRemaining: 9,
    image: '/images/couture-predator.jpg',
    description:
      'Poise held just before speed. Shot with deliberate stillness and sculpted tonal contrast from the Quiet Presence collector series.',
    orientation: 'landscape',
    isNew: true,
    mediumNote: 'Signed & numbered edition of 15 with Certificate of Authenticity',
  },
  {
    id: 'elegance-in-motion',
    title: 'Elegance in Motion',
    subtitle: 'Camargue horses series',
    collection: 'fluid-motion',
    collectionLabel: 'Fluid motion',
    secondaryTags: ['horses'],
    location: 'Camargue, France',
    year: '2022',
    editionTotal: 15,
    editionRemaining: 6,
    image: '/images/elegance-motion.jpg',
    description:
      'Before photographing each equine series, Ejaz assigns a single word to guide mood and light. Here, motion reads as pure line and grace.',
    orientation: 'landscape',
    mediumNote: 'Signed & numbered edition of 15 with Certificate of Authenticity',
  },
]

export const PRESS_ITEMS = [
  { name: 'Nikon USA', note: 'Featured profile — "Northern Exposure"' },
  { name: 'VIE Magazine', note: 'Fashion lens turned toward wild conservation' },
  { name: 'Canada Post', note: 'Arctic World Stamp recognition' },
  { name: 'The Economic Times', note: 'Editorial feature on Camargue equine series' },
  { name: 'B&H Photo', note: 'Fine art wildlife fieldcraft conversation' },
  { name: 'Resident Magazine', note: 'Collector profile & New York studio' },
  { name: 'Man About Town', note: 'High-contrast monochrome portfolio' },
]

export const COLLECTOR_FAQS: FaqItem[] = [
  {
    id: 'fine-art',
    question: 'What makes these photographs fine art?',
    answer:
      'Each work approaches wild subjects with the lighting, stillness, and character direction of a couture editorial. They are produced as strictly limited, signed archival editions intended for long-term collecting.',
  },
  {
    id: 'limited-edition',
    question: 'Are all prints limited edition?',
    answer:
      'Yes. Every artwork is limited to 15 prints total across all available sizes. Once the edition closes, no additional signed prints are produced.',
  },
  {
    id: 'materials',
    question: 'What materials are used for prints?',
    answer:
      'Works are printed on archival Kodak Metallic photographic paper or face-mounted under optically clear plexiglass. Prints ship unframed worldwide within 4–5 weeks.',
  },
  {
    id: 'sizes',
    question: 'What sizes are available?',
    answer:
      'Standard collector dimensions are 19.5 × 27", 23.5 × 32.75", 34.5 × 48", and 43 × 60". Use the Wall Scale tool in the Preview tab to compare proportion in your room.',
  },
  {
    id: 'pricing',
    question: 'How do I view edition pricing?',
    answer:
      'Pricing is shared privately through Collector Access. Request an access code inside the app or contact the New York gallery at info@ejazkhanphotography.com.',
  },
  {
    id: 'real-wildlife',
    question: 'Are these real wildlife photographs?',
    answer:
      'Every photograph is captured ethically on location with wild animals in their natural habitats—from the Canadian High Arctic to the coast of France and North Carolina.',
  },
  {
    id: 'coa',
    question: 'Is a Certificate of Authenticity included?',
    answer:
      'Yes. Each print arrives hand-signed and numbered with an official Certificate of Authenticity documenting the artwork title, edition number, and dimensions.',
  },
]

export const STUDIO_INFO = {
  brand: 'Ejaz Khan Photography',
  tagline: 'Fine art wildlife',
  artistName: 'Ejaz Khan',
  address: '260 W 36th Street, 2nd Floor, New York, NY 10018',
  phone: '917-776-6009',
  directEmail: 'ejaz@ejazkhanphotography.com',
  galleryEmail: 'info@ejazkhanphotography.com',
  headshot: '/images/ejaz-headshot.jpg',
  deliveryWindow: '4–5 weeks, unframed',
  editionCap: 15,
  socials: [
    { label: 'Instagram', url: 'https://www.instagram.com/ejazkhanphotographynyc/' },
    { label: 'Facebook', url: 'https://www.facebook.com/ejazkhanphotographyNYC/' },
    { label: 'YouTube', url: 'https://www.youtube.com/c/EjazKhanPhotography/' },
  ],
}

export const VIEWING_TYPES = [
  'Private print viewing',
  'Room placement consult',
  'Sizing & framing advice',
]

export const VISIT_DATES = [
  { id: 'thu-24', day: 'Thu', date: '24', month: 'Dec' },
  { id: 'mon-28', day: 'Mon', date: '28', month: 'Dec' },
  { id: 'tue-29', day: 'Tue', date: '29', month: 'Dec' },
  { id: 'wed-30', day: 'Wed', date: '30', month: 'Dec' },
  { id: 'mon-4', day: 'Mon', date: '04', month: 'Jan' },
  { id: 'tue-5', day: 'Tue', date: '05', month: 'Jan' },
]

export const VISIT_TIMES = ['10:00 AM', '11:30 AM', '1:30 PM', '3:00 PM', '4:30 PM']
