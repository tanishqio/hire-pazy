"use client";

import { useRef, useState } from "react";
import { EXAMPLE_POST, INTERN_POST } from "@/lib/intern-post";
import type { Resume } from "@/lib/resume";
import { JobResume } from "./job-resume";
import { ResumePage } from "./resume-page";
import { ResumeView } from "./resume-view";

export function PasteBox() {
  const [text, setText] = useState("");
  const [title, setTitle] = useState("");
  const [company, setCompany] = useState("");
  const [resume, setResume] = useState<Resume | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const result = useRef<HTMLDivElement>(null);

  async function write(post: { text: string; title?: string; company?: string }) {
    setBusy(true);
    setError("");
    try {
      const reply = await fetch("/api/resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(post),
      });
      const data = await reply.json();
      if (!reply.ok) throw new Error(data.error);
      setResume(data as Resume);
      requestAnimationFrame(() => result.current?.scrollIntoView({ behavior: "smooth" }));
    } catch (problem) {
      setResume(null);
      setError(problem instanceof Error && problem.message ? problem.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  function use(post: string) {
    setText(post);
    setTitle("");
    setCompany("");
    void write({ text: post });
  }

  return (
    <>
      <form
        className="paste no-print"
        onSubmit={(event) => {
          event.preventDefault();
          void write({ text, title: title || undefined, company: company || undefined });
        }}
      >
        <label htmlFor="post">Job post</label>
        <textarea id="post" rows={11} value={text} onChange={(event) => setText(event.target.value)} placeholder="Paste the full job post here" required />
        <div className="paste-row">
          <label>
            Company (optional)
            <input value={company} onChange={(event) => setCompany(event.target.value)} maxLength={120} />
          </label>
          <label>
            Job title (optional)
            <input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} />
          </label>
        </div>
        <div className="buttons">
          <button type="submit" className="main-button" disabled={busy}>
            {busy ? "Writing..." : "Write the resume"}
          </button>
          <button type="button" disabled={busy} onClick={() => use(EXAMPLE_POST)}>
            Try an example
          </button>
          <button type="button" disabled={busy} onClick={() => use(INTERN_POST)}>
            Try Pazy&apos;s own intern post
          </button>
        </div>
        <p role="alert" className="error">
          {error}
        </p>
      </form>
      <div ref={result}>{resume && <ResumeView key={resume.post.title} colour={<JobResume resume={resume} />} plain={<ResumePage resume={resume} />} />}</div>
    </>
  );
}
