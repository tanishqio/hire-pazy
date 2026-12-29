import { canSeeCompanies } from "@/lib/access";
import { getDb } from "@/lib/db";
import { DAYS, findCompanies, type News, REST, takeTurn } from "@/lib/engine";
import { resumeForLead } from "@/lib/leads";

export const maxDuration = 300;

/** One line of news for the page. A new company carries only what the page shows. */
export type Line = Exclude<News, { step: "done" }> | { step: "done"; added: { id: string; company: string; role: string; score: number }[] } | { step: "failed"; error: string };

/** The "Find new companies" button. Answers with one JSON line for each step, while it happens. */
export async function POST() {
  if (!(await canSeeCompanies())) return Response.json({ error: "Only people with the private link can start the engine." }, { status: 403 });
  const db = await getDb();
  if (!(await takeTurn(db))) return Response.json({ error: `The engine ran a moment ago. It rests ${REST} minutes between two runs.` }, { status: 429 });

  const text = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      // The run goes on when the visitor leaves, so the companies are still saved.
      const send = (line: Line) => {
        try {
          controller.enqueue(text.encode(`${JSON.stringify(line)}\n`));
        } catch {
          // The page is closed.
        }
      };
      try {
        for await (const news of findCompanies(db, { days: DAYS.button, startedBy: "button" })) {
          if (news.step !== "done") send(news);
          else send({ step: "done", added: news.leads.map((lead) => ({ id: lead.id, company: lead.company, role: lead.role, score: resumeForLead(lead).match.score })).sort((a, b) => b.score - a.score) });
        }
      } catch (problem) {
        console.error(problem);
        send({ step: "failed", error: "The job search did not answer. Nothing was changed." });
      }
      try {
        controller.close();
      } catch {
        // Already closed.
      }
    },
  });
  return new Response(body, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
