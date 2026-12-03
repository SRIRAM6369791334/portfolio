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
  ["Home", "home"],
  ["Portfolio", "portfolio"],
  ["Films", "films"],
  ["Contact", "contact"],
  ["About", "about"],
  ["Services", "services"],
] as const;

export const hero = {
  firstLine: "Capturing Moments.",
  secondLine: "Preserving Emotions.",
  image: "/images/hero.webp",
  smallImage: "/images/hero-small.webp",
  alt: "A bride and groom sharing a quiet moment in a stone mandapam",
};

export const profile = {
  image: "/images/about.webp",
  alt: "Illustrative portrait of a photographer holding a camera",
  intro:
    "I’m Kaviarasu, a wedding and lifestyle photographer drawn to the moments that happen in between. The quick glance, the unplanned laughter, the quiet after the ceremony.",
  philosophy:
    "My approach is simple. Give people room to be themselves, pay attention to the light, and make photographs that feel like being there again.",
};

export const categories = [
  "All",
  "Wedding",
  "Engagement",
  "Pre-Wedding",
  "Candid Photography",
  "Events",
  "Portraits",
] as const;
export type Category = (typeof categories)[number];

export const photographs = [
  {
    id: "ceremony",
    title: "A vow in gold",
    category: "Wedding",
    alt: "Tamil bridal ceremony surrounded by flowers",
  },
  {
    id: "candid",
    title: "In between",
    category: "Candid Photography",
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
    category: "Engagement",
    alt: "Henna-adorned hands exchanging rings",
  },
  {
    id: "events",
    title: "All together",
    category: "Events",
    alt: "Wedding guests laughing under warm chandeliers",
  },
  {
    id: "prewedding",
    title: "An afternoon for two",
    category: "Pre-Wedding",
    alt: "Couple walking past sunlit heritage architecture",
  },
] as const;

export const services = [
  {
    name: "Wedding Photography",
    text: "The rituals, portraits and spontaneous moments that make your day yours.",
    icon: Camera,
  },
  {
    name: "Wedding Videography",
    text: "Wedding films that hold onto the movement, voices and atmosphere of the day.",
    icon: Film,
  },
  {
    name: "Pre-Wedding Shoots",
    text: "Time together in a setting that feels like you, with room to slow down.",
    icon: Heart,
  },
  {
    name: "Event Photography",
    text: "Considered coverage of celebrations, gatherings and milestone occasions.",
    icon: Aperture,
  },
  {
    name: "Candid Photography",
    text: "Natural, observant photographs of the moments that unfold on their own.",
    icon: ScanFace,
  },
  {
    name: "Video Editing & Colour Grading",
    text: "An edit shaped around your story, with considered pacing, sound and colour.",
    icon: Clapperboard,
  },
];

export const film = {
  title: "A day in golden light",
  poster: "/images/hero.webp",
  source: "/images/studio-reel.mp4",
  embed: "",
  description: "Illustrative studio reel",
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

export const album = [
  {
    name: "Sample couple A",
    quote: "The small moments are the ones we keep coming back to.",
    image: "/images/candid.webp",
  },
  {
    name: "Sample couple B",
    quote:
      "Looking through the album feels like spending the day together again.",
    image: "/images/ceremony.webp",
  },
  {
    name: "Sample couple C",
    quote: "We loved seeing the day through the eyes of the people around us.",
    image: "/images/prewedding.webp",
  },
];

export function whatsapp(
  text = "Hello Kaviarasu, I’d like to enquire about a photography booking.",
) {
  return `https://wa.me/${studio.phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
}
