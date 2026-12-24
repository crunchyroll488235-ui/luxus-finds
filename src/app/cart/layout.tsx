import type { ReactNode } from "react";
import { pageMeta } from "@/lib/seo";
export const metadata = pageMeta({ title: "Your Cart", description: "The pet hair tools in your Luxus Finds cart.", path: "/cart", index: false });
export default ({ children }: { children: ReactNode }) => children;
