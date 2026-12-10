export interface Artist {
  id: string;
  index: string;
  name: string;
  role: string;
  tagline: string;
  bio: string;
  image: string;
  alt: string;
  latest: string;
}

export const ARTISTS: Artist[] = [
  {
    id: "zeon",
    index: "01",
    name: "ZEON",
    role: "Recording Artist",
    tagline: "The Sonic Architect",
    bio: "Zeon cut his first vocals in a garage off 108th on a laptop with one blown speaker, learning to mix by turning everything down until only the low end told the truth. 'Super Nova' took four years and three engineers; the one that finally landed rebuilt the room around his voice — 808s poured like slabs, strings entering where the air should be. He still mixes standing up, and he still won't let anyone else touch the drums.",
    image: "/images/artist-zeon.webp",
    alt: "Portrait of Zeon in a black tailored jacket with a gold chain, lit by golden spotlight against darkness",
    latest: "Super Nova — Album",
  },
  {
    id: "nara",
    index: "02",
    name: "NARA VOSS",
    role: "Recording Artist",
    tagline: "Velvet Over Concrete",
    bio: "Nara Voss sang in a church choir in Inglewood until the director told her she was singing too quiet. She isn't anymore. 'Midnight Standard' is six songs cut between one and four in the morning, mostly live, one take each, the room mic left open so you can hear the building settle. Her voice is the label's argument: something that soft only holds if the drums underneath are that heavy.",
    image: "/images/artist-nara.webp",
    alt: "Portrait of Nara Voss with gold-cuffed braids in red backlight and haze",
    latest: "Midnight Standard — EP",
  },
  {
    id: "marrow",
    index: "03",
    name: "KID MARROW",
    role: "Recording Artist",
    tagline: "Pressure From Below",
    bio: "Kid Marrow sold his first two hundred CDs out of a trunk at the Slauson swap meet and can still tell you which one went last. 'Redline' is the tempo of a street learned from the traffic on it — sirens in a tunnel, tires on wet asphalt. He records three or four songs a week and throws most of them away. The ones he keeps don't need a hook; the pressure is the hook.",
    image: "/images/artist-marrow.webp",
    alt: "Portrait of Kid Marrow in a black hoodie under a golden beam against a concrete wall",
    latest: "Redline — Single",
  },
  {
    id: "sable",
    index: "04",
    name: "SABLE",
    role: "Producer / DJ",
    tagline: "Architect of the Sound",
    bio: "Sable is the reason a 3168 record sounds like a 3168 record. She came up cutting beats for local rappers at fifty dollars a track and learned low end by feeling it in a parking structure at four in the morning. Every record on this label passes her desk: she strips a mix down to bass and voice, sits with it, and adds nothing until it sounds expensive. She treats frequency like material — cut it, polish it, set it in gold.",
    image: "/images/artist-sable.webp",
    alt: "Portrait of Sable at a glowing mixing console in a dark studio",
    latest: "Concrete Royalty — Compilation",
  },
];

export interface Release {
  id: string;
  title: string;
  artist: string;
  type: string;
  year: string;
  image: string;
  alt: string;
  audio?: string;
  /** one row per platform — the link opens the record on that platform */
  streaming: { platform: "Spotify" | "Apple Music" | "YouTube Music"; href: string }[];
}


const q = (s: string) => encodeURIComponent(s.trim());

/** Platform search for a record — resolves to the release on that service. */
function streaming(title: string, artist: string, extra = "") {
  const term = `${artist} ${title} ${extra}`.trim();
  return [
    { platform: "Spotify" as const, href: `https://open.spotify.com/search/${q(term)}` },
    { platform: "Apple Music" as const, href: `https://music.apple.com/us/search?term=${q(term)}` },
    { platform: "YouTube Music" as const, href: `https://music.youtube.com/search?q=${q(term)}` },
  ];
}

export const RELEASES: Release[] = [
  {
    id: "supernova",
    streaming: streaming("Super Nova", "Zeon"),
    title: "SUPER NOVA",
    artist: "ZEON",
    type: "Album",
    year: "2026",
    image: "/images/release-supernova.webp",
    alt: "Super Nova album artwork — a gold cosmic explosion across black space with red embers",
  },
  {
    id: "royalty",
    streaming: streaming("Concrete Royalty", "3168"),
    title: "CONCRETE ROYALTY",
    artist: "3168 · SABLE",
    type: "Compilation",
    year: "2025",
    image: "/images/release-royalty.webp",
    alt: "Concrete Royalty artwork — a gold crown on cracked concrete under a spotlight",
  },
  {
    id: "midnight",
    streaming: streaming("Midnight Standard", "Nara Voss"),
    title: "MIDNIGHT STANDARD",
    artist: "NARA VOSS",
    type: "EP",
    year: "2025",
    image: "/images/release-midnight.webp",
    alt: "Midnight Standard artwork — a night skyline through a rain-streaked window",
  },
  {
    id: "redline",
    streaming: streaming("Redline", "Kid Marrow"),
    audio: "/audio/otf-mastered.mp3",
    title: "REDLINE",
    artist: "KID MARROW",
    type: "Single",
    year: "2026",
    image: "/images/release-redline.webp",
    alt: "Redline artwork — gold and red light lines racing across wet black asphalt",
  },
];

export interface Product {
  id: string;
  name: string;
  price: number;
  category: "Apparel" | "Vinyl";
  spec: string;
  edition: string;
  badge?: "NEW" | "LTD";
  status: "in-stock" | "sold-out";
  image: string;
  alt: string;
}

/**
 * Drop 001. Listed at final prices; the drop opens to the label list first and
 * nothing ships until the run is cut. Sold-out lines are the artist/crew
 * allocation, already spoken for.
 */
export const PRODUCTS: Product[] = [
  {
    id: "tag-tee-black",
    name: "TAG TEE — BLACK",
    price: 45,
    category: "Apparel",
    spec: "240gsm cotton · two-pass print",
    edition: "Open edition",
    badge: "NEW",
    status: "in-stock",
    image: "/images/merch-tag-tee-dark.webp",
    alt: "Black heavyweight t-shirt with the red 3168 tag printed across the chest, on concrete",
  },
  {
    id: "gold-hoodie",
    name: "GOLD LINE HOODIE",
    price: 180,
    category: "Apparel",
    spec: "480gsm brushed fleece · gold embroidery",
    edition: "Edition of 300 · numbered",
    status: "in-stock",
    image: "/images/merch-hoodie.webp",
    alt: "Black heavyweight hoodie with a small gold embroidered 3168 mark",
  },
  {
    id: "sampler-lp",
    name: "3168 SAMPLER LP",
    price: 32,
    category: "Vinyl",
    spec: '12" black vinyl · tag sleeve',
    edition: "Edition of 500",
    badge: "LTD",
    status: "in-stock",
    image: "/images/merch-sampler-lp-dark.webp",
    alt: "White record sleeve with the red 3168 tag beside a black vinyl record on concrete",
  },
  {
    id: "statement-tee",
    name: "3168 STATEMENT TEE",
    price: 85,
    category: "Apparel",
    spec: "260gsm oversized · metallic gold print",
    edition: "Edition of 500",
    badge: "LTD",
    status: "sold-out",
    image: "/images/merch-tee.webp",
    alt: "Oversized black t-shirt with a gold 3168 print and a red underline",
  },
  {
    id: "tag-tee-white",
    name: "TAG TEE — WHITE",
    price: 45,
    category: "Apparel",
    spec: "240gsm cotton · two-pass print",
    edition: "Open edition",
    badge: "NEW",
    status: "in-stock",
    image: "/images/merch-tag-tee-white-dark.webp",
    alt: "White heavyweight t-shirt with the red 3168 tag printed across the chest, on dark concrete",
  },
  {
    id: "tag-cap",
    name: "TAG 5-PANEL CAP",
    price: 40,
    category: "Apparel",
    spec: "Cotton twill · red embroidered tag",
    edition: "Open edition",
    status: "in-stock",
    image: "/images/merch-tag-cap-dark.webp",
    alt: "Black five-panel cap with the red 3168 tag embroidered on the front",
  },
  {
    id: "supernova-vinyl",
    name: "SUPER NOVA — GOLD VINYL",
    price: 120,
    category: "Vinyl",
    spec: "180g double LP · gold centre label",
    edition: "Edition of 1,000",
    badge: "LTD",
    status: "sold-out",
    image: "/images/merch-vinyl.webp",
    alt: "Black vinyl record with a gold 3168 centre label under low light",
  },
  {
    id: "snapback",
    name: "3168 SNAPBACK",
    price: 95,
    category: "Apparel",
    spec: "Six-panel wool · gold emblem",
    edition: "Edition of 500",
    status: "in-stock",
    image: "/images/merch-cap.webp",
    alt: "Black snapback cap with a gold embroidered 3168 emblem",
  },
];

export const STATS = [
  { value: "04", label: "Signed Artists" },
  { value: "12", label: "Releases" },
  { value: "38M", label: "Streams" },
  { value: "01", label: "Standard" },
];

export const NAV_ITEMS = [
  { label: "Artists", href: "/artists" },
  { label: "Releases", href: "/releases" },
  { label: "Merch", href: "/merch" },
  { label: "Manifesto", href: "/manifesto" },
  { label: "Contact", href: "/contact" },
];

export const CONTACT_TYPES = [
  { value: "demo", label: "Demo Submission" },
  { value: "booking", label: "Booking" },
  { value: "press", label: "Press" },
  { value: "general", label: "General" },
] as const;

export type ContactType = (typeof CONTACT_TYPES)[number]["value"];

export const LEGAL_LINKS = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
  { label: "DMCA", href: "/dmca" },
  { label: "Accessibility", href: "/accessibility" },
];

/** Where the label can actually be heard. Swap for profile URLs once claimed. */
export const LISTEN_LINKS = [
  { label: "Spotify", href: `https://open.spotify.com/search/${q("3168 Label")}` },
  { label: "Apple Music", href: `https://music.apple.com/us/search?term=${q("3168 Label")}` },
  { label: "YouTube Music", href: `https://music.youtube.com/search?q=${q("3168 Label")}` },
];

/** Public inbox for demos, press and everything else. */
export const LABEL_EMAIL = "hello@3168label.com";

