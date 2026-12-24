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
  /** Longer copy and questions shown lower on the product page. */
  about: string[];
  faqs: [question: string, answer: string][];
  /** Search title and description. Unique for every product. */
  seo: { title: string; description: string };
  /** Real codes only. Leave null until you have them: they are printed on the packaging or come from GS1. */
  gtin: string | null;
  sku: string | null;
  collections: string[];
  guides: string[];
  /** Date the page content last changed, used in the sitemap. */
  updated: string;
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
      { src: "/img/pet-hair-control-kit-box.webp", alt: "The Luxus Finds box, putty coloured with a violet butterfly", kind: "cutout", ground: "violet" },
      { src: "/img/pet-hair-control-kit-box-open.webp", alt: "The box open, showing a black interior with a copper butterfly", kind: "photo", ground: "black" },
      { src: "/img/pet-hair-control-kit-tools.webp", alt: "Roller, detailer and glove together", kind: "cutout", ground: "copper" },
      { src: "/img/pet-hair-control-kit-contents.webp", alt: "Roller carton and grooming glove packed in the box", kind: "photo", ground: "putty", note: "As it arrives" },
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
    about: [
      "Pet hair doesn't stay in one place, and one tool rarely suits every place it goes. A roller is quick on a couch cushion but can't turn inside a car footwell. A scraper gets into the footwell but would take all evening on a couch. A glove does neither, but it catches loose hair before it lands anywhere.",
      "The kit puts all three in one printed box: the self-cleaning roller for wide, soft surfaces, the detailing scraper for carpets, car mats and tight corners, and one grooming glove for your pet. None of them uses sticky sheets, so there is nothing to refill.",
    ],
    faqs: [
      ["What comes in the kit?", "One self-cleaning pet hair roller, one detailing scraper and one grooming glove, packed in the Luxus Finds box."],
      ["Do I need to buy refills?", "No. None of the three tools uses sheets, tape or cartridges."],
      ["Which tool should I start with?", "The glove, then the roller, then the detailer. Lift loose hair from your pet first, roll the couch and beds, and finish the seams, carpets and car."],
    ],
    seo: { title: "Pet Hair Control Kit: Roller, Scraper, Glove", description: "One box for pet hair on couches, carpets, car seats and clothes: a self-cleaning roller, a detailing scraper and a grooming glove. No sticky sheets, no refills." },
    gtin: null, sku: null, collections: ["couches-and-beds", "cars-and-carpets", "clothes-and-coats"], guides: ["reusable-pet-hair-remover-vs-lint-roller", "get-pet-hair-out-of-car-carpet"], updated: "2026-12-24",
    related: ["pet-hair-roller", "pet-hair-detailing-scraper", "pet-grooming-glove"],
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
      { src: "/img/self-cleaning-pet-hair-roller.webp", alt: "The roller, white body, smoked lid and gray handle", kind: "cutout", ground: "putty" },
      { src: "/img/pet-hair-roller-open-lid-handle-inside.webp", alt: "Lid lifted to show the handle stored inside the roller", kind: "photo", ground: "violet", note: "From our own footage" },
      { src: "/img/pet-hair-roller-fabric-drum.webp", alt: "Underside of the roller showing the fabric drum", kind: "photo", ground: "violet", note: "From our own footage" },
      { src: "/img/pet-hair-roller-on-couch.webp", alt: "Illustration of the roller on a couch", kind: "photo", ground: "putty", note: "Illustration" },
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
      ["Color", "White and gray, smoked lid"],
      ["Made in", "China"],
    ],
    film: "roller",
    about: [
      "A lint roller stops working when the sheet is full. This one doesn't have a sheet. A fabric drum picks up hair as you push and pull, and passes it to a chamber behind the drum. When the chamber fills, you press the button with the paw on it, lift the smoked lid and empty it.",
      "It arrives with the handle stored inside the chamber. Take it out, push it into the round socket on the back, and it clicks into place without tools.",
      "It suits wide, fairly flat fabric: couch cushions, beds, blankets, car seats and coats. For seams, carpet and corners, use the detailing scraper.",
    ],
    faqs: [
      ["Does it need sticky sheets or batteries?", "It uses no sticky sheets and no refills. You work it by hand: the drum turns as you push and pull."],
      ["Should I roll in one direction?", "No. The bristles work both ways, so short strokes back and forth are best."],
      ["How do I empty it?", "Press the button, lift the lid and tip the hair out. Then close the lid until it clicks."],
      ["Will it work on carpet?", "It is made for couches, beds, car seats and clothes. For hair that has worked down into carpet, the detailing scraper is the better tool."],
    ],
    seo: { title: "Reusable Pet Hair Roller, Self-Cleaning", description: "A reusable pet hair roller for couches, beds, car seats and clothes. Bristles work both ways, one button opens the chamber. No sticky sheets, no refills." },
    gtin: null, sku: null, collections: ["couches-and-beds", "clothes-and-coats", "cars-and-carpets"], guides: ["how-to-use-a-pet-hair-roller", "reusable-pet-hair-remover-vs-lint-roller"], updated: "2026-12-24",
    related: ["pet-hair-control-kit", "pet-hair-detailing-scraper", "pet-grooming-glove"],
  },
  {
    slug: "pet-hair-detailing-scraper",
    name: "Pet Hair Detailing Scraper",
    short: "The detailer",
    line: "For the hair that has moved in.",
    description:
      "A hand-held pet hair scraper with a toothed edge all the way round, for carpets, car mats and the tight corners a roller can't turn in.",
    category: "home",
    priceCents: 1400,
    stock: 60,
    featured: 3,
    photos: [
      { src: "/img/pet-hair-detailing-scraper.webp", alt: "The black detailer with an orange finger ring", kind: "cutout", ground: "copper" },
      { src: "/img/pet-hair-scraper-on-carpet.webp", alt: "Illustration of the detailer on a carpet", kind: "photo", ground: "putty", note: "Illustration" },
      { src: "/img/pet-hair-scraper-on-car-seat.webp", alt: "Illustration of the detailer on a car seat", kind: "photo", ground: "black", note: "Illustration" },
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
    about: [
      "Some hair doesn't sit on the surface. It works down between carpet fibers, along the piping of a car seat, into the step edge of a stair. A vacuum passes over it because nothing has loosened it first.",
      "The detailer is the loosening tool. It has a toothed edge all the way round a shape that is narrow at one end and broad at the other, so you can turn it to suit the gap. Hold it through the orange ring, draw it towards you in short strokes, and the hair gathers into a line you can lift off or vacuum up.",
    ],
    faqs: [
      ["What is it for?", "Carpets, car mats and tight corners: the places a roller can't turn in."],
      ["Do I still need to vacuum?", "It helps. Scrape first to bring the hair up, then vacuum or pick up what has gathered."],
      ["Can I use it on delicate fabric?", "Try a hidden spot first and use light pressure. It is meant for carpets and mats rather than fine or looped fabric."],
    ],
    seo: { title: "Pet Hair Scraper for Carpets and Car Mats", description: "A hand-held pet hair scraper with a toothed edge all the way round. Lifts embedded hair from carpets, car mats and tight corners a roller can't reach." },
    gtin: null, sku: null, collections: ["cars-and-carpets"], guides: ["get-pet-hair-out-of-car-carpet"], updated: "2026-12-24",
    related: ["pet-hair-control-kit", "pet-hair-roller", "pet-grooming-glove"],
  },
  {
    slug: "pet-grooming-glove",
    name: "Pet Grooming Glove",
    short: "The glove",
    line: "It feels like being stroked, because it is.",
    description:
      "Put it on and pet your pet. The soft tips lift loose hair while you cuddle, before it reaches the couch.",
    category: "grooming",
    priceCents: 1200,
    stock: 60,
    featured: 4,
    photos: [
      { src: "/img/pet-grooming-glove.webp", alt: "Gray grooming glove with raised tips and a mesh back", kind: "cutout", ground: "violet" },
      { src: "/img/pet-hair-control-kit-contents.webp", alt: "The glove as packed in the box", kind: "photo", ground: "putty", note: "As it arrives" },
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
    about: [
      "The easiest hair to clean up is the hair that never lands. A few minutes with the glove lifts loose hair straight from the coat, while your pet thinks they are simply being stroked.",
      "Small rounded tips cover the palm and fingers, with open mesh across the back of the hand and the cuff. When the palm fills, peel the hair away and carry on.",
      "It is a tool for loose surface hair. It doesn't replace a brush or comb for tangles or a thick undercoat.",
    ],
    faqs: [
      ["How many gloves do I get?", "One, for the hand you pet with."],
      ["Which way should I stroke?", "Along the direction the coat grows, with light pressure. Stop if your pet isn't enjoying it."],
      ["Does it replace brushing?", "No. It is good for loose hair between brushing sessions. Tangles and thick undercoats still need a brush or comb."],
    ],
    seo: { title: "Pet Grooming Glove for Loose Hair", description: "A grooming glove that lifts loose hair while you pet your dog or cat. Soft rounded tips on the palm, open mesh on the back. One glove, no refills." },
    gtin: null, sku: null, collections: [], guides: ["how-to-use-a-grooming-glove"], updated: "2026-12-24",
    related: ["pet-hair-control-kit", "pet-hair-roller", "pet-hair-detailing-scraper"],
  },
];

export const bySlug = (slug: string) => catalogue.find((p) => p.slug === slug);
