import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import "./globals.css";
import "./sheet.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "Hire Pazy",
  description: "Paste a job post for vendor bill work and see Pazy's resume for it.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>
        <SiteHeader />
        {children}
        <footer className="site-footer">Independent project by Tanishq Bhakar. Not made by Pazy.</footer>
      </body>
    </html>
  );
}
