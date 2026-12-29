import type { Metadata } from "next";
import { PazyResume } from "@/components/pazy-resume";
import { ResumeView } from "@/components/resume-view";

export const metadata: Metadata = { title: "Pazy's resume | Hire Pazy" };

export default function PazyPage() {
  return (
    <main className="page">
      <h1 className="no-print page-title">Pazy&apos;s general resume</h1>
      <ResumeView>
        <PazyResume />
      </ResumeView>
    </main>
  );
}
