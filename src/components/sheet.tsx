import type { ReactNode } from "react";
import type { Column } from "@/lib/areas";
import { contacts } from "@/lib/pazy-facts";
import type { Verdict } from "@/lib/types";

const BOOK = { text: "Book a call", url: "https://www.pazy.io/bookdemo" };

/** The building blocks of the colourful A4 resume. */
export function Sheet({ title, side, button = BOOK, children }: { title: string; side?: string; button?: { text: string; url: string }; children: ReactNode }) {
  return (
    <article className="sheet">
      <header className="sheet-head">
        <h2>{title}</h2>
        {side && <p>{side}</p>}
        <a className="call" href={button.url} {...(button.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
          {`${button.text}\u00a0↗`}
        </a>
      </header>
      {children}
    </article>
  );
}

type Colour = "dark" | "blue" | "lime" | "red" | "mint" | "cream" | "coral";

export function Tile({ colour, className = "", children }: { colour: Colour; className?: string; children: ReactNode }) {
  return <section className={`tile tile-${colour} ${className}`}>{children}</section>;
}

/** A huge number with a small label. With a link, the label opens the proof. */
export function Big({ value, label, url }: { value: ReactNode; label: ReactNode; url?: string }) {
  return (
    <div className="big">
      <strong>{value}</strong>
      <span>{url ? <Proof url={url}>{label}</Proof> : label}</span>
    </div>
  );
}

export function Proof({ url, children }: { url: string; children: ReactNode }) {
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {children}
      <i aria-hidden="true" className="arrow">
        {"\u00a0↗"}
      </i>
    </a>
  );
}

const ORDER: Verdict[] = ["no", "partly", "yes"];
const WORD: Record<Verdict, string> = { yes: "Yes", partly: "Partly", no: "No" };

export function Legend({ counts }: { counts?: Record<Verdict, number> }) {
  return (
    <ul className="legend">
      {[...ORDER].reverse().map((verdict) => (
        <li key={verdict}>
          <i className={`fill-${verdict}`} />
          {counts && `${counts[verdict]} `}
          {WORD[verdict]}
        </li>
      ))}
    </ul>
  );
}

const describe = (column: Column) => `${column.name}: ${column.counts.yes} yes, ${column.counts.partly} partly, ${column.counts.no} no`;

/** Each column is 100% of one kind of work. The numbers are duties. */
export function ShareColumns({ data }: { data: Column[] }) {
  return (
    <ul className="columns">
      {data.map((column) => (
        <li key={column.name} title={describe(column)}>
          <div className="column" role="img" aria-label={describe(column)}>
            {ORDER.filter((verdict) => column.counts[verdict] > 0).map((verdict) => (
              <span key={verdict} className={`fill-${verdict}`} style={{ flexGrow: column.counts[verdict] }}>
                {column.counts[verdict] / column.total > 0.09 ? column.counts[verdict] : ""}
              </span>
            ))}
          </div>
          <b>{column.name}</b>
        </li>
      ))}
    </ul>
  );
}

/** Each block is one duty. */
export function BlockColumns({ data, rows = 3 }: { data: Column[]; rows?: number }) {
  const tallest = Math.max(...data.map((column) => column.total), rows);
  return (
    <ul className={`columns ${rows === 1 ? "long-names" : ""}`}>
      {data.map((column) => (
        <li key={column.name} title={describe(column)}>
          <div className="column blocks" role="img" aria-label={describe(column)}>
            {ORDER.flatMap((verdict) =>
              Array.from({ length: column.counts[verdict] }, (_, index) => (
                <span key={`${verdict}${index}`} className={`fill-${verdict}`} style={{ height: `calc(${100 / tallest}% - 0.8mm)` }} />
              )),
            )}
          </div>
          <b>{column.name}</b>
        </li>
      ))}
    </ul>
  );
}

export function ContactTile() {
  return (
    <Tile colour="dark" className="contact-tile">
      <h3>Contact</h3>
      <ul>
        {contacts.map((contact) => (
          <li key={contact.url}>
            <span>{contact.label}</span>
            <a href={contact.url} {...(contact.url.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
              {contact.text}
            </a>
          </li>
        ))}
      </ul>
      <p className="by-line">Independent project by Tanishq Bhakar. Not made by Pazy. Customer numbers are Pazy&apos;s own claims. The arrow opens the page they come from.</p>
    </Tile>
  );
}
