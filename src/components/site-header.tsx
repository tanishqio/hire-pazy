import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header no-print">
      <Link href="/" className="site-name">
        Hire Pazy
      </Link>
      <nav aria-label="Main">
        <Link href="/">Write a resume</Link>
        <Link href="/companies">Companies</Link>
      </nav>
    </header>
  );
}
