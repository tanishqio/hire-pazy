import { links } from "./applicant-facts";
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
      says: "At the Ministry of Education I owned the email change flow on 3 portals. The letter says I had \"the confidence to take ownership\".",
      level: "yes",
      proof: { url: links.letter, quote: "the confidence to take ownership of assigned tasks", scan: true },
      match: [/\bown\b[^.]*\b(problem|area|end to end)\b/i],
    },
    {
      id: "talk-to-users",
      area: "product",
      name: "Talk to users",
      says: "I interviewed 150 parents at Palanam and found why they switched the filter off. It has no public link, so I count it as partly.",
      level: "partly",
      match: [/\b(talk|speak|interview)\w*\b[^.]*\b(customers?|users?)\b|\buser research\b|\busage data\b/i],
    },
    {
      id: "choose-the-bet",
      area: "product",
      name: "Choose what to build",
      says: "For this site I wrote down the problem, the bet and how we will know. At Palanam the interviews told us what to build first.",
      level: "yes",
      proof: { url: links.thisSite, quote: "The bet" },
      match: [/\b(worth building|what to build|product sense|prioriti[sz]\w*)\b|\bmemo\b/i],
    },
    {
      id: "build-with-ai",
      area: "product",
      name: "Build with AI agents",
      says: "ColdStart, Kwik and this site went from an idea to a live site. The AI agents part has no link here, so I count it as partly.",
      level: "partly",
      match: [/\b(coding agents?|AI agents?)\b/i],
    },
    {
      id: "ship-and-measure",
      area: "product",
      name: "Ship, measure, repeat",
      says: "ColdStart is scored against answers checked by hand: 14 of 16 right, then 17 of 17. This site is on version 4.",
      level: "yes",
      proof: { url: repo, quote: "score the results against hand-checked answers" },
      match: [/\bship\b[^.]*\b(measure|repeat|iterat\w*)\b|\bfirst version\b/i],
    },
  ],
  gaps: [],
};
