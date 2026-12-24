export type Category = "kit" | "home" | "grooming";

export type Photo = {
  src: string;
  alt: string;
  /** cut-outs float on a colour field; photos fill it */
  kind: "cutout" | "photo";
  ground: "putty" | "violet" | "black" | "copper" | "white";
  note?: string;
};

export type Product = {
  slug: string;
  name: string;
  short: string;
  line: string;
  description: string;
  category: Category;
  priceCents: number;
  stock: number;
  featured: number;
  photos: Photo[];
  features: { title: string; text: string }[];
  steps: string[];
  details: [label: string, value: string][];
  film?: "roller" | "box";
  related: string[];
};

export const categories: { id: Category; label: string }[] = [
  { id: "kit", label: "The kit" },
  { id: "home", label: "Home and car" },
  { id: "grooming", label: "Grooming" },
];

/**
 * Copy rule: every statement below is printed on the Luxus Finds box, printed on the
 * roller carton, or visible in the supplied footage. Prices and stock are samples.
 */
export const catalogue: Product[] = [
  {
    slug: "pet-hair-control-kit",
    name: "Pet Hair Control Kit",
    short: "The kit",
    line: "Roller, detailer and grooming glove, in one box.",
    description:
      "Three tools for the three places hair ends up: the furniture, the corners, and the pet it came from. No sticky sheets and no refills.",
    category: "kit",
    priceCents: 4800,
    stock: 40,
    featured: 1,
    photos: [
      { src: "/img/box-front.webp", alt: "The Luxus Finds box, putty coloured with a violet butterfly", kind: "cutout", ground: "violet" },
      { src: "/img/box-open.webp", alt: "The box open, showing a black interior with a copper butterfly", kind: "photo", ground: "black" },
      { src: "/img/kit.webp", alt: "Roller, detailer and glove together", kind: "cutout", ground: "copper" },
      { src: "/img/box-contents.webp", alt: "Roller carton and grooming glove packed in the box", kind: "photo", ground: "putty", note: "As it arrives" },
    ],
    features: [
      { title: "Reusable", text: "No sticky sheets. No refills. Just roll, open, and empty." },
      { title: "One box, three jobs", text: "A roller for wide surfaces, a detailer for corners, a glove for the pet." },
      { title: "Made for", text: "Couches, beds, car seats, carpets, clothes and everything your pet loves." },
    ],
    steps: [
      "Roll the roller back and forth, then press to open and empty.",
      "Scrape carpets, car mats and tight corners with the detailer.",
      "Pet your pet with the glove to lift loose hair while you cuddle.",
    ],
    details: [
      ["In the box", "1 self-cleaning pet hair roller, 1 detailing scraper, 1 grooming glove"],
      ["Refills", "None needed"],
      ["Made in", "China"],
    ],
    film: "box",
    related: ["pet-hair-roller", "detailer", "grooming-glove"],
  },
  {
    slug: "pet-hair-roller",
    name: "Self-Cleaning Pet Hair Roller",
    short: "The roller",
    line: "Roll. Open. Empty.",
    description:
      "Push and pull it across the couch. Bristles that work in both directions pass the hair to a chamber behind the drum. Press the button, lift the lid, empty it.",
    category: "home",
    priceCents: 2400,
    stock: 60,
    featured: 2,
    photos: [
      { src: "/img/roller.webp", alt: "The roller, white body, smoked lid and grey handle", kind: "cutout", ground: "putty" },
      { src: "/img/roller-open.webp", alt: "Lid lifted to show the handle stored inside the roller", kind: "photo", ground: "violet", note: "From our own footage" },
      { src: "/img/roller-drum.webp", alt: "Underside of the roller showing the fabric drum", kind: "photo", ground: "violet", note: "From our own footage" },
      { src: "/img/scene-couch.webp", alt: "Illustration of the roller on a couch", kind: "photo", ground: "putty", note: "Illustration" },
    ],
    features: [
      { title: "No sticky sheets", text: "The fabric drum lifts the hair, so there is nothing to peel and nothing to rebuy." },
      { title: "Works both ways", text: "Bidirectional bristles collect on the push and on the pull." },
      { title: "The handle travels inside", text: "It arrives stored in the chamber and clicks into place without tools." },
      { title: "One button", text: "Press, and the smoked lid swings up for emptying." },
    ],
    steps: ["Press the button and take the handle out.", "Click the handle into the back of the roller.", "Roll back and forth.", "Press again, lift the lid and empty."],
    details: [
      ["Best on", "Couches, beds, car seats, clothes"],
      ["Refills", "None needed"],
      ["Colour", "White and grey, smoked lid"],
      ["Made in", "China"],
    ],
    film: "roller",
    related: ["pet-hair-control-kit", "detailer", "grooming-glove"],
  },
  {
    slug: "detailer",
    name: "Detailing Scraper",
    short: "The detailer",
    line: "For the hair that has moved in.",
    description:
      "A hand-held scraper with a toothed edge all the way round, for carpets, car mats and the tight corners a roller can't turn in.",
    category: "home",
    priceCents: 1400,
    stock: 60,
    featured: 3,
    photos: [
      { src: "/img/detailer.webp", alt: "The black detailer with an orange finger ring", kind: "cutout", ground: "copper" },
      { src: "/img/scene-carpet.webp", alt: "Illustration of the detailer on a carpet", kind: "photo", ground: "putty", note: "Illustration" },
      { src: "/img/scene-car.webp", alt: "Illustration of the detailer on a car seat", kind: "photo", ground: "black", note: "Illustration" },
    ],
    features: [
      { title: "Teeth on every side", text: "Turn it in your hand and there is always an edge that fits." },
      { title: "A ring for your finger", text: "Hold it through the ring for control in small spaces." },
      { title: "No refills", text: "Pick the hair off the edge and carry on." },
    ],
    steps: ["Hold it through the finger ring.", "Draw it towards you in short strokes.", "Lift the gathered hair away."],
    details: [
      ["Best on", "Carpets, car mats, tight corners"],
      ["Refills", "None needed"],
      ["Made in", "China"],
    ],
    related: ["pet-hair-control-kit", "pet-hair-roller", "grooming-glove"],
  },
  {
    slug: "grooming-glove",
    name: "Grooming Glove",
    short: "The glove",
    line: "It feels like being stroked, because it is.",
    description:
      "Put it on and pet your pet. The soft tips lift loose hair while you cuddle, before it reaches the couch.",
    category: "grooming",
    priceCents: 1200,
    stock: 60,
    featured: 4,
    photos: [
      { src: "/img/glove.webp", alt: "Grey grooming glove with raised tips and a mesh back", kind: "cutout", ground: "violet" },
      { src: "/img/box-contents.webp", alt: "The glove as packed in the box", kind: "photo", ground: "putty", note: "As it arrives" },
    ],
    features: [
      { title: "Petting, with benefits", text: "Lifts loose hair while you cuddle." },
      { title: "Mesh back", text: "Open mesh over the hand and cuff." },
      { title: "One glove", text: "Sold singly, for the hand you pet with." },
    ],
    steps: ["Slip it on.", "Stroke in the direction the coat grows.", "Peel the hair off the palm."],
    details: [
      ["In the pack", "1 glove"],
      ["Made in", "China"],
    ],
    related: ["pet-hair-control-kit", "pet-hair-roller", "detailer"],
  },
];

export const bySlug = (slug: string) => catalogue.find((p) => p.slug === slug);
