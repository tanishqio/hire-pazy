import { PasteBox } from "@/components/paste-box";

export default function Home() {
  return (
    <main className="page">
      <header className="intro">
        <h1>Write Pazy&apos;s resume</h1>
        <p>Paste a job post for vendor bill work. See which duties Pazy can do, with proof for each one.</p>
      </header>
      <PasteBox />
    </main>
  );
}
