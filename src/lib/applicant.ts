import type { Candidate } from "./types";

const repo = "https://github.com/tanishqio/cold-emailing-for-startups";

/**
 * The second candidate: Tanishq Bhakar. He follows the same rule as Pazy.
 * Work without a public link stays at "partly".
 */
export const applicant: Candidate = {
  name: "Tanishq",
  skills: [
    {
      id: "own-it",
      area: "product",
      name: "Own a problem alone",
      says: "I built ColdStart alone, from the first idea to the live site.",
      level: "yes",
      proof: { url: "https://cold-emailing-for-startups.vercel.app", quote: "Made by Tanishq Bhakar" },
      match: [/\bown\b[^.]*\b(problem|area|end to end)\b/i],
    },
    {
      id: "talk-to-users",
      area: "product",
      name: "Talk to users",
      says: "I interviewed 150 parents as a product intern at Palanam. That work has no public link, so I count it as partly.",
      level: "partly",
      match: [/\b(talk|speak|interview)\w*\b[^.]*\b(customers?|users?)\b|\buser research\b|\busage data\b/i],
    },
    {
      id: "choose-the-bet",
      area: "product",
      name: "Choose what to build",
      says: "I wrote down the problem, the bet and the score for this site before you opened it.",
      level: "yes",
      proof: { url: "https://github.com/tanishqio/hire-pazy", quote: "The bet" },
      match: [/\b(worth building|what to build|product sense|prioriti[sz]\w*)\b|\bmemo\b/i],
    },
    {
      id: "build-with-ai",
      area: "product",
      name: "Build with AI agents",
      says: "I took ColdStart from an idea to a live site. The AI agents part has no link here, so I count it as partly.",
      level: "partly",
      match: [/\b(coding agents?|AI agents?)\b/i],
    },
    {
      id: "ship-and-measure",
      area: "product",
      name: "Ship, measure, repeat",
      says: "I score ColdStart against answers checked by hand and keep shipping. About 50 people have checked it out.",
      level: "yes",
      proof: { url: repo, quote: "score the results against hand-checked answers" },
      match: [/\bship\b[^.]*\b(measure|repeat|iterat\w*)\b|\bfirst version\b/i],
    },
  ],
  gaps: [],
};
