import type { Change } from "./pazy-facts";

/** Public links only. No phone number in this file, because the code is public. */
export const links = {
  email: "mailto:bhakartanishq@gmail.com",
  github: "https://github.com/tanishqio",
  linkedin: "https://www.linkedin.com/in/tanishqbhakar/",
  leetcode: "https://leetcode.com/u/Tanishq__/",
  letter: "https://drive.google.com/file/d/13K4ihWlbOBEvj5BVHVmPv9sNloYPe8eh/view",
  thisSite: "https://github.com/tanishqio/hire-pazy",
};

export interface Internship {
  place: string;
  role: string;
  dates: string;
  what: string;
  /** Before and after. "size" is only for the height of the bar, and each pair has its own scale. */
  changes: Change[];
}

/** Numbers from the internships are Tanishq's own. That work is not public, so they have no link. */
export const ministry: Internship = {
  place: "Ministry of Education's Innovation Cell",
  role: "SDE Intern, AICTE Headquarters",
  dates: "Jun to Nov 2025",
  what: "I worked on the backend of a portal with about 15,000 visits a day.",
  changes: [
    { customer: "5 times the users", label: "on the portal at the same time", before: { text: "800", size: 800 }, after: { text: "4,000", size: 4000 } },
    { customer: "Pages load fast", label: "slowest pages at peak time", before: { text: "6 s", size: 6 }, after: { text: "0.9 s", size: 0.9 } },
    { customer: "No waiting", label: "to ask for a certificate", before: { text: "8 s", size: 8 }, after: { text: "0.15 s", size: 0.15 } },
    // days
    { customer: "Requests closed", label: "to change an email or institute", before: { text: "3 weeks", size: 21 }, after: { text: "2 days", size: 2 } },
  ],
};

export const palanam: Internship = {
  place: "Palanam Technology",
  role: "SDE Intern",
  dates: "Jul to Aug 2024",
  what: "A browser extension that keeps YouTube safe for children.",
  changes: [
    { customer: "Families stay", label: "still using it after 4 weeks", before: { text: "52%", size: 52 }, after: { text: "68%", size: 68 } },
    { customer: "Bullying caught", label: "in Hindi and Hinglish videos", before: { text: "61%", size: 61 }, after: { text: "84%", size: 84 } },
    { customer: "Always on", label: "sessions the filter covers", before: { text: "70%", size: 70 }, after: { text: "99.5%", size: 99.5 } },
  ],
};

export interface Rare {
  name: string;
  /** One in this many people or teams. */
  oneIn: number;
  detail: string;
  url?: string;
}

/** How rare each one is. The sums are in the comments. */
export const rare: Rare[] = [
  // 68,766 teams and about 271 winners
  { name: "Smart India Hackathon 2025", oneIn: 250, detail: "National Winner, team leader", url: "https://www.linkedin.com/posts/tanishqbhakar_sih2025-smartindiahackathon-nationalwinners-ugcPost-7405340055839547392-3AQ_/" },
  // about 19,000 students and 200 seats
  { name: "Adobe AI Education Summit 2026", oneIn: 95, detail: "invited to attend" },
  // 1,65,730 sign-ups and about 2,000 semi-finalists
  { name: "Flipkart GRiD 8.0", oneIn: 83, detail: "National Semi-finalist", url: "https://drive.google.com/file/d/1EieK6bvhRM8MJmssP3pMm2z3HRCOa-m6/view" },
  // top 4.79% on 29 Dec 2026
  { name: "LeetCode Knight", oneIn: 21, detail: "rating 1,899", url: links.leetcode },
  // 60,000 applicants and 3,000 seats
  { name: "Amazon ML Summer School 2025", oneIn: 20, detail: "selected by a test", url: "https://drive.google.com/file/d/1QYcpP2PsnzeYQeNbmFp3kNRMkYssN9zX/view" },
];

/** This site, as the last piece of work. The numbers are in the README and the changelog. */
export const thisSite = {
  versions: [
    { name: "One post, one resume", what: "Paste a job post and Pazy applies." },
    { name: "Finds companies", what: "A finder, a list and a database." },
    { name: "Worth opening", what: "Charts, ranking, missing skills." },
    { name: "Works by itself", what: "A live engine and a first message." },
  ],
  changes: [
    { customer: "Reads every post", label: "job posts read in one run", before: { text: "300", size: 300 }, after: { text: "3,748", size: 3748 } },
    { customer: "More companies", label: "on the list, each with a resume", before: { text: "68", size: 68 }, after: { text: "126", size: 126 } },
    { customer: "More right answers", label: "on 140 duties", before: { text: "77%", size: 77 }, after: { text: "83%", size: 83 } },
    { customer: "Fewer wrong Yes", label: "on the same 140 duties", before: { text: "12", size: 12 }, after: { text: "7", size: 7 } },
  ] satisfies Change[],
};

export const skills = ["TypeScript", "Python", "SQL", "Java", "C++", "React", "Next.js", "Node.js", "FastAPI", "PostgreSQL", "Redis", "LLMs", "User interviews"];
