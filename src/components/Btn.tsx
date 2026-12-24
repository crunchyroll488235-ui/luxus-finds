import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

type Extra = { children: ReactNode; under?: ReactNode; tone?: "light" | "dark"; full?: boolean };
const inside = (children: ReactNode, under?: ReactNode) => (<><span aria-hidden="true">{under ?? children}</span><span>{children}</span></>);

export const BtnLink = ({ children, under, tone, full, ...p }: Extra & ComponentProps<typeof Link>) => (
  <Link {...p} className={`btn${full ? " full" : ""}`} data-tone={tone}>{inside(children, under)}</Link>
);
export const Btn = ({ children, under, tone, full, ...p }: Extra & ComponentProps<"button">) => (
  <button type="button" {...p} className={`btn${full ? " full" : ""}`} data-tone={tone}>{inside(children, under)}</button>
);
