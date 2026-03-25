"use client";

import Link from "next/link";

const footerLinks = [
  { href: "/", label: "The Experience" },
  { href: "/why", label: "Why It Matters" },
  { href: "/process", label: "What We Did" },
];

export default function AboutFooter() {
  return (
    <footer className="relative z-[80] pointer-events-auto border-t border-white/[0.06] bg-[#111]">
      {/* Compact about + CTA */}
      <div className="max-w-5xl mx-auto px-8 md:px-12 py-8">
        <p className="text-[13px] leading-relaxed text-white/40 max-w-2xl">
          Katarina + Chandana &middot; MHCID, University of Washington
        </p>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/[0.06]">
        <div className="max-w-5xl mx-auto px-8 md:px-12 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-[12px] text-white/25 tracking-wide">
            &copy; 2026 L&#x113;l&#x101;
          </span>

          <nav className="flex items-center gap-6">
            {footerLinks.map(({ href, label }, i) => (
              <span key={href} className="flex items-center gap-6">
                {i > 0 && (
                  <span className="text-white/10 text-[12px]">|</span>
                )}
                <Link
                  href={href}
                  className="text-[12px] text-white/30 hover:text-white/60 tracking-wide transition-colors duration-300"
                >
                  {label}
                </Link>
              </span>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <a
              href="mailto:kblind@uw.edu,cmekala@uw.edu"
              className="text-[12px] text-white/30 hover:text-white/60 tracking-wide transition-colors duration-300 cursor-pointer pointer-events-auto"
            >
              Email
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
