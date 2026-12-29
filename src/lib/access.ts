import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "hire-pazy";
const MIN_KEY = 16;

const digest = (text: string) => createHash("sha256").update(`hire-pazy:${text}`).digest();
const same = (a: Buffer, b: Buffer) => a.length === b.length && timingSafeEqual(a, b);

/** The secret in the private link. Short keys are ignored, because they are easy to guess. */
const accessKey = () => {
  const key = process.env.ACCESS_KEY ?? "";
  return key.length >= MIN_KEY ? key : null;
};

export function isRightKey(given: string): boolean {
  const key = accessKey();
  return key !== null && same(digest(given), digest(key));
}

/** What the cookie holds: a hash, never the key itself. */
export const ticket = (key: string) => digest(key).toString("hex");

/**
 * Real company names are only for people with the private link, unless the owner sets OPEN_LIST=yes.
 * With no key set, the hosted site shows samples and only your own computer shows the real list.
 */
export function isAllowed(cookie: string | undefined, production = process.env.NODE_ENV === "production"): boolean {
  const key = accessKey();
  if (key === null) return !production && !process.env.ACCESS_KEY;
  return cookie !== undefined && same(Buffer.from(cookie), Buffer.from(ticket(key)));
}

/** OPEN_LIST=yes shows the real list to everyone who has the address. It is off until the owner turns it on. */
export const isListOpen = () => process.env.OPEN_LIST === "yes";

export const hasPrivateLink = async () => isAllowed((await cookies()).get(COOKIE)?.value);

/** The cookie is read first even when the list is open, so Next.js never saves the page at build time. */
export const canSeeCompanies = async () => (await hasPrivateLink()) || isListOpen();

/** The daily run is started by the host's timer, which sends this secret. Without a secret it never runs. */
export function isTimer(header: string | null): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  return secret.length >= MIN_KEY && header !== null && same(digest(header), digest(`Bearer ${secret}`));
}
