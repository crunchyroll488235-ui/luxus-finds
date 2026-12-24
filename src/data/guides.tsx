import Link from "next/link";
import type { ReactNode } from "react";

export type Guide = {
  slug: string; title: string; seoTitle: string; description: string; lead: string; minutes: number;
  image: { src: string; alt: string; note: string }; sections: { heading: string; body: ReactNode }[]; faqs?: [string, string][];
  products: string[]; collections: string[]; published: string; updated: string;
};
const Out = ({ href, children }: { href: string; children: ReactNode }) => <a href={href} rel="noopener">{children}</a>;
const day = "2026-12-24";

/** Written for people who need the answer. Outside facts carry their source. No health claims. */
export const guides: Guide[] = [
  {
    slug: "get-pet-hair-out-of-car-carpet", title: "How to get pet hair out of car carpet", seoTitle: "How to Get Pet Hair Out of Car Carpet", minutes: 4,
    description: "Vacuum not picking up dog hair in the car? Loosen it first. A step-by-step method for carpet, mats, seats and seams, with the tools worth using.",
    lead: "A vacuum pulls on hair that is loose. In a car, most of it isn't. Loosen it first and the vacuum suddenly starts working.",
    image: { src: "/img/guide-pet-hair-scraper-toothed-edge.webp", alt: "Black pet hair scraper with a toothed edge and an orange finger ring", note: "3D rendering of our detailing scraper" },
    sections: [
      { heading: "Why the vacuum leaves it behind", body: <p>Car carpet is short, stiff and tightly packed so it can survive shoes. Every time your pet turns round, their hair is pressed down between those fibers. It isn't lying on the carpet any more. It's woven into it.</p> },
      { heading: "What you need", body: <ul><li>A tool with some grip: a <Link href="/products/pet-hair-detailing-scraper">toothed pet hair scraper</Link>, a rubber brush, or a damp rubber glove</li><li>A vacuum with a narrow nozzle</li><li>A <Link href="/products/pet-hair-roller">reusable roller</Link> for the seats</li><li>Good light. A phone flashlight held low across the carpet shows what you've missed</li></ul> },
      { heading: "The method, step by step", body: <ol>
        <li><strong>Take the mats out.</strong> Shake them, then do them on the ground where you can press properly.</li>
        <li><strong>Do the seats before the floor.</strong> Roll the seat backs and bases with short strokes. Whatever falls will be picked up later.</li>
        <li><strong>Scrape a small patch of carpet.</strong> Pull towards you in short strokes until the hair gathers in a line. When <Out href="https://hagerty.com/media/maintenance-and-tech/sweating-the-details-how-to-remove-pet-hair-from-your-car/">Hagerty</Out> tested tools for this, their favorite was a brush used the same way: short strokes to pile the hair up, then the vacuum.</li>
        <li><strong>Vacuum the line straight away.</strong> Left alone, it works its way back in.</li>
        <li><strong>Go again at a right angle.</strong> You'll be surprised how much was lying the other way.</li>
        <li><strong>Finish the edges.</strong> Seat rails, the seam where the carpet meets the sill, and the sides of the cargo area. Use the narrow end of the scraper.</li>
      </ol> },
      { heading: "If it still won't move", body: <p>Try a little moisture. <Out href="https://www.whole-dog-journal.com/lifestyle/dog-gear/gear-and-products/how-to-get-dog-hair-out-of-the-car/">Whole Dog Journal</Out> recommends a damp rubber squeegee or wet rubber gloves, because the dampness helps loosen the hair so it bunches into clumps you can pick off. Keep it damp rather than soaking, and leave the doors open until it dries. Go easy with abrasive stones, which can fray carpet if you press hard.</p> },
      { heading: "Making it easier next time", body: <p>A washable blanket over the back seat saves more time than any tool. So does a couple of minutes with a <Link href="/products/pet-grooming-glove">grooming glove</Link> before you set off, while the loose hair is still on your pet.</p> },
    ],
    faqs: [["Will a scraper damage car carpet?", "Used with light pressure on carpet and mats, a toothed edge is made for the job. Test a hidden spot first, and keep it off leather and trim."], ["Can I use a lint roller?", "For loose hair on seats, yes. On car carpet the sheets fill up quickly and leave the embedded hair where it is."]],
    products: ["pet-hair-detailing-scraper", "pet-hair-roller", "pet-hair-control-kit"], collections: ["cars-and-carpets"], published: day, updated: day,
  },
  {
    slug: "reusable-pet-hair-remover-vs-lint-roller", title: "Reusable pet hair remover or lint roller: which should you buy?", seoTitle: "Reusable Pet Hair Remover vs Lint Roller", minutes: 4,
    description: "An honest comparison of reusable pet hair rollers and sticky lint rollers: where each works better, what each costs to keep using, and who should buy which.",
    lead: "We sell the reusable kind, so weigh this accordingly. There are still jobs where a sticky roller is the better buy, and we'll say which.",
    image: { src: "/img/guide-reusable-pet-hair-roller-open.webp", alt: "Reusable pet hair roller with its smoked lid open, showing the empty chamber", note: "3D rendering of our roller" },
    sections: [
      { heading: "How they work", body: <p>A lint roller is tape on a tube. Hair sticks to it, the sheet fills, you peel it and start another. A reusable roller has a fabric drum with bristles that work in both directions. Rolling back and forth picks hair up and passes it to a chamber, which you <Link href="/guides/how-to-use-a-pet-hair-roller">open and empty</Link>.</p> },
      { heading: "Side by side", body: <div className="tablewrap"><table><thead><tr><th scope="col">What matters</th><th scope="col">Sticky lint roller</th><th scope="col">Reusable roller</th></tr></thead><tbody>
        <tr><th scope="row">A coat you're already wearing</th><td>Better. Sticks with almost no pressure</td><td>Needs the coat laid flat</td></tr>
        <tr><th scope="row">A whole couch</th><td>Works, but uses many sheets</td><td>Better. Empty the chamber and carry on</td></tr>
        <tr><th scope="row">Fine or looped fabric</th><td>Usually safe if the tape is mild</td><td>Test first</td></tr>
        <tr><th scope="row">Hair deep in carpet</th><td>Poor</td><td>Poor. Use a <Link href="/products/pet-hair-detailing-scraper">scraper</Link></td></tr>
        <tr><th scope="row">What you throw away</th><td>Every used sheet</td><td>Only the hair</td></tr>
        <tr><th scope="row">What you keep buying</th><td>Refills</td><td>Nothing</td></tr>
      </tbody></table></div> },
      { heading: "Buy a lint roller if", body: <p>You mostly need to tidy the outfit you have on, you travel with hand luggage, or you have one short-haired pet and a leather couch. A small one in the car is useful whatever else you own.</p> },
      { heading: "Buy a reusable one if", body: <p>You clean the <Link href="/collections/couches-and-beds">couch or bed</Link> every week, you go through refills, or you're tired of finding the roller empty. The heavier the shedding, the sooner it makes sense.</p> },
      { heading: "Working out the cost for yourself", body: <p>Count the sheets you use in a normal week and multiply by 52. Divide by the sheets in a refill, then multiply by what you pay for one. That's your yearly spend. Compare it with the price of a <Link href="/products/pet-hair-roller">reusable roller</Link>, and you have an answer that fits your home better than any average we could quote.</p> },
    ],
    faqs: [["Do reusable rollers lose their grip?", "The drum has no glue to dry out. Keep it clear of matted hair, and follow the care instructions that come with your roller."], ["Can I use one on clothes?", "Yes, on a flat surface. Lay the garment on a bed or table and hold it taut."]],
    products: ["pet-hair-roller", "pet-hair-control-kit"], collections: ["clothes-and-coats", "couches-and-beds"], published: day, updated: day,
  },
  {
    slug: "how-to-use-a-pet-hair-roller", title: "How to use and empty a self-cleaning pet hair roller", seoTitle: "How to Use a Self-Cleaning Pet Hair Roller", minutes: 3,
    description: "First-time setup, the rolling technique that works, how to empty the chamber, and what to check when a reusable pet hair roller stops picking up.",
    lead: "Most disappointing first tries come down to two things: long strokes and a soft surface. Both are easy to fix.",
    image: { src: "/img/guide-pet-hair-roller-handle-chamber.webp", alt: "Pet hair roller with its lid open and the gray handle stored inside the chamber", note: "3D rendering of our roller" },
    sections: [
      { heading: "Setting it up", body: <ol><li>Press the button with the paw on it. The smoked lid swings up.</li><li>Take the handle out of the chamber.</li><li>Push it into the round socket until it clicks.</li><li>Close the lid.</li></ol> },
      { heading: "The technique", body: <p>Press down firmly and make short strokes, a hand's length or so, back and forth over the same spot. You should feel the drum turn each time you change direction. That turning is what moves the hair into the chamber. One long sweep in a single direction mostly pushes hair along.</p> },
      { heading: "Give it something firm", body: <p>The drum turns because the fabric pushes back. Couch cushions and mattresses are ideal. Hold a blanket flat. Lay <Link href="/collections/clothes-and-coats">coats and pants</Link> on a bed instead of rolling them on the hanger.</p> },
      { heading: "Emptying it", body: <p>Press the button, lift the lid and tip the hair into the trash. Little and often is best, because a packed chamber has nowhere to put more hair. Check the ends of the drum too, where long hair likes to wind itself round.</p> },
      { heading: "When it stops picking up", body: <ul><li><strong>The chamber is full.</strong> Empty it.</li><li><strong>The drum is matted.</strong> Pick the hair off the fabric by hand.</li><li><strong>The strokes are too long.</strong> Shorten them.</li><li><strong>It's the wrong surface.</strong> Deep carpet and tight corners need a <Link href="/products/pet-hair-detailing-scraper">scraper</Link>.</li></ul> },
    ],
    products: ["pet-hair-roller", "pet-hair-control-kit"], collections: ["couches-and-beds", "clothes-and-coats"], published: day, updated: day,
  },
  {
    slug: "how-to-use-a-grooming-glove", title: "How to use a grooming glove on a dog or cat", seoTitle: "How to Use a Grooming Glove on a Dog or Cat", minutes: 3,
    description: "Introduce a grooming glove without a fuss, stroke in the right direction, and know when your pet needs a proper brush instead. With sources.",
    lead: "The point of a grooming glove is that it doesn't feel like grooming. Keep it that way and most pets will let you carry on.",
    image: { src: "/img/guide-pet-grooming-glove-tips.webp", alt: "Gray pet grooming glove with rows of small rounded tips across the palm", note: "3D rendering of our glove" },
    sections: [
      { heading: "The first time", body: <p>Let them sniff it. Stroke them with your bare hand as usual, then swap to the glove for a few strokes on the back or shoulders, and stop while they're still enjoying it. A minute is plenty.</p> },
      { heading: "How to stroke", body: <ul><li>Follow the direction the coat grows</li><li>Use the pressure you'd use for a normal stroke</li><li>Start on the back and sides, where most pets like being touched</li><li>Leave the face, belly, paws and tail unless your pet is relaxed about them</li><li>Peel the hair off the palm when it fills up</li></ul> },
      { heading: "How often", body: <p>A few minutes, a few times a week, is a reasonable habit. For dogs, <Out href="https://vetmed.tamu.edu/news/pet-talk/reduce-dog-shedding">Texas A&amp;M's veterinary school</Out> suggests brushing at least three to four times a week for 5 to 10 minutes. The <Out href="https://www.akc.org/expert-advice/health/managing-dog-shedding/">American Kennel Club</Out> says heavy shedders may need it several times a week, or even daily at their peak.</p> },
      { heading: "When a glove isn't enough", body: <p>A glove lifts loose hair from the surface. It won't clear a thick undercoat or undo a tangle, so long and double-coated pets still need a brush or comb. Never pull at a mat. If you notice bald patches, sore skin or a sudden change in shedding, talk to your vet.</p> },
      { heading: "And the hair that still escapes", body: <p>Some always will. A <Link href="/products/pet-hair-roller">reusable roller</Link> handles the couch, and a <Link href="/products/pet-hair-detailing-scraper">scraper</Link> the carpet. Or keep all three together in the <Link href="/products/pet-hair-control-kit">kit</Link>.</p> },
    ],
    faqs: [["Can I use one glove on both a dog and a cat?", "Clean the hair off between pets, and check your vet's advice first if either has a skin problem."]],
    products: ["pet-grooming-glove", "pet-hair-control-kit"], collections: ["couches-and-beds"], published: day, updated: day,
  },
];
export const guide = (slug: string) => guides.find((g) => g.slug === slug);
