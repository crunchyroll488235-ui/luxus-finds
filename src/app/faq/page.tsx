import { pageMeta } from "@/lib/seo";
import type { ReactNode } from "react";
import { Page, Todo } from "@/components/Page";

export const metadata = pageMeta({ title: "Pet Hair Tool Questions and Answers", description: "Answers about the Luxus Finds roller, detailing scraper and grooming glove: refills, handle, emptying the chamber, and what each tool is for.", path: "/faq" });
const qa: [string, ReactNode][] = [
  ["Does the roller need sticky sheets or refills?", "No. The fabric drum lifts the hair and passes it to a chamber behind it. You empty the chamber and carry on."],
  ["Where is the handle?", "Inside the roller. Press the button, lift the lid, take the handle out, and push it into the round socket on the back until it clicks."],
  ["Do I roll one way or both?", "Both. The bristles work in either direction, so go back and forth."],
  ["How do I empty it?", "Press the button. The smoked lid swings up and the hair is in the chamber."],
  ["What is the detailer for?", "Carpets, car mats and tight corners, where a roller can't turn. Hold it through the finger ring and draw it towards you."],
  ["How many gloves are in the kit?", "One, for the hand you pet with."],
  ["Can I wash the roller?", <Todo key="w">washing instructions. The roller carton shows a washing step, but the print isn't readable in the photos</Todo>],
  ["Which hand does the glove fit, and what size is it?", <Todo key="g">left, right or both, and the size range</Todo>],
];
export default function Faq() {
  return <Page title="Questions" lead="How things work, in plain words. If yours isn't here, send us a message."><div>{qa.map(([q, a]) => <details className="qa" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></Page>;
}
