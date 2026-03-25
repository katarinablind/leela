import type { Metadata } from "next";
import { Geist } from "next/font/google";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/SmoothScroll";
import PageTransition from "@/components/PageTransition";
import AboutFooter from "@/components/AboutFooter";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "L\u0113l\u0101 \u2014 The Play of the Universe",
  description:
    "An interaction that reveals what was always there. Trees have voices. Stand still. Listen.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${geistSans.variable} font-sans antialiased`}>
        <Nav />
        <PageTransition>
          <main className="pt-[var(--nav-height)]">{children}</main>
        </PageTransition>
        <AboutFooter />
      </body>
    </html>
  );
}
