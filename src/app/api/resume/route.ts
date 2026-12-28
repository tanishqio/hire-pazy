import { z } from "zod";
import { aiReaderOn, readPostWithAi } from "@/lib/ai-reader";
import { hasPrivateLink } from "@/lib/access";
import { MAX_POST } from "@/lib/reader";
import { resumeFor, resumeFromText } from "@/lib/resume";

const Body = z.object({
  text: z.string().trim().min(40, "Please paste the full job post.").max(MAX_POST, "This text is too long. Please paste only the job post."),
  title: z.string().trim().max(120).optional(),
  company: z.string().trim().max(120).optional(),
});

export async function POST(request: Request) {
  const body = Body.safeParse(await request.json().catch(() => null));
  if (!body.success) {
    return Response.json({ error: body.error.issues[0]?.message ?? "Please paste a job post." }, { status: 400 });
  }
  const { text, title, company } = body.data;
  // AI costs money, so only people with the private link can use it, even when the list is open.
  const read = aiReaderOn() && (await hasPrivateLink()) ? await readPostWithAi(text, { title, company }) : null;
  const resume = read ? resumeFor(read, "ai") : resumeFromText(text, { title, company });
  if (!resume) {
    return Response.json({ error: "I could not find any duties in this text. Please paste the part that lists the work." }, { status: 422 });
  }
  return Response.json(resume);
}
