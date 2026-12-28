import { describe, expect, it, vi } from "vitest";
import { readPostWithAi } from "@/lib/ai-reader";

type Client = NonNullable<Parameters<typeof readPostWithAi>[2]>;

// A stand-in for the AI model. These tests never call the real API.
const fake = (reply: unknown) => ({ messages: { parse: vi.fn().mockImplementation(async () => (reply instanceof Error ? Promise.reject(reply) : reply)) } }) as unknown as Client;

const text = "Accounts Assistant needed.\nYou will process vendor invoices in Tally and reconcile vendor statements.";

describe("the optional AI reader", () => {
  it("keeps only duties that are really in the post", async () => {
    const post = await readPostWithAi(text, {}, fake({
      stop_reason: "end_turn",
      parsed_output: { title: "Accounts Assistant", duties: ["process vendor invoices in Tally", "Fly to the moon with vendors"] },
    }));
    expect(post?.duties).toEqual(["process vendor invoices in Tally"]);
    expect(post?.title).toBe("Accounts Assistant");
  });

  it.each([
    ["an error", new Error("network")],
    ["a refusal", { stop_reason: "refusal", parsed_output: null }],
    ["a cut-off answer", { stop_reason: "max_tokens", parsed_output: null }],
    ["only invented duties", { stop_reason: "end_turn", parsed_output: { title: "", duties: ["Something that is not there"] } }],
  ])("falls back to the rules after %s", async (_, reply) => {
    vi.spyOn(console, "warn").mockImplementation(() => undefined);
    expect(await readPostWithAi(text, {}, fake(reply))).toBeNull();
  });
});
