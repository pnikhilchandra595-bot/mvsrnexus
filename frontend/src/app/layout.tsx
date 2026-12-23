import type { Metadata } from "next";
import { Atkinson_Hyperlegible, Barlow_Condensed, Fira_Code, Literata } from "next/font/google";
import "./globals.css";
import { AuthGate } from "@/components/AuthGate";

const literata = Literata({
  subsets: ["latin"],
  variable: "--font-literata",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

const firaCode = Fira_Code({
  subsets: ["latin"],
  variable: "--font-fira",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  weight: ["700", "800"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MVSR Quantum Nexus | Department of IT, MVSR Engineering College",
  description:
    "A working quantum lab presented as a lab notebook. Proposed quantum research and innovation forum from the Department of IT, MVSR Engineering College, Hyderabad.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${literata.variable} ${atkinson.variable} ${firaCode.variable} ${barlowCondensed.variable}`}
      suppressHydrationWarning
    >
      <body className="flex min-h-screen flex-col">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <AuthGate>{children}</AuthGate>
      </body>
    </html>
  );
}
