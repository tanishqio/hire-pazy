"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { canSeeCompanies } from "@/lib/access";
import { getDb } from "@/lib/db";
import { getLead, saveVote } from "@/lib/leads";

const Vote = z.object({ id: z.string().min(1).max(200), vote: z.enum(["good", "bad", "none"]) });

/** Saves the answer to "Would you send it?". Checks the access again, because anyone can call an action. */
export async function vote(form: FormData) {
  const parsed = Vote.safeParse({ id: form.get("id"), vote: form.get("vote") });
  if (!parsed.success || !(await canSeeCompanies())) return;
  const db = await getDb();
  if (!(await getLead(db, parsed.data.id))) return;
  await saveVote(db, parsed.data.id, parsed.data.vote === "none" ? null : parsed.data.vote === "good");
  revalidatePath("/companies", "layout");
}
