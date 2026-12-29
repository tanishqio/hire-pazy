import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/open/route";
import { GET as daily } from "@/app/api/find/daily/route";
import { isAllowed, isListOpen, isTimer, ticket } from "@/lib/access";

const KEY = "a-long-secret-key-for-tests";
const setKey = (value: string) => vi.stubEnv("ACCESS_KEY", value);
afterEach(() => vi.unstubAllEnvs());

describe("the private link", () => {
  it("opens the real list only with the right cookie", () => {
    setKey(KEY);
    expect(isAllowed(ticket(KEY), true)).toBe(true);
    expect(isAllowed(undefined, true)).toBe(false);
    expect(isAllowed("wrong", true)).toBe(false);
    expect(isAllowed(KEY, true)).toBe(false);
  });

  it("stays closed on the hosted site when no key is set", () => {
    setKey("");
    expect(isAllowed(undefined, true)).toBe(false);
    expect(isAllowed(ticket(""), true)).toBe(false);
  });

  it("stays closed everywhere when the key is too short", () => {
    setKey("short");
    expect(isAllowed(ticket("short"), true)).toBe(false);
    expect(isAllowed(undefined, false)).toBe(false);
  });

  it("is open on your own computer when no key is set", () => {
    setKey("");
    expect(isAllowed(undefined, false)).toBe(true);
  });

  it("opens the list to everyone only when the owner writes yes", () => {
    for (const value of ["", "no", "true", "1"]) {
      vi.stubEnv("OPEN_LIST", value);
      expect(isListOpen()).toBe(false);
    }
    vi.stubEnv("OPEN_LIST", "yes");
    expect(isListOpen()).toBe(true);
    // The private link, which also guards the AI reader, does not change.
    setKey(KEY);
    expect(isAllowed(undefined, true)).toBe(false);
  });

  it("sets a cookie without the key in it, and removes the key from the address", () => {
    setKey(KEY);
    const good = GET(new Request(`https://site.test/open?key=${KEY}`));
    expect(good.headers.get("location")).toBe("/companies");
    expect(good.headers.get("set-cookie")).toMatch(/HttpOnly/i);
    expect(good.headers.get("set-cookie")).toMatch(/Secure/i);
    expect(good.headers.get("set-cookie")).not.toContain(KEY);
    expect(GET(new Request("https://site.test/open?key=wrong")).headers.get("set-cookie")).toBeNull();
    expect(GET(new Request("https://site.test/open")).headers.get("set-cookie")).toBeNull();
  });
});

describe("the daily timer", () => {
  it("runs only with the right secret", async () => {
    vi.stubEnv("CRON_SECRET", KEY);
    expect(isTimer(`Bearer ${KEY}`)).toBe(true);
    expect(isTimer(KEY)).toBe(false);
    expect(isTimer(null)).toBe(false);
    expect((await daily(new Request("https://site.test/api/find/daily"))).status).toBe(401);
  });

  it("never runs when no secret, or a short one, is set", () => {
    for (const secret of ["", "short"]) {
      vi.stubEnv("CRON_SECRET", secret);
      expect(isTimer(`Bearer ${secret}`)).toBe(false);
    }
  });
});
