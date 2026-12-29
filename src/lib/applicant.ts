import { links } from "./applicant-facts";
import type { Candidate } from "./types";

/**
 * The second candidate: Tanishq Bhakar, for the ending.
 * Internship work has no public page, so there the resume says "ask me" in place of a link.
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
      says: "At the Ministry I talked to professors who used the Innovation Ambassador portal, understood their problems, and used SQL to see who was active in each state. At Palanam I interviewed 150 parents.",
      level: "yes",
      askMe: true,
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
      says: "I use AI coding tools, and the architecture decisions are mine. I open my own pull requests, and I understand a change before I accept it.",
      level: "yes",
      proof: { url: "https://github.com/precice/precice.github.io/pull/795", quote: "Add Escape-key support to Algolia search dropdown" },
      match: [/\b(coding agents?|AI agents?)\b/i],
    },
    {
      id: "ship-and-measure",
      area: "product",
      name: "Ship, measure, repeat",
      says: "I shipped this site in 4 versions and tested it on 140 duties. It was right 77% of the time. I fixed the mistakes and got 83%.",
      level: "yes",
      proof: { url: links.thisSite, quote: "First run on new posts" },
      match: [/\bship\b[^.]*\b(measure|repeat|iterat\w*)\b|\bfirst version\b/i],
    },
  ],
  gaps: [],
};
