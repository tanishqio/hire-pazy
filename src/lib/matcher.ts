import type { Candidate, Duty, Match, Skill, Verdict } from "./types";

const hits = (patterns: RegExp[], text: string) => patterns.some((pattern) => pattern.test(text));

/**
 * Decide one duty.
 * - yes: proven skills cover it and no part of it stays with a person
 * - partly: some of it is covered
 * - no: nothing on the skill sheet covers it
 * When unsure it picks the lower answer, because a wrong "yes" costs trust.
 */
export function matchDuty(text: string, candidate: Candidate): Duty {
  const cleaned = (candidate.ignore ?? []).reduce((line, phrase) => line.replace(phrase, " "), text);
  const gaps = candidate.gaps.filter((gap) => hits(gap.match, text));
  let skills = candidate.skills.filter((skill) => hits(skill.match, cleaned));

  // The rule for Pazy: no proof link, no "yes". Only a person can say "ask me" in its place.
  const isFull = (skill: Skill) => skill.level === "yes" && Boolean(skill.proof || skill.askMe);
  const covered = new Set(skills.filter(isFull).map((skill) => skill.area));
  skills = skills.filter((skill) => !skill.yieldsTo?.some((area) => covered.has(area)));
  if (gaps.length > 0 && skills.every((skill) => skill.minor)) skills = [];

  let verdict: Verdict = "partly";
  if (skills.length === 0) verdict = "no";
  else if (gaps.length === 0 && skills.every(isFull)) verdict = "yes";

  // Show the strongest skills first, so the reason on screen is the best one.
  const rank = (skill: Skill) => (isFull(skill) ? 2 : 0) + (skill.broad ? 0 : 1);
  const ordered = [...skills].sort((a, b) => rank(b) - rank(a));
  return {
    text,
    verdict,
    skills: ordered.map(({ id, name, says, proof }) => ({ id, name, says, proof })),
    gaps: gaps.map(({ id, name }) => ({ id, name })),
  };
}

export function matchPost(duties: string[], candidate: Candidate): Match {
  const matched = duties.map((duty) => matchDuty(duty, candidate));
  const counts = { yes: 0, partly: 0, no: 0 };
  for (const duty of matched) counts[duty.verdict] += 1;
  const points = counts.yes + counts.partly / 2;
  return { duties: matched, counts, score: matched.length ? Math.round((points / matched.length) * 100) : 0 };
}
