import type { ReactNode } from "react";
import { PrintButton } from "./print-button";

/** A resume with its "Save as PDF" button. */
export function ResumeView({ children }: { children: ReactNode }) {
  return (
    <div className="resume-view">
      <div className="resume-tools no-print">
        <PrintButton />
      </div>
      <div className="sheets">{children}</div>
    </div>
  );
}
