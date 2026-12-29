import Link from "next/link";

export function SiteHeader() {
  return (
    <header className="site-header no-print">
      <Link href="/" className="site-name">
        Hire Pazy
      </Link>
      <nav aria-label="Main">
        <Link href="/pazy">Resume</Link>
        <Link href="/companies">Companies</Link>
        <Link href="/missing">Missing skills</Link>
        <Link href="/architecture">Architecture</Link>
      </nav>
    </header>
  );
}
