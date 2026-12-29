"use client";

import { useState } from "react";
import type { Message } from "@/lib/message";

/** The first message, ready to copy. Nothing is sent from here. */
export function MessageBox({ message }: { message: Message }) {
  const [state, setState] = useState<"" | "copied" | "failed">("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(message.body);
      setState("copied");
    } catch {
      setState("failed");
    }
  }
  return (
    <section className="message no-print" aria-label="First message">
      <div>
        <h2>First message</h2>
        <p>It uses their own words. Read it, change it, then send it with the resume. This site never sends anything.</p>
        <button type="button" className="main-button" onClick={copy}>
          {state === "copied" ? "Copied" : "Copy message"}
        </button>
        <p role="status" className="error">
          {state === "failed" ? "Copying is blocked here. Please select the text and copy it." : ""}
        </p>
      </div>
      <div className="letter">
        <b>{message.subject}</b>
        <p>{message.body}</p>
      </div>
    </section>
  );
}
