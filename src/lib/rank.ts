import { type Lead, resumeForLead } from "./leads";
import { pazy } from "./pazy";
import { FEW_DUTIES, type Resume } from "./resume";

export interface Ranked {
  lead: Lead;
  resume: Resume;
  points: number;
  /** Short reasons shown beside the company. */
  why: string[];
}

const DAY = 86_400_000;

/**
 * Best companies first. Simple on purpose, so a sales person can check it:
 * the match score, plus or minus a few points for the reasons shown on screen.
 */
export function rankLeads(leads: Lead[], today = new Date()): Ranked[] {
  return leads
    .map((lead) => {
      const resume = resumeForLead(lead);
      const why: string[] = [];
      let points = resume.match.score;

      const days = lead.posted ? Math.max(0, Math.floor((today.getTime() - Date.parse(lead.posted)) / DAY)) : null;
      if (days === null) {
        points -= 10;
        why.push("Date not known");
      } else if (days <= 14) {
        points += 10;
        why.push(days === 0 ? "Posted today" : days === 1 ? "Posted yesterday" : `Posted ${days} days ago`);
      } else if (days > 45) {
        points -= 10;
        why.push(`Old post, ${days} days`);
      }

      const tool = resume.tools.find((item) => item.listed);
      if (tool) {
        points += 10;
        why.push(`Uses ${tool.name}`);
      }
      if (lead.source === "hand") {
        points += 5;
        why.push("Checked by hand");
      }
      if (resume.match.duties.length < FEW_DUTIES) {
        points -= 25;
        why.push("Few duties in the post");
      }
      return { lead, resume, points, why };
    })
    .sort((a, b) => b.points - a.points || a.lead.company.localeCompare(b.lead.company));
}

/** Work that companies ask for and Pazy does not do, most asked first. */
export function missingSkills(resumes: Resume[]): { name: string; companies: number }[] {
  return pazy.gaps
    .map((gap) => ({ name: gap.name, companies: resumes.filter((resume) => resume.match.duties.some((duty) => duty.gaps.some((item) => item.id === gap.id))).length }))
    .filter((gap) => gap.companies > 0)
    .sort((a, b) => b.companies - a.companies);
}
