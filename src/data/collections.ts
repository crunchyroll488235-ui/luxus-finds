export type Collection = {
  slug: string; name: string; title: string; description: string; heading: string; intro: string[];
  /** Product slugs in the order that suits this place, with the reason each one is here. */
  picks: [slug: string, why: string][];
  tips: { title: string; text: string }[];
  image: { src: string; alt: string }; guides: string[]; updated: string;
};

/** One page for each place hair ends up. Add a page only when it says something the others don't. */
export const collections: Collection[] = [
  {
    slug: "couches-and-beds", name: "Couches and beds", title: "Pet Hair Removers for Couches and Beds",
    description: "Reusable pet hair removers for couches, cushions, beds and blankets. See which tool suits flat cushions, which suits seams, and how to use them.",
    heading: "Pet hair removers for couches and beds",
    intro: [
      "Couches and beds are wide and soft, so the quickest tool is one that covers ground: a roller. The hair to watch for is in the seams, along the piping and down the back of the cushions, where a roller can't press flat.",
    ],
    picks: [
      ["pet-hair-roller", "Best for cushions, mattresses, comforters and blankets. Short strokes, back and forth."],
      ["pet-hair-control-kit", "If your pet also travels in the car or sheds on carpet, the kit covers those too."],
      ["pet-grooming-glove", "Use it on your pet before they get comfortable, so less hair reaches the cushions."],
    ],
    tips: [
      { title: "Work on a firm surface", text: "A roller needs something to push against. Hold a loose throw flat with your other hand, or lay it on the bed." },
      { title: "Go back and forth", text: "The drum turns both ways. Long one-way strokes tend to push hair along instead of picking it up." },
      { title: "Lift the cushions", text: "Do the tops first, then lift each cushion and roll the edges and the base underneath." },
      { title: "Check looped fabric first", text: "Bouclé, chunky knits and other looped weaves can catch on any textured tool. Try a hidden corner." },
    ],
    image: { src: "/img/pet-hair-roller-on-couch.webp", alt: "Illustration of the Luxus Finds roller on a beige couch cushion" }, guides: ["how-to-use-a-pet-hair-roller", "how-to-use-a-grooming-glove", "reusable-pet-hair-remover-vs-lint-roller"], updated: "2026-12-24",
  },
  {
    slug: "cars-and-carpets", name: "Cars and carpets", title: "Pet Hair Removers for Car Seats and Carpet",
    description: "Tools for the pet hair a vacuum leaves behind in car carpet, mats, seats and household rugs. What to use where, and the order that saves time.",
    heading: "Pet hair removers for car seats and carpet",
    intro: [
      "Car carpet is short, dense and rough, which is why hair weaves into it and a vacuum glides over the top. It has to be loosened before it can be lifted. That is a scraper's job. A roller then finishes the seats.",
    ],
    picks: [
      ["pet-hair-detailing-scraper", "Best for footwells, mats, the cargo area, rugs and stair edges."],
      ["pet-hair-roller", "Best for fabric seats and seat backs once the carpet is done."],
      ["pet-hair-control-kit", "Both of the above in one box, with a glove for your pet before the drive."],
    ],
    tips: [
      { title: "Loosen, then lift", text: "Scrape in short strokes towards you until the hair gathers in a line. Pick it up or vacuum it straight away." },
      { title: "Change direction", text: "Hair lies in more than one direction. Go over the same patch again at a right angle." },
      { title: "Start high, finish low", text: "Seats first, then the footwells. Hair you miss on the seats falls to the floor." },
      { title: "Go gently on trim", text: "Keep a toothed edge away from leather, screens and painted trim. It is for carpet and fabric." },
    ],
    image: { src: "/img/pet-hair-scraper-on-car-seat.webp", alt: "Illustration of the Luxus Finds detailing scraper gathering hair on a dark fabric car seat" }, guides: ["get-pet-hair-out-of-car-carpet"], updated: "2026-12-24",
  },
  {
    slug: "clothes-and-coats", name: "Clothes and coats", title: "Pet Hair Removers for Clothes and Coats",
    description: "Take pet hair off coats, knitwear and pants without peeling sticky sheets. How a reusable roller compares, and how to use one on clothes.",
    heading: "Pet hair removers for clothes and coats",
    intro: [
      "Dark wool shows every hair, and the hurry before you leave the house is when you find out the lint roller is empty. A reusable roller is always ready, provided the garment is lying flat.",
    ],
    picks: [
      ["pet-hair-roller", "Best for coats, jackets, pants and blankets laid on a flat surface."],
      ["pet-hair-control-kit", "The roller for clothes, with a glove to catch hair before it reaches them."],
    ],
    tips: [
      { title: "Lay it down", text: "Put the coat on a bed or table and hold the hem taut. Rolling a coat while you are wearing it gives the drum nothing to turn against." },
      { title: "Collar and shoulders first", text: "Hair gathers where you lean back and where your pet rests their head." },
      { title: "Be careful with fine fabric", text: "Test silk, fine knits and anything looped on an inside seam before you start." },
      { title: "Before the wash, not after", text: "Roll clothes before washing. Wet hair clings to fabric and ends up on everything else in the drum." },
    ],
    image: { src: "/img/pet-hair-roller-on-coat.webp", alt: "Illustration of the Luxus Finds roller held against a dark wool coat with pet hair on the lapels" }, guides: ["reusable-pet-hair-remover-vs-lint-roller", "how-to-use-a-pet-hair-roller"], updated: "2026-12-24",
  },
];
export const collection = (slug: string) => collections.find((c) => c.slug === slug);
