import Link from "next/link";

export default function NotFound() {
  return (
    <main className="page">
      <h1>This page does not exist</h1>
      <p>
        If you came for a company, open your private link again. Or <Link href="/">write a resume</Link>.
      </p>
    </main>
  );
}
