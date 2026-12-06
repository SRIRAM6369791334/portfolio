import {
  Aperture,
  Camera,
  Clapperboard,
  Film,
  Heart,
  ScanFace,
} from "lucide-react";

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

export const hero = {
  // The hero headline and copy live in index.html so they paint before JS.
  image: "/images/hero.webp",
  smallImage: "/images/hero-small.webp",
  alt: "A bride and groom sharing a quiet moment in a stone mandapam",
};

export const profile = {
  image: "/images/about.webp",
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
    image: "/images/ceremony.webp",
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
    image: "/cinematic/scene04_reception_twilight_lit.webp",
    imageAlt: "Families gather beneath lanterns in the twilight courtyard",
    deliverables: ["Feature film", "Teaser reel", "Ambient sound mix"],
    icon: Film,
  },
  {
    name: "Pre-Wedding Shoots",
    focus:
      "A walk together in familiar surroundings, with time for the light to change.",
    text: "Time together in a setting that feels like you, with room to slow down.",
    image: "/images/prewedding.webp",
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
    image: "/images/events.webp",
    imageAlt: "Wedding guests laughing under warm chandeliers",
    deliverables: ["Candid coverage", "Family portraits", "Fast turnaround"],
    icon: Aperture,
  },
  {
    name: "Candid Photography",
    focus:
      "A glance across the room or a hand on a shoulder while everyone else watches the ceremony.",
    text: "Natural, observant photographs of the moments that unfold on their own.",
    image: "/images/candid.webp",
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
    image: "/cinematic/scene02_muhurtham_wide_ceremony.webp",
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
  poster: "/images/studio-reel-poster.webp",
  source: "/images/studio-reel.mp4",
  embed: "",
  description: "Studio showreel",
};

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

export const album: { name: string; quote: string; image: string }[] = [];

export const dateCheckMessage =
  "Hello Kaviarasu, I’d like to check if you’re available for our wedding. Date: ___ Place: ___";

export function whatsapp(
  text = "Hello Kaviarasu, I’d like to enquire about a photography booking.",
) {
  return `https://wa.me/${studio.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
