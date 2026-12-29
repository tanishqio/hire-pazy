import { sieve } from "@/lib/sieve";

const number = new Intl.NumberFormat("en-IN");

/** The posts that are left after each rule. Each bar is what remains, so the bars get shorter. */
export function Sieve({ read, good, dropped }: { read: number; good: number; dropped: Parameters<typeof sieve>[0]["dropped"] }) {
  const lines = sieve({ read, dropped });
  const width = (left: number) => `${Math.max(0.6, (left / Math.max(read, 1)) * 100)}%`;
  return (
    <ol className="sieve">
      <li>
        <span>Job posts read</span>
        <div>
          <i style={{ width: "100%" }} />
        </div>
        <b>{number.format(read)}</b>
      </li>
      {lines.map((line, index) => (
        <li key={line.label} style={{ animationDelay: `${(index + 1) * 0.16}s` }}>
          <span>{line.label}</span>
          <div>
            <i style={{ width: width(line.left) }} />
          </div>
          <b>{`-${number.format(line.dropped)}`}</b>
        </li>
      ))}
      <li className="sieve-end" style={{ animationDelay: `${(lines.length + 1) * 0.16}s` }}>
        <span>Good companies left</span>
        <div>
          <i style={{ width: width(good) }} />
        </div>
        <b>{number.format(good)}</b>
      </li>
    </ol>
  );
}
