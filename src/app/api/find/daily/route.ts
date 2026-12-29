import { isTimer } from "@/lib/access";
import { getDb } from "@/lib/db";
import { DAYS, findCompanies, takeTurn } from "@/lib/engine";

export const maxDuration = 300;

/** Once a day, started by the host's timer. The times are in vercel.json. */
export async function GET(request: Request) {
  if (!isTimer(request.headers.get("authorization"))) return Response.json({ error: "Not allowed" }, { status: 401 });
  const db = await getDb();
  if (!(await takeTurn(db))) return Response.json({ skipped: "The engine ran a moment ago." });
  for await (const news of findCompanies(db, { days: DAYS.daily, startedBy: "daily" })) {
    if (news.step === "done") return Response.json({ read: news.run.read, good: news.run.good, added: news.run.added });
  }
  return Response.json({ error: "The run did not finish." }, { status: 500 });
}
