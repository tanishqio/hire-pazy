import { NextResponse } from "next/server";
import { COOKIE, isRightKey, ticket } from "@/lib/access";

/** The private link: /open?key=... remembers the visitor for 30 days and drops the key from the address bar. */
export function GET(request: Request) {
  const url = new URL(request.url);
  const key = url.searchParams.get("key") ?? "";
  // A relative address, so it also works behind a proxy.
  const reply = new NextResponse(null, { status: 303, headers: { Location: "/companies" } });
  if (isRightKey(key)) {
    reply.cookies.set(COOKIE, ticket(key), {
      httpOnly: true,
      sameSite: "lax",
      secure: url.protocol === "https:" || Boolean(process.env.VERCEL),
      path: "/",
      maxAge: 60 * 60 * 24 * 30,
    });
  }
  return reply;
}
