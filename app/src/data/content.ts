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
    image: "/images/artist-zeon.jpg",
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
    image: "/images/artist-nara.jpg",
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
    image: "/images/artist-marrow.jpg",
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
    image: "/images/artist-sable.jpg",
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
    image: "/images/release-supernova.jpg",
    alt: "Super Nova album artwork — a gold cosmic explosion across black space with red embers",
  },
  {
    id: "royalty",
    streaming: streaming("Concrete Royalty", "3168"),
    title: "CONCRETE ROYALTY",
    artist: "3168",
    type: "Compilation",
    year: "2025",
    image: "/images/release-royalty.jpg",
    alt: "Concrete Royalty artwork — a gold crown on cracked concrete under a spotlight",
  },
  {
    id: "midnight",
    streaming: streaming("Midnight Standard", "Nara Voss"),
    title: "MIDNIGHT STANDARD",
    artist: "NARA VOSS",
    type: "EP",
    year: "2025",
    image: "/images/release-midnight.jpg",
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
    image: "/images/release-redline.jpg",
    alt: "Redline artwork — gold and red light lines racing across wet black asphalt",
  },
];

export interface DropPiece {
  id: string;
  name: string;
  line: "Gold Line" | "Tag Line";
  detail: string;
  spec: string;
  image: string;
  alt: string;
}

/**
 * The first drop. Three pieces exist in sample, none are for sale yet — this
 * page tells the truth about that and takes names for the day it changes.
 */
export const FIRST_DROP: DropPiece[] = [
  {
    id: "tag-tee",
    name: "Tag Tee — First Run",
    line: "Tag Line",
    detail:
      "240gsm cotton, cut boxy, the red tag printed in two passes so the ink sits in the cloth instead of on it. Fifty pieces go to the artists and the crew before a single one is sold.",
    spec: "Sample approved · run of 200",
    image: "/images/merch-tag-tee-dark.jpg",
    alt: "Black t-shirt with the red 3168 tag printed across the chest, on concrete under a warm light",
  },
  {
    id: "gold-hoodie",
    name: "Gold Line Hoodie",
    line: "Gold Line",
    detail:
      "480gsm brushed fleece, gold thread embroidered and numbered at the hem. Cut and sewn in a single run, in a single colour, and never restocked once it's gone.",
    spec: "Pattern cut · run of 300",
    image: "/images/merch-hoodie.jpg",
    alt: "Black heavyweight hoodie with a small gold embroidered 3168 mark",
  },
  {
    id: "sampler-lp",
    name: "3168 Sampler LP",
    line: "Tag Line",
    detail:
      "180 grams, tag sleeve, four sides of the catalogue pressed at the speed it was mastered for. Cut from the same masters as the digital, so the low end survives the trip.",
    spec: "Lacquer cut · run of 500",
    image: "/images/merch-vinyl.jpg",
    alt: "Black vinyl record with a gold 3168 centre label under low light",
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

