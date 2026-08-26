import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });

export const metadata: Metadata = {
  title: "Digital Atham – Onam Pookkalam Generator",
  description: "Create beautiful digital Onam Pookkalam (flower rangoli) with AI or our built-in SVG generator. Customize, download, and share your Atham.",
  keywords: ["Onam", "Pookkalam", "Atham", "flower rangoli", "Kerala", "digital pookkalam"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={geist.variable}>
      <body>{children}</body>
    </html>
  );
}
