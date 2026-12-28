import type { Verdict } from "@/lib/types";

const LABEL: Record<Verdict, string> = { yes: "✓ Yes", partly: "◐ Partly", no: "✕ No" };

/** Always a sign and a word, so it also works in black and white. */
export function VerdictTag({ verdict }: { verdict: Verdict }) {
  return <span className={`verdict verdict-${verdict}`}>{LABEL[verdict]}</span>;
}
