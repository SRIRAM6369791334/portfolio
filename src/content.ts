import {
  Aperture,
  Camera,
  Clapperboard,
  Film,
  Heart,
  ScanFace,
} from "lucide-react";

export const ASSET_VERSION = "v2";

export function assetUrl(path: string) {
  return `${path}?${ASSET_VERSION}`;
}

export const studio = {
  name: "Kaviarasu Photography",
  tagline: "Wedding & Lifestyle Photography",
  email: "kavinataraj007@gmail.com",
  phone: "+919566475518",
  phoneLabel: "+91 95664 75518",
  instagram: "",
  enquiryEndpoint: import.meta.env.VITE_ENQUIRY_ENDPOINT as string | undefined,
};

export const navigation = [
  ["The story", "cinematic-story"],
  ["Portfolio", "portfolio"],
  ["Films", "films"],
  ["About", "about"],
  ["Services", "services"],
  ["Contact", "contact"],
] as const;

export const storyChapters = [
  ["The story", "cinematic-story"],
  ["Portfolio", "portfolio"],
  ["Films", "films"],
  ["Album", "album"],
  ["Prints", "light-table"],
  ["Keepsake", "keepsake-box"],
  ["About", "about"],
  ["Services", "services"],
  ["Contact", "contact"],
] as const;

export const actBridges = {
  toStills: {
    act: "Act I",
    tamil: "கதையிலிருந்து காட்சிகளுக்கு",
    line: "From the living story, into the still frames",
  },
  toHeirlooms: {
    act: "Act II",
    tamil: "ஒளியிலிருந்து கைகளில் தவழும் நினைவுகளுக்கு",
    line: "From cinema light, into heirlooms you hold",
  },
  toArtist: {
    act: "Act III",
    tamil: "ஒவ்வொரு தருணத்தின் பின்னாலும்",
    line: "Behind every frame, one quiet observer",
  },
  toBooking: {
    act: "Act IV",
    tamil: "உங்கள் திருமணக் கதையைத் தொடங்கலாம்",
    line: "Now let us begin your wedding story",
  },
} as const;

export const hero = {
  // The hero headline and copy live in index.html so they paint before JS.
  image: "/images/hero.webp",
  smallImage: "/images/hero-small.webp",
  alt: "A bride and groom sharing a quiet moment in a stone mandapam",
};

export const profile = {
  image: assetUrl("/images/about.webp"),
  alt: "Kaviarasu holding a camera in natural studio light",
  intro:
    "I’m Kaviarasu, a Tamil wedding and lifestyle photographer drawn to the moments that happen in between. The quick glance, the unplanned laughter, the quiet after the ceremony.",
  philosophy:
    "My approach is simple. Give people room to be themselves, pay attention to the light, and make photographs that feel like being there again.",
  ethos: [
    ["Light", "Natural & Ambient"],
    ["Presence", "Unhurried Framing"],
    ["Heritage", "Tamil Ceremonies"],
  ] as const,
};

export const categories = [
  "All",
  "Rituals",
  "Portraits",
  "Celebrations",
] as const;
export type Category = (typeof categories)[number];

export const photographs = [
  {
    id: "ceremony",
    title: "A vow in gold",
    category: "Rituals",
    alt: "Tamil bridal ceremony surrounded by flowers",
  },
  {
    id: "candid",
    title: "In between",
    category: "Portraits",
    alt: "Couple leaning close beneath tropical foliage",
  },
  {
    id: "portrait",
    title: "The quiet before",
    category: "Portraits",
    alt: "Bride wearing jasmine flowers and gold jewelry",
  },
  {
    id: "engagement",
    title: "A promise",
    category: "Celebrations",
    alt: "Henna-adorned hands exchanging rings",
  },
  {
    id: "events",
    title: "All together",
    category: "Celebrations",
    alt: "Wedding guests laughing under warm chandeliers",
  },
  {
    id: "prewedding",
    title: "An afternoon for two",
    category: "Portraits",
    alt: "Couple walking past sunlit heritage architecture",
  },
] as const;

export const weddingEdit = [
  {
    id: "wedding-rituals",
    title: "Before the vows",
    alt: "Brass wedding tray surrounded by flowers on red silk",
    width: 1000,
    height: 2000,
  },
  {
    id: "wedding-mandapam",
    title: "Under the mandapam",
    alt: "Tamil bride and groom in wedding attire beneath a carved mandapam",
    width: 1000,
    height: 2000,
  },
  {
    id: "wedding-reception",
    title: "After the sun sets",
    alt: "Wedding reception with warm lights and hanging flowers",
    width: 1000,
    height: 2000,
  },
];

export const services = [
  {
    name: "Wedding Photography",
    focus:
      "The exchange of garlands, the hands that tie the knot, and the family watching from the front row.",
    text: "The rituals, portraits and spontaneous moments that make your day yours.",
    image: assetUrl("/images/ceremony-small.webp"),
    imageAlt: "Tamil bridal ceremony surrounded by flowers",
    deliverables: [
      "Full-day coverage",
      "Editorial retouching",
      "Heirloom album",
    ],
    icon: Camera,
  },
  {
    name: "Wedding Videography",
    focus:
      "The sound of the vows, the pause before an embrace, and the movement between rituals.",
    text: "Wedding films that hold onto the movement, voices and atmosphere of the day.",
    image: assetUrl("/cinematic/scene04_reception_twilight_lit.webp"),
    imageAlt: "Families gather beneath lanterns in the twilight courtyard",
    deliverables: ["Feature film", "Teaser reel", "Ambient sound mix"],
    icon: Film,
  },
  {
    name: "Pre-Wedding Shoots",
    focus:
      "A walk together in familiar surroundings, with time for the light to change.",
    text: "Time together in a setting that feels like you, with room to slow down.",
    image: assetUrl("/images/prewedding-small.webp"),
    imageAlt: "Couple walking past sunlit heritage architecture",
    deliverables: [
      "Golden hour session",
      "Location scouting",
      "Curated gallery",
    ],
    icon: Heart,
  },
  {
    name: "Event Photography",
    focus:
      "The arrival of your guests, the room filling, and the friends who stay until the end.",
    text: "Considered coverage of celebrations, gatherings and milestone occasions.",
    image: assetUrl("/images/events-small.webp"),
    imageAlt: "Wedding guests laughing under warm chandeliers",
    deliverables: ["Candid coverage", "Family portraits", "Fast turnaround"],
    icon: Aperture,
  },
  {
    name: "Candid Photography",
    focus:
      "A glance across the room or a hand on a shoulder while everyone else watches the ceremony.",
    text: "Natural, observant photographs of the moments that unfold on their own.",
    image: assetUrl("/images/candid-small.webp"),
    imageAlt: "Couple leaning close beneath tropical foliage",
    deliverables: [
      "Unposed storytelling",
      "Low-light craft",
      "High-res archive",
    ],
    icon: ScanFace,
  },
  {
    name: "Video Editing & Colour Grading",
    focus:
      "The rhythm of a cut, the warmth of skin tones, and the space around a voice.",
    text: "An edit shaped around your story, with considered pacing, sound and colour.",
    image: assetUrl("/cinematic/scene02_muhurtham_wide_ceremony.webp"),
    imageAlt: "The sacred fire beneath a flower-draped wedding canopy",
    deliverables: ["Film colour grade", "Narrative pacing", "4K master"],
    icon: Clapperboard,
  },
];

// TODO(Kaviarasu): fill these in. Nothing below is shown until it has a real
// value, so the site never states a price or a number that isn't true.
export const pricing = {
  // Lowest wedding package price in rupees, e.g. 85000. null hides the line.
  weddingsFrom: null as number | null,
  note: "Every quote is itemised: hours, photographers, films and albums.",
};

export const proof = {
  weddings: null as number | null, // weddings photographed
  years: null as number | null, // years working
  // Districts or cities covered, e.g. ["Madurai", "Tirunelveli"].
  places: [] as string[],
};

export function formatRupees(amount: number) {
  return `₹${amount.toLocaleString("en-IN")}`;
}

export const film = {
  title: "A day in golden light",
  poster: assetUrl("/images/studio-reel-poster.webp"),
  source: "/images/studio-reel.mp4",
  // Paste your YouTube/Vimeo 4K embed URL here (e.g. "https://www.youtube.com/embed/VIDEO_ID?autoplay=1")
  embed: "",
  description: "Studio showreel",
};

export const filmstripFrames = [
  {
    id: "ceremony",
    code: "01A",
    title: "A vow in gold",
    tamil: "முகூர்த்தம்",
    image: assetUrl("/images/ceremony-small.webp"),
    alt: "Tamil bride and groom laughing beneath a carved stone temple mandapam",
  },
  {
    id: "candid",
    code: "02A",
    title: "In between",
    tamil: "சிரிப்பு",
    image: assetUrl("/images/candid-small.webp"),
    alt: "Couple sharing an unposed moment in a sunlit Chettinad courtyard",
  },
  {
    id: "portrait",
    code: "03A",
    title: "The quiet before",
    tamil: "அமைதி",
    image: assetUrl("/images/portrait-small.webp"),
    alt: "Bride in ivory silk and jasmine beside a carved wooden window",
  },
  {
    id: "golden-hour",
    code: "04A",
    title: "Courtyard at dusk",
    tamil: "பொன்மாலை",
    image: assetUrl("/cinematic/scene03_ponmaalai_golden_hour.webp"),
    alt: "Late sunlight across the courtyard and a brass bowl of blossoms",
  },
  {
    id: "prewedding",
    code: "05A",
    title: "Afternoon for two",
    tamil: "நடைபயணம்",
    image: assetUrl("/images/prewedding-small.webp"),
    alt: "Couple walking hand in hand past sunlit sandstone temple pillars",
  },
  {
    id: "twilight",
    code: "06A",
    title: "Lanterns lit",
    tamil: "இரவு",
    image: assetUrl("/cinematic/scene04_reception_twilight_lit.webp"),
    alt: "Families gathered beneath warm glowing lanterns at twilight",
  },
] as const;

export const colourGradeFrames = [
  {
    id: "mandapam",
    label: "Mandapam Muhurtham",
    caption:
      "Warm brass lamp highlights, deep maroon Kanjeevaram silk, and natural skin tones.",
    image: assetUrl("/images/ceremony.webp"),
    alt: "Tamil bride and groom during muhurtham ceremony",
  },
  {
    id: "twilight",
    label: "Twilight Courtyard",
    caption:
      "Luminous lantern glow balanced against rich obsidian twilight shadows.",
    image: assetUrl("/cinematic/scene04_reception_twilight_lit.webp"),
    alt: "Families gathered beneath lanterns at a twilight wedding reception",
  },
] as const;

export const processSteps = [
  [
    "Initial Consultation",
    "Tell me about your plans and what matters most to you.",
  ],
  [
    "Planning & Storytelling",
    "We talk through locations, timing and the people you want photographed.",
  ],
  [
    "Capturing Moments",
    "I follow the rhythm of the day and give the quiet moments time.",
  ],
  [
    "Editing & Colour Grading",
    "I select and edit the photographs and shape your film.",
  ],
  [
    "Final Delivery",
    "Receive your finished photographs and films to revisit and share.",
  ],
] as const;

export const marqueeItems = [
  "முகூர்த்தம்",
  "Candid Storytelling",
  "4K Wedding Cinema",
  "பொன்மாலை",
  "Heirloom Albums",
  "Tamil Weddings",
  "Natural Light",
  "கவியரசு",
] as const;

export type AlbumSpreadLayout =
  "cover" | "framed-hero" | "editorial-mat" | "full-bleed" | "back";

export type AlbumSpread = {
  readonly id: string;
  readonly kind: "cover" | "photo" | "back";
  readonly layout?: AlbumSpreadLayout;
  readonly pageNo: string;
  readonly shortLabel: string;
  readonly plateLabel?: string;
  readonly tamil: string;
  readonly title: string;
  readonly caption: string;
  readonly image?: string;
  readonly alt?: string;
};

export const albumSpreads: readonly AlbumSpread[] = [
  {
    id: "album-cover",
    kind: "cover",
    layout: "cover",
    pageNo: "01",
    shortLabel: "Cover",
    plateLabel: "HANDCRAFTED FLUSH-MOUNT · 12×12 INCH",
    tamil: "திருமண நினைவுகள்",
    title: "Kaviarasu Heirloom",
    caption:
      "Handcrafted flush-mount wedding albums printed on archival cotton rag.",
    image: assetUrl("/images/hero-small.webp"),
    alt: "A bride and groom sharing a quiet moment in a stone mandapam",
  },
  {
    id: "album-ceremony",
    kind: "photo",
    layout: "framed-hero",
    pageNo: "02",
    shortLabel: "Muhurtham",
    plateLabel: "PLATE I · MADURAI MANDAPAM",
    tamil: "முகூர்த்தம்",
    title: "A vow in gold",
    caption:
      "Warm brass lamps and shared laughter beneath the carved mandapam.",
    image: assetUrl("/images/ceremony-small.webp"),
    alt: "Tamil bride and groom during muhurtham ceremony",
  },
  {
    id: "album-candid",
    kind: "photo",
    layout: "editorial-mat",
    pageNo: "03",
    shortLabel: "Candid",
    plateLabel: "PLATE II · CHETTINAD COURTYARD",
    tamil: "சிரிப்பு",
    title: "In between",
    caption: "The unscripted glance in a sunlit Chettinad courtyard.",
    image: assetUrl("/images/candid-small.webp"),
    alt: "Couple laughing beneath banana leaves and teakwood pillars",
  },
  {
    id: "album-portrait",
    kind: "photo",
    layout: "full-bleed",
    pageNo: "04",
    shortLabel: "Portrait",
    plateLabel: "PLATE III · MORNING STILLNESS",
    tamil: "அமைதி",
    title: "The quiet before",
    caption: "Ivory silk, temple gold, and morning stillness by the window.",
    image: assetUrl("/images/portrait-small.webp"),
    alt: "Tamil bride seated peacefully beside a carved courtyard window",
  },
  {
    id: "album-dusk",
    kind: "photo",
    layout: "editorial-mat",
    pageNo: "05",
    shortLabel: "Golden Hour",
    plateLabel: "PLATE IV · PONMAALAI LIGHT",
    tamil: "பொன்மாலை",
    title: "Courtyard at dusk",
    caption: "Late golden light crossing brass vessels and jasmine petals.",
    image: assetUrl("/cinematic/scene03_ponmaalai_golden_hour.webp"),
    alt: "Late sunlight across the courtyard and a brass bowl of blossoms",
  },
  {
    id: "album-prewedding",
    kind: "photo",
    layout: "framed-hero",
    pageNo: "06",
    shortLabel: "Pre-Wedding",
    plateLabel: "PLATE V · THANJAVUR COLONNADE",
    tamil: "நடைபயணம்",
    title: "Afternoon for two",
    caption: "Unhurried footsteps past sandstone temple colonnades.",
    image: assetUrl("/images/prewedding-small.webp"),
    alt: "Couple walking hand in hand past sunlit sandstone pillars",
  },
  {
    id: "album-twilight",
    kind: "photo",
    layout: "full-bleed",
    pageNo: "07",
    shortLabel: "Twilight",
    plateLabel: "PLATE VI · RECEPTION LANTERNS",
    tamil: "இரவு",
    title: "Lanterns lit",
    caption: "Families gathered beneath warm twilight lanterns at dusk.",
    image: assetUrl("/cinematic/scene04_reception_twilight_lit.webp"),
    alt: "Families gathered beneath glowing lanterns at twilight reception",
  },
  {
    id: "album-back",
    kind: "back",
    layout: "back",
    pageNo: "08",
    shortLabel: "Back",
    plateLabel: "KAVIARASU STUDIO · ARCHIVAL COTTON RAG",
    tamil: "அன்புடன்",
    title: "Made to be held.",
    caption:
      "Every wedding quote includes bespoke album design and archival print guidance.",
  },
];

export type AlbumFabricId = "obsidian" | "maroon" | "ivory";

export type AlbumFabric = {
  readonly id: AlbumFabricId;
  readonly label: string;
  readonly tamil: string;
  readonly swatch: string;
  readonly note: string;
};

export const albumFabrics: readonly AlbumFabric[] = [
  {
    id: "obsidian",
    label: "Obsidian Velvet",
    tamil: "கருங்கல் வெல்வெட்",
    swatch: "#1c1613",
    note: "Deep velvet cover with 24k gold foil embossing.",
  },
  {
    id: "maroon",
    label: "Kanchipuram Maroon",
    tamil: "காஞ்சிபுரம் மெரூன்",
    swatch: "#53161d",
    note: "Temple-silk maroon suede with antique brass crest.",
  },
  {
    id: "ivory",
    label: "Ivory Raw Silk",
    tamil: "வெண்பட்டு லினன்",
    swatch: "#e8dfd1",
    note: "Handloom raw silk linen with debossed bronze foil.",
  },
];

export type LightTablePrint = {
  readonly id: string;
  readonly printNo: string;
  readonly title: string;
  readonly tamil: string;
  readonly image: string;
  readonly alt: string;
  readonly location: string;
  readonly time: string;
  readonly exif: string;
  readonly note: string;
  readonly scatter: {
    readonly x: number;
    readonly y: number;
    readonly rotate: number;
  };
};

export const lightTablePrints: readonly LightTablePrint[] = [
  {
    id: "ceremony",
    printNo: "01",
    title: "The Sacred Knot",
    tamil: "திருமாங்கல்யம்",
    image: assetUrl("/images/ceremony-small.webp"),
    alt: "Tamil bride and groom during muhurtham ceremony",
    location: "Madurai Mandapam",
    time: "6:18 AM · Muhurtham",
    exif: "85mm f/1.4 · 1/500s · ISO 640",
    note: "Stepped beside the brass kuthuvilakku so morning incense caught the gold zari without using flash.",
    scatter: { x: 5, y: 8, rotate: -5.5 },
  },
  {
    id: "candid",
    printNo: "02",
    title: "Courtyard Laughter",
    tamil: "சிரிப்பு",
    image: assetUrl("/images/candid-small.webp"),
    alt: "Couple laughing beneath banana leaves and teakwood pillars",
    location: "Karaikudi Chettinad",
    time: "9:40 AM · Courtyard",
    exif: "35mm f/1.8 · 1/1000s · ISO 200",
    note: "Caught mid-laugh beneath banana leaves and teakwood pillars moments after the garland exchange.",
    scatter: { x: 35, y: 5, rotate: 3.5 },
  },
  {
    id: "portrait",
    printNo: "03",
    title: "Before the Bells",
    tamil: "அமைதி",
    image: assetUrl("/images/portrait-small.webp"),
    alt: "Tamil bride seated peacefully beside a carved courtyard window",
    location: "Coimbatore Heritage Home",
    time: "5:42 AM · Dawn Window",
    exif: "50mm f/1.2 · 1/320s · ISO 400",
    note: "Natural morning light through a carved wooden shutter — no strobes, keeping the quiet calm intact.",
    scatter: { x: 64, y: 10, rotate: -3 },
  },
  {
    id: "dusk",
    printNo: "04",
    title: "Ponmaalai Glow",
    tamil: "பொன்மாலை",
    image: assetUrl("/cinematic/scene03_ponmaalai_golden_hour.webp"),
    alt: "Late sunlight across the courtyard and a brass bowl of blossoms",
    location: "Pollachi Courtyard",
    time: "5:24 PM · Golden Hour",
    exif: "50mm f/1.4 · 1/800s · ISO 160",
    note: "Fifteen minutes of low amber sunlight skimming across brass urulis and fresh jasmine petals.",
    scatter: { x: 11, y: 45, rotate: 4.5 },
  },
  {
    id: "prewedding",
    printNo: "05",
    title: "Temple Colonnade",
    tamil: "நடைபயணம்",
    image: assetUrl("/images/prewedding-small.webp"),
    alt: "Couple walking hand in hand past sunlit sandstone pillars",
    location: "Thanjavur Stone Walk",
    time: "4:50 PM · Late Sun",
    exif: "85mm f/1.8 · 1/1250s · ISO 200",
    note: "Asked them to walk and talk unhurriedly while framing them through sunlit sandstone pillars.",
    scatter: { x: 40, y: 47, rotate: -4 },
  },
  {
    id: "twilight",
    printNo: "06",
    title: "Under the Lanterns",
    tamil: "இரவு",
    image: assetUrl("/cinematic/scene04_reception_twilight_lit.webp"),
    alt: "Families gathered beneath glowing lanterns at twilight reception",
    location: "Chennai Lawn Reception",
    time: "8:35 PM · Twilight",
    exif: "35mm f/1.4 · 1/200s · ISO 1600",
    note: "Balanced the exposure for warm hanging lanterns so the whole family glows against twilight.",
    scatter: { x: 68, y: 43, rotate: 3 },
  },
];

export type KeepsakeItem = {
  readonly id: string;
  readonly label: string;
  readonly tamil: string;
  readonly badge: string;
  readonly image: string;
  readonly alt: string;
  readonly description: string;
  readonly specs: readonly string[];
  readonly serviceName: string;
};

export const keepsakeItems: readonly KeepsakeItem[] = [
  {
    id: "heirloom-album",
    label: "Linen Heirloom Album",
    tamil: "திருமண ஆல்பம்",
    badge: "40 Flush-Mount Spreads",
    image: assetUrl("/images/ceremony-small.webp"),
    alt: "Handcrafted wedding album spread from a Tamil ceremony",
    description:
      "Hand-bound lay-flat spreads colour-calibrated to your wedding film, built to stay vivid for decades.",
    specs: [
      "12×12 in archival cotton rag lay-flat pages",
      "Choice of Obsidian Velvet, Maroon Suede, or Ivory Silk",
      "24k gold foil embossed couple monogram",
    ],
    serviceName: "Wedding Photography",
  },
  {
    id: "crystal-usb",
    label: "Brass & Crystal USB",
    tamil: "கிரிஸ்டல் USB",
    badge: "4K Film + Full-Res Stills",
    image: assetUrl("/cinematic/scene04_reception_twilight_lit.webp"),
    alt: "Warm twilight reception frame from a 4K Tamil wedding film",
    description:
      "Weighted brass-and-crystal keepsake drive carrying every full-resolution photograph and mastered 4K film.",
    specs: [
      "Laser-engraved couple names and wedding date",
      "Mastered 4K highlight film and full ceremony edit",
      "Uncompressed print-ready photograph archive",
    ],
    serviceName: "Wedding Films & Cinematography",
  },
  {
    id: "fine-art-prints",
    label: "Deckle-Edge Art Prints",
    tamil: "கலை அச்சுப் படங்கள்",
    badge: "20 Museum Prints",
    image: assetUrl("/images/portrait-small.webp"),
    alt: "Bridal fine-art portrait ready for archival printing",
    description:
      "Twenty tactile fine-art prints tied in raw silk twine — ready for framing or gifting to parents and elders.",
    specs: [
      "310gsm archival matte cotton paper",
      "Hand-torn deckle edges with brass display clip",
      "Curated hero portraits and ritual frames",
    ],
    serviceName: "Candid & Editorial Portraits",
  },
  {
    id: "gallery-pass",
    label: "Private Family Gallery Card",
    tamil: "குடும்ப ஆன்லைன் கேலரி",
    badge: "10-Year Cloud Archive",
    image: assetUrl("/images/candid-small.webp"),
    alt: "Candid couple moment shared in the private online family gallery",
    description:
      "A gold-foil keepsake card with your private gallery QR and PIN so family anywhere in the world can revisit the day.",
    specs: [
      "PIN-protected private family sharing link",
      "Instant mobile and full-resolution downloads",
      "Organised by chapter from Haldi to Reception",
    ],
    serviceName: "Wedding Photography",
  },
];

export const album: { name: string; quote: string; image: string }[] = [];

export const dateCheckMessage =
  "Hello Kaviarasu, I’d like to check if you’re available for our wedding. Date: ___ Place: ___";

export function whatsapp(
  text = "Hello Kaviarasu, I’d like to enquire about a photography booking.",
) {
  return `https://wa.me/${studio.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
