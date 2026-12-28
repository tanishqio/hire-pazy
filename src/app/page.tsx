import Link from "next/link";
import { PasteBox } from "@/components/paste-box";
import { PazyResume } from "@/components/pazy-resume";

export default function Home() {
  return (
    <main className="page">
      <section className="hero no-print">
        <div>
          <h1>Pazy is looking for work</h1>
          <p>Companies post jobs for vendor bill work, and Pazy does a good part of that work. So every post is a possible customer. Paste one to see Pazy&apos;s resume for it.</p>
          <div className="buttons">
            <a className="main-button" href="#write">
              Paste a job post
            </a>
            <Link className="button" href="/companies">
              See who is hiring
            </Link>
          </div>
        </div>
        <div className="preview">
          <div className="preview-page" aria-hidden="true" inert>
            <PazyResume />
          </div>
          <Link href="/pazy" aria-label="Open Pazy's general resume" />
        </div>
      </section>
      <section id="write" aria-label="Write a resume">
        <PasteBox />
      </section>
    </main>
  );
}
