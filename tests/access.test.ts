import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "@/app/open/route";
import { isAllowed, ticket } from "@/lib/access";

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
