import type { ReactNode } from "react";
/** Marks a fact the owner still has to supply. Visible on purpose. */
export const Todo = ({ children }: { children: ReactNode }) => <span className="todo">To confirm: {children}</span>;
export const Page = ({ title, lead, children }: { title: string; lead?: ReactNode; children: ReactNode }) => (
  <article className="page"><div className="wrap"><h1 className="t1">{title}</h1><div className="cols2"><div>{lead && <p className="lead">{lead}</p>}</div><div className="prose">{children}</div></div></div></article>
);
