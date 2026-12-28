"use client";

import { type ReactNode, useState } from "react";
import { PrintButton } from "./print-button";

/** Lets people choose the colourful page or the plain one, then print what they see. */
export function ResumeView({ colour, plain }: { colour: ReactNode; plain?: ReactNode }) {
  const [style, setStyle] = useState<"colour" | "plain">("colour");
  return (
    <div className="resume-view">
      <div className="resume-tools no-print">
        {plain && (
          <div className="switch" role="group" aria-label="Resume style">
            <button type="button" aria-pressed={style === "colour"} onClick={() => setStyle("colour")}>
              Colour
            </button>
            <button type="button" aria-pressed={style === "plain"} onClick={() => setStyle("plain")}>
              Plain, for printing
            </button>
          </div>
        )}
        <PrintButton />
      </div>
      {style === "plain" && plain ? plain : <div className="sheets">{colour}</div>}
    </div>
  );
}
