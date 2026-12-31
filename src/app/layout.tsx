import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import Script from "next/script";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const space = Space_Grotesk({ subsets: ["latin"], variable: "--font-space" });

export const metadata: Metadata = {
  title: "Dark Side — Stories worth staying up for",
  description: "Discover independent video stories and the games worth getting lost in.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head><Script src="/js/theme-mode.js" strategy="beforeInteractive" /></head>
      <body className={`${inter.variable} ${space.variable}`}>{children}</body>
    </html>
  );
}
