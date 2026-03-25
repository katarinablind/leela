"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { useTreeAudio } from "@/audio/useTreeAudio";
import treeAudio from "@/audio/TreeAudio";

const TreeCanvas = dynamic(() => import("@/components/TreeCanvas"), {
  ssr: false,
});

// ─── Section definitions (8 sections including context) ───
const SECTIONS = [
  { id: "hero",     start: 0.0,   fadeIn: 0.0,   fadeOut: 0.08,  end: 0.10  },
  { id: "context",  start: 0.10,  fadeIn: 0.12,  fadeOut: 0.18,  end: 0.20  },
  { id: "roots",    start: 0.20,  fadeIn: 0.22,  fadeOut: 0.30,  end: 0.32  },
  { id: "trunk",    start: 0.33,  fadeIn: 0.35,  fadeOut: 0.43,  end: 0.45  },
  { id: "canopy",   start: 0.45,  fadeIn: 0.47,  fadeOut: 0.55,  end: 0.57  },
  { id: "compose",  start: 0.58,  fadeIn: 0.60,  fadeOut: 0.68,  end: 0.70  },
  { id: "trace",    start: 0.70,  fadeIn: 0.72,  fadeOut: 0.80,  end: 0.82  },
  { id: "soundmap", start: 0.83,  fadeIn: 0.85,  fadeOut: 1.0,   end: 1.0   },
];

function getOpacity(p: number, s: typeof SECTIONS[0]): number {
  if (p < s.start || p > s.end) return 0;
  if (p < s.fadeIn) return (p - s.start) / (s.fadeIn - s.start);
  if (s.fadeOut >= s.end) return 1;
  if (p > s.fadeOut) return 1 - (p - s.fadeOut) / (s.end - s.fadeOut);
  return 1;
}

export default function Home() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [opacities, setOpacities] = useState<number[]>(SECTIONS.map((_, i) => i === 0 ? 1 : 0));
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const rafRef = useRef<number>(0);

  useTreeAudio();

  const toggleMute = () => {
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    treeAudio.setMuted(newMuted);
  };

  useEffect(() => {
    setMounted(true);
  }, []);

  const updateScroll = useCallback(() => {
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollMax > 0 ? window.scrollY / scrollMax : 0;

    const newOpacities = SECTIONS.map((s) => getOpacity(p, s));
    setOpacities(newOpacities);
    setShowBackToTop(p > 0.15);
    rafRef.current = requestAnimationFrame(updateScroll);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    rafRef.current = requestAnimationFrame(updateScroll);
    return () => cancelAnimationFrame(rafRef.current);
  }, [mounted, updateScroll]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div ref={containerRef} className="relative">
      {mounted && <TreeCanvas />}

      {/* Scroll spacers with snap points */}
      <div className="relative z-[0]">
        {SECTIONS.map((s) => (
          <div key={s.id} className="h-screen scroll-snap-section" />
        ))}
      </div>

      {/* ── Fixed text overlays ── */}

      {/* Hero */}
      <div
        className="fixed inset-0 z-[2] flex items-center justify-center pointer-events-none"
        style={{ opacity: opacities[0], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card text-center px-6 max-w-3xl">
          <p className="text-foreground-muted text-xs tracking-[0.3em] uppercase mb-6">
            L&#x113;l&#x101;
          </p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1]">
            Trees have voices.
            <br />
            <span className="text-foreground-muted">
              Stand still. Listen.
            </span>
          </h1>
          <p className="mt-8 text-foreground-muted text-lg md:text-xl max-w-[560px] mx-auto leading-relaxed">
            What if you could hear what was always there, hidden just
            beneath all the noise?
          </p>
        </div>
      </div>

      {/* Context */}
      <div
        className="fixed inset-0 z-[2] flex items-center justify-center pointer-events-none"
        style={{ opacity: opacities[1], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card text-center px-6 max-w-2xl">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            An idea about listening
          </div>
          <p className="text-foreground-muted text-lg md:text-xl leading-relaxed mb-6">
            This is not a product. It is a vision for something that does not
            exist yet. A way of being near a tree that turns your attention into
            sound, your stillness into music, and your presence into something
            you can share.
          </p>
          <p className="text-foreground-muted text-lg md:text-xl leading-relaxed">
            Trees are already alive in ways we overlook. They send signals
            underground, share nutrients, respond to weather and light. L&#x113;l&#x101;
            takes those invisible rhythms and makes them audible. All you have
            to do is show up and be still.
          </p>
        </div>
      </div>

      {/* Roots */}
      <div
        className="fixed inset-0 z-[2] flex items-end justify-start pointer-events-none"
        style={{ opacity: opacities[2], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card px-8 pb-24 max-w-md">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            The Roots
          </div>
          <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-6">
            Where sound begins
          </h2>
          <p className="text-foreground-muted text-lg leading-relaxed">
            Beneath the soil, trees share resources through vast fungal
            networks. The music down here is deep. Low, resonant tones that
            form the foundation of every tree&apos;s voice. To hear it, you
            just have to be still.
          </p>
        </div>
      </div>

      {/* Trunk */}
      <div
        className="fixed inset-0 z-[2] flex items-center justify-end pointer-events-none"
        style={{ opacity: opacities[3], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card px-8 max-w-md text-right">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            The Trunk
          </div>
          <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-6">
            The body of sound
          </h2>
          <p className="text-foreground-muted text-lg leading-relaxed">
            This is where the tree&apos;s main melody lives. Shaped by species,
            health, and everything happening around it. Every tree sounds a
            little different. Wherever you look, that is what you hear.
          </p>
        </div>
      </div>

      {/* Canopy */}
      <div
        className="fixed inset-0 z-[2] flex items-center justify-center pointer-events-none"
        style={{ opacity: opacities[4], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card text-center px-6 max-w-2xl">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            The Canopy
          </div>
          <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-6">
            Light and airborne
          </h2>
          <p className="text-foreground-muted text-lg leading-relaxed">
            The higher you go, the lighter the sound gets. Bright fragments of
            melody that shift with the wind, the season, the time of day. It is
            never the same twice.
          </p>
        </div>
      </div>

      {/* Compose */}
      <div
        className="fixed inset-0 z-[2] flex items-center justify-center pointer-events-none"
        style={{ opacity: opacities[5], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card text-center px-6 max-w-2xl">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            Compose
          </div>
          <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-6">
            Connect. Create. Capture.
          </h2>
          <p className="text-foreground-muted text-lg leading-relaxed mb-4">
            Pick a sound from one tree and stretch it to another. Walk through
            what you have made. When it feels right, stand in the middle. Hand
            to heart. It is yours.
          </p>
          <p className="text-foreground text-xl md:text-2xl font-light mt-10">
            Every tree changes with context and circumstance. Whatever you
            capture will never exist again.
          </p>
        </div>
      </div>

      {/* Leave a Trace */}
      <div
        className="fixed inset-0 z-[2] flex items-center justify-center pointer-events-none"
        style={{ opacity: opacities[6], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card text-center px-6 max-w-2xl">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            Leave a Trace
          </div>
          <h2 className="text-3xl md:text-5xl font-light tracking-tight mb-6">
            Footprints in sound
          </h2>
          <p className="text-foreground-muted text-lg leading-relaxed">
            Whatever you make stays right where you made it. Friends can find
            it, stand on it, add to it. Over time these sounds layer up, like
            the rings of a tree.
          </p>
        </div>
      </div>

      {/* Sound Map */}
      <div
        className="fixed inset-0 z-[2] flex flex-col items-center justify-center pointer-events-none"
        style={{ opacity: opacities[7], transition: "opacity 0.15s ease-out" }}
      >
        <div className="text-shadow-card text-center px-6 max-w-2xl mb-6">
          <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
            The Sound Map
          </div>
          <h2 className="text-2xl md:text-4xl font-light tracking-tight mb-4">
            A living archive, tied to place.
          </h2>
          <p className="text-foreground-muted text-base leading-relaxed">
            Every composition is geotagged. Every tree is mapped. Come back to
            hear what you made. See where you have been.
          </p>
        </div>

        <div
          className="relative w-[90vw] max-w-5xl aspect-[16/9] rounded-xl overflow-hidden pointer-events-auto"
          style={{ border: "1px solid rgba(100, 120, 180, 0.15)" }}
        >
          <iframe
            src="/sound-map/index.html?bg=1&embed=1"
            className="w-full h-full border-0"
            allow="fullscreen"
            title="Tree Sound Map Preview"
            loading="lazy"
          />
          <div className="absolute inset-0 pointer-events-none"
            style={{ boxShadow: "inset 0 0 40px 20px rgba(0,0,0,0.7)" }}
          />
          <a
            href="/sound-map"
            className="absolute bottom-4 right-4 text-xs tracking-[0.2em] uppercase text-white/50 hover:text-white/90 transition-colors pointer-events-auto"
            style={{ textShadow: "0 0 8px rgba(0,0,0,0.8)" }}
          >
            Open full map &rarr;
          </a>
        </div>
      </div>

      {/* Sound toggle button — sticky top right */}
      <button
        onClick={toggleMute}
        className="fixed top-20 right-8 z-[10] w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 hover:opacity-90"
        style={{
          background: "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(8px)",
          opacity: 0.6,
        }}
        aria-label={isMuted ? "Unmute sound" : "Mute sound"}
      >
        {isMuted ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
          </svg>
        )}
      </button>

      {/* Back to top button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-8 right-8 z-[10] w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300"
        style={{
          opacity: showBackToTop ? 0.6 : 0,
          pointerEvents: showBackToTop ? "auto" : "none",
          background: "rgba(255, 255, 255, 0.08)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
          backdropFilter: "blur(8px)",
        }}
        aria-label="Back to top"
      >
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M8 12V4M4 7l4-4 4 4" />
        </svg>
      </button>
    </div>
  );
}
