/* eslint-disable @next/next/no-img-element */
"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const HeroBackground = dynamic(() => import("@/components/HeroBackground"), { ssr: false });

const interactions = [
  {
    label: "Look",
    title: "Looking is listening",
    body: "Where you look is what you hear. Your attention is the interface.",
    gif: "/assets/interaction-1.gif",
  },
  {
    label: "Isolate",
    title: "Palm up to isolate",
    body: "Hold your palm up and move through the tree. Roots, trunk, canopy. Each layer has its own voice.",
    gif: "/assets/interaction-2.gif",
  },
  {
    label: "Select",
    title: "Close your fist to select",
    body: "Close your hand to grab a section of sound. Brush away to cancel.",
    gif: "/assets/interaction-3.gif",
  },
  {
    label: "Compose",
    title: "Tree to tree is composing",
    body: "Carry sound between trees. You are making something right there on the spot.",
    gif: "/assets/interaction-4.gif",
  },
  {
    label: "Immerse",
    title: "Immerse yourself",
    body: "Walk through the space between connected trees. The sound surrounds you.",
    gif: "/assets/interaction-5.gif",
  },
  {
    label: "Save",
    title: "Hand to heart is saving",
    body: "Stand in the center. The strings gather into a sphere. Hand to heart saves it.",
    gif: "/assets/interaction-6.gif",
  },
];

function RevealBlock({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true); },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(24px)",
        transition: "opacity 0.8s ease-out, transform 0.8s ease-out",
      }}
    >
      {children}
    </div>
  );
}

export default function WhyItMatters() {
  return (
    <div className="min-h-screen">
      {/* Hero — rotating 3D forest trees background */}
      <section className="h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
        <HeroBackground mode="full" />
        <div className="absolute inset-0 bg-[#0a0a0a]/20" />
        <div className="relative z-10">
          <p className="text-foreground-muted text-xs tracking-[0.3em] uppercase mb-6">
            Why This Matters
          </p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] max-w-4xl">
            Nothing exists alone.
          </h1>
        </div>
      </section>

      {/* Essay sections */}
      <section className="px-6 md:px-12 lg:px-24 max-w-[680px] mx-auto">

        {/* Section 1: Connection */}
        <div className="py-16 md:py-20">
          <RevealBlock>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Everything influences you, and you influence it right back.
            </h2>
          </RevealBlock>
          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              We are more connected than any generation before us. And yet more
              people feel alone than ever.
            </p>
          </RevealBlock>
          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              We have the tools. We have the reach. But somewhere between all
              the notifications and feeds and messages, something got lost. Not
              connection itself, but the feeling of it. The sense that you are
              part of something larger than your own life.
            </p>
          </RevealBlock>

          {/* Imagery break — bodystorming video as atmospheric visual */}
          <RevealBlock className="my-8 md:my-10 -mx-6 md:mx-0">
            <div className="w-full aspect-[21/9] rounded-lg overflow-hidden">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-cover"
                style={{ filter: "grayscale(60%) brightness(0.5)" }}
              >
                <source src="/assets/bodystorming.mov" type="video/quicktime" />
              </video>
            </div>
          </RevealBlock>

          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              We think that feeling does not come from a screen. It comes from
              paying attention to what is already around you. The tree outside
              your window is alive. The ground beneath your feet is a network.
              Your presence in a place changes that place. You just have to
              notice.
            </p>
          </RevealBlock>
          <RevealBlock>
            <p className="text-foreground text-[22px] font-light py-4">
              L&#x113;l&#x101; starts with trees because trees are everywhere and they are
              patient. But the idea is bigger than trees. It is about
              remembering that you are not separate from the world. You never
              were.
            </p>
          </RevealBlock>
        </div>

        {/* Section 2: Leaving something behind */}
        <div className="py-16 md:py-20 border-t border-white/[0.04]">
          <RevealBlock>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              What if every place you visit could remember you?
            </h2>
          </RevealBlock>
          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              We want L&#x113;l&#x101; to be about more than listening. We want it to be
              about making something and leaving it behind.
            </p>
          </RevealBlock>
          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              Imagine building a composition between two oaks in a park you
              love. Imagine your friend finding it months later, standing on
              your footprints, hearing what you heard. Imagine them adding their
              own sounds on top of yours.
            </p>
          </RevealBlock>

          {/* Interaction GIF teaser */}
          <RevealBlock className="my-8 md:my-10 -mx-6 md:mx-0">
            <div className="w-full rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
              <img
                src="/assets/interaction-4.gif"
                alt="Composing between trees"
                className="w-full"
                style={{ filter: "brightness(0.85)" }}
              />
            </div>
          </RevealBlock>

          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              Think of it like birdwatching, but for trees. Did the same species
              sound different in Tokyo than it did in Seattle? What changed?
              Could your entire sound map become something you pass down one
              day? Would someone walk the same paths you walked and hear what
              you left behind?
            </p>
          </RevealBlock>
          <RevealBlock>
            <p className="text-foreground text-[22px] font-light py-4">
              We are not sure where all of this leads. But we think the act of
              creating in a place, sharing what you made, and discovering what
              others left behind could change how people feel about the spaces
              they move through. And maybe about each other.
            </p>
          </RevealBlock>
        </div>

        {/* Section 3: Leela */}
        <div className="py-16 md:py-20 border-t border-white/[0.04]">
          <RevealBlock>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Born from this thinking.
            </h2>
          </RevealBlock>
          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              In Sanskrit, l&#x113;l&#x101; means the playful unfolding of everything. The
              universe at play. Not a performance. Just the way that everything
              naturally participates in everything else.
            </p>
          </RevealBlock>
          <RevealBlock>
            <p className="text-foreground text-[22px] font-light py-4">
              That felt right. Because this project is about the simple idea
              that you matter to the places you visit, and they matter to you.
            </p>
          </RevealBlock>

          {/* Leela video */}
          <RevealBlock className="mt-8 md:mt-10 -mx-6 md:mx-0">
            <div className="w-full rounded-lg overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
              <video
                controls
                playsInline
                preload="metadata"
                className="w-full"
              >
                <source src="/assets/leela-video.mov" type="video/quicktime" />
                <source src="/assets/leela-video.mov" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            </div>
          </RevealBlock>
        </div>

        {/* Section 4: How the interaction works */}
        <div className="py-16 md:py-20 border-t border-white/[0.04]">
          <RevealBlock>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Here is how you would experience L&#x113;l&#x101;.
            </h2>
          </RevealBlock>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12 mt-12">
            {interactions.map((item) => (
              <RevealBlock key={item.label}>
                <div
                  className="group rounded-xl border border-white/[0.04] hover:border-white/[0.08] transition-all duration-300 hover:-translate-y-1 overflow-hidden"
                  style={{ background: "rgba(255,255,255,0.02)" }}
                >
                  <div className="w-full aspect-[4/3] overflow-hidden">
                    <img
                      src={item.gif}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-3">
                      {item.label}
                    </div>
                    <h3 className="text-xl md:text-2xl font-light tracking-tight mb-4">
                      {item.title}
                    </h3>
                    <p className="text-foreground-muted leading-relaxed">
                      {item.body}
                    </p>
                  </div>
                </div>
              </RevealBlock>
            ))}
          </div>
        </div>

        {/* Section 5: Leave a Trace */}
        <div className="py-16 md:py-20 border-t border-white/[0.04]">
          <RevealBlock>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              Leave traces in places you can share.
            </h2>
          </RevealBlock>
          <RevealBlock className="mb-6">
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              Whatever you make stays right where you made it. Your friends can
              find it, stand on your footprints, hear the connections you drew.
              They can add to it, layer their own sounds on top, or start
              something entirely new in the same spot.
            </p>
          </RevealBlock>
          <RevealBlock>
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              Over time these sounds build up, like the rings of a tree. A
              living record of everyone who stopped, listened, and left
              something behind.
            </p>
          </RevealBlock>

          <RevealBlock className="mt-8 md:mt-10 -mx-6 md:mx-0">
            <div className="w-full rounded-xl overflow-hidden" style={{ border: "1px solid rgba(255,255,255,0.06)" }}>
              <img
                src="/assets/interaction-7.gif"
                alt="Leaving traces in place"
                className="w-full"
              />
            </div>
          </RevealBlock>
        </div>

      </section>
    </div>
  );
}
