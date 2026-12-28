import { FEW_DUTIES, type Resume } from "@/lib/resume";
import type { Duty } from "@/lib/types";
import { VerdictTag } from "./verdict";

const host = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/** The one-line reason beside a duty. */
export function reason(duty: Duty): string {
  const parts: string[] = [];
  if (duty.skills[0]) parts.push(duty.skills[0].says);
  if (duty.gaps.length > 0) parts.push(`Stays with a person: ${duty.gaps.map((gap) => gap.name.toLowerCase()).join(", ")}.`);
  return parts.join(" ") || "Not on Pazy's public pages, so this stays with a person.";
}

function DutyTable({ duties, who }: { duties: Duty[]; who: string }) {
  return (
    <table className="duties">
      <thead>
        <tr>
          <th scope="col">Duty in the post</th>
          <th scope="col">{who}</th>
          <th scope="col">Why</th>
        </tr>
      </thead>
      <tbody>
        {duties.map((duty) => {
          const proof = duty.skills.find((skill) => skill.proof)?.proof;
          return (
            <tr key={duty.text}>
              <td>{duty.text}</td>
              <td>
                <VerdictTag verdict={duty.verdict} />
              </td>
              <td>
                {reason(duty)}
                {proof && duty.verdict !== "no" && (
                  <a className="proof" href={proof.url} target="_blank" rel="noreferrer" title={`"${proof.quote}"`}>
                    {host(proof.url)}
                  </a>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

export function ResumePage({ resume }: { resume: Resume }) {
  const { post, match, tools, best, other } = resume;
  const role = `${post.title}${post.company ? `, ${post.company}` : ""}`;

  if (best !== "pazy") {
    return (
      <article className="resume">
        <p className="resume-for">Job: {role}</p>
        <h2>Pazy cannot do this job.</h2>
        <p>
          It can do {match.counts.yes} of {match.duties.length} duties.
        </p>
        {best === "tanishq" && other ? (
          <>
            <h3>Best match: Tanishq Bhakar</h3>
            <DutyTable duties={other.duties} who="Tanishq" />
            <p className="contact">
              <a href="mailto:bhakartanishq@gmail.com">bhakartanishq@gmail.com</a>
              <a href="https://github.com/tanishqio">github.com/tanishqio</a>
              <a href="https://www.linkedin.com/in/tanishqbhakar/">linkedin.com/in/tanishqbhakar</a>
            </p>
          </>
        ) : (
          <p>This job is not vendor bill work, so a person should do it.</p>
        )}
      </article>
    );
  }

  return (
    <article className="resume">
      <div className="resume-top">
        <div>
          <h2>Pazy</h2>
          <p>Applying for: {role}</p>
          <a href="https://www.pazy.io">pazy.io</a>
        </div>
        <p className="score">
          <strong>{match.score}%</strong> of the job
        </p>
      </div>
      <p className="counts">
        Yes: {match.counts.yes} &nbsp; Partly: {match.counts.partly} &nbsp; No: {match.counts.no}
      </p>
      {match.duties.length < FEW_DUTIES && <p className="note">I found only {match.duties.length} duties, so this score says little. Paste the full post if you can.</p>}
      <p>I do the bill work. Your new hire does the rest.</p>
      <DutyTable duties={match.duties} who="Pazy" />
      {tools.length > 0 && (
        <p>
          <b>Tools in the post:</b> {tools.map((tool) => `${tool.name} (${tool.listed ? "Pazy lists a connection" : "not listed by Pazy"})`).join(", ")}
        </p>
      )}
      <p className="small">
        Written from Pazy&apos;s public pages. Score: yes counts 1, partly counts half. Duties were sorted by {resume.readBy === "ai" ? "AI and rules" : "rules"}, so please check them.
      </p>
      <button type="button" className="main-button no-print" onClick={() => window.print()}>
        Save as PDF
      </button>
    </article>
  );
}
