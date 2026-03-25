/* eslint-disable @next/next/no-img-element */
"use client";

import dynamic from "next/dynamic";

const ImmersiveFoliage = dynamic(() => import("@/components/ImmersiveFoliage"), { ssr: false });

const steps = [
  {
    label: "Step 1",
    title: "Hypothesis",
    body: "We started with a hypothesis about how people would naturally interact with a tree if they could hear it respond. What gestures feel right? What does it mean to listen with your body?",
    image: "/assets/hypothesis.png",
    caption: "Early hypothesis mapping",
  },
  {
    label: "Step 2",
    title: "Storyboarding",
    body: "We mapped out the full journey. Walking up to a tree. Standing still. The moment the sound begins. Every step needed to feel intuitive, like the tree was meeting you halfway.",
    image: "/assets/storyboard.png",
    caption: "Storyboard sketches",
  },
  {
    label: "Step 3",
    title: "Bodystorming",
    body: "We went to the UW campus and stood in front of real trees. We reached toward them, looked up and down, opened our palms. The most powerful interactions turned out to be the simplest ones. Stillness. Looking. An open hand.",
    caption: "Bodystorming session at the Washington Park Arboretum",
  },
  {
    label: "Step 4",
    title: "Key interactions",
    body: "From bodystorming we distilled the gestures that felt natural. Looking is listening. Palm up to isolate. Close your fist to select. Tree to tree to compose. Hand to heart to save.",
    image: "/assets/brainstorming.png",
    caption: "Distilling key interaction patterns",
  },
  {
    label: "Step 5",
    title: "Prototyping",
    body: "We built real interactive prototypes in Unity and TouchDesigner. Hand tracking, particle systems, spatial audio. This let us test how sound responds to gesture and how the whole experience actually feels when you are inside it.",
    video: "/assets/prototyping-td-video.mov",
    image2: "/assets/prototyping-td.png",
    caption: "Interactive prototype built in TouchDesigner",
  },
];

export default function Process() {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="h-screen flex flex-col items-center justify-center px-6 text-center relative overflow-hidden">
        <ImmersiveFoliage />
        <div className="relative z-10">
          <p className="text-foreground-muted text-xs tracking-[0.3em] uppercase mb-6">
            Process
          </p>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-light tracking-tight leading-[1.1] max-w-4xl">
            What we did.
          </h1>
        </div>
      </section>

      {/* The Team */}
      <section className="px-6 md:px-12 lg:px-24 max-w-[680px] mx-auto py-16 md:py-20">
        <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
          The Team
        </div>
        <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
          Meet us.
        </h2>

        <div className="grid md:grid-cols-2 gap-8 mb-10">
          <a
            href="https://www.linkedin.com/in/katarinablind/"
            target="_blank"
            rel="noreferrer"
            className="group relative z-[80] pointer-events-auto cursor-pointer block p-6 rounded-xl border border-white/[0.06] transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.18]"
            style={{ background: "rgba(255,255,255,0.02)" }}
            aria-label="Katarina on LinkedIn"
          >
            <div className="w-20 h-20 rounded-full bg-white/[0.06] mb-4 overflow-hidden">
              <img
                src="/assets/katerina.avif"
                alt="Katarina"
                className="w-full h-full object-cover"
                style={{ filter: "grayscale(100%)" }}
              />
            </div>
            <h3 className="text-xl font-light mb-1">Katarina</h3>
            <p className="text-foreground-muted text-sm">MHCID, University of Washington</p>
            <div className="mt-4 text-[11px] tracking-[0.18em] uppercase text-white/25 group-hover:text-white/55 transition-colors">
              LinkedIn ↗
            </div>
          </a>
          <a
            href="https://www.linkedin.com/in/chandana-mekala-b82b03221/"
            target="_blank"
            rel="noreferrer"
            className="group relative z-[80] pointer-events-auto cursor-pointer block p-6 rounded-xl border border-white/[0.06] transition-all duration-300 hover:-translate-y-0.5 hover:border-white/[0.18]"
            style={{ background: "rgba(255,255,255,0.02)" }}
            aria-label="Chandana on LinkedIn"
          >
            <div className="w-20 h-20 rounded-full bg-white/[0.06] mb-4 overflow-hidden">
              <img
                src="/assets/chandana.jpeg"
                alt="Chandana"
                className="w-full h-full object-cover"
                style={{ filter: "grayscale(100%)" }}
              />
            </div>
            <h3 className="text-xl font-light mb-1">Chandana</h3>
            <p className="text-foreground-muted text-sm">MHCID, University of Washington</p>
            <div className="mt-4 text-[11px] tracking-[0.18em] uppercase text-white/25 group-hover:text-white/55 transition-colors">
              LinkedIn ↗
            </div>
          </a>
        </div>

        <p className="text-foreground-muted text-[20px] leading-[1.8]">
          We are students in the Master in Human-Computer Interaction and Design (MHCID) program at the University of Washington.
          We care about designing experiences that make people feel something.
          L&#x113;l&#x101; started as a question in a studio class and turned into
          something we could not stop thinking about.
        </p>
      </section>

      {/* How we got here */}
      <section className="px-6 md:px-12 lg:px-24 max-w-[680px] mx-auto border-t border-white/[0.04]">
        <div className="py-16 md:py-20">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
            From an idea about music to an idea about connection.
          </h2>
          <div className="space-y-6 text-foreground-muted text-[20px] leading-[1.8]">
            <p>
              We started with a simple question: what if people could create
              music with the things around them? We wanted it to feel personal,
              tied to a specific place and moment.
            </p>
            <p>
              Then the idea shifted. It stopped being about making sounds and
              started being about feeling connected. About standing near
              something alive and realizing you are part of it. The question
              became: how do you design that feeling?
            </p>
          </div>
        </div>
      </section>

      {/* Timeline steps */}
      <section className="px-6 md:px-12 lg:px-24 max-w-[680px] mx-auto border-t border-white/[0.04]">
        {steps.map((step, i) => (
          <div key={step.label} className={`py-16 md:py-20 ${i > 0 ? "border-t border-white/[0.04]" : ""}`}>
            <div className="text-foreground-muted text-xs tracking-[0.2em] uppercase mb-4">
              {step.label}
            </div>
            <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
              {step.title}
            </h2>
            <p className="text-foreground-muted text-[20px] leading-[1.8]">
              {step.body}
            </p>

            {step.image && (
              <div className="mt-8 md:mt-10 -mx-6 md:mx-0">
                <div
                  className="relative w-full aspect-video rounded-lg overflow-hidden"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <img
                    src={step.image}
                    alt={step.title}
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: "brightness(0.9)" }}
                  />
                </div>
                {step.caption && (
                  <p
                    className="text-foreground-muted/70 text-xs mt-3 text-center tracking-wide"
                    style={{ textShadow: "0 0 14px rgba(0,0,0,0.65)" }}
                  >
                    {step.caption}
                  </p>
                )}
              </div>
            )}

            {step.video && (
              <div className="mt-8 md:mt-10 -mx-6 md:mx-0">
                <div
                  className="relative w-full aspect-video rounded-lg overflow-hidden"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <video
                    controls
                    playsInline
                    preload="metadata"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: "brightness(0.9)" }}
                  >
                    <source src={step.video} type="video/quicktime" />
                    <source src={step.video} type="video/mp4" />
                    Your browser does not support the video tag.
                  </video>
                </div>
                {!step.image && step.caption && (
                  <p
                    className="text-foreground-muted/70 text-xs mt-3 text-center tracking-wide"
                    style={{ textShadow: "0 0 14px rgba(0,0,0,0.65)" }}
                  >
                    {step.caption}
                  </p>
                )}
              </div>
            )}

            {step.image2 && (
              <div className="mt-8 -mx-6 md:mx-0">
                <div
                  className="relative w-full aspect-video rounded-lg overflow-hidden"
                  style={{ border: "1px solid rgba(255,255,255,0.06)" }}
                >
                  <img
                    src={step.image2}
                    alt={`${step.title} screenshot`}
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: "brightness(0.9)" }}
                  />
                </div>
                {step.caption && (
                  <p
                    className="text-foreground-muted/70 text-xs mt-3 text-center tracking-wide"
                    style={{ textShadow: "0 0 14px rgba(0,0,0,0.65)" }}
                  >
                    {step.caption}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </section>

      {/* Looking for collaborators */}
      <section className="px-6 md:px-12 lg:px-24 py-16 md:py-20 border-t border-white/[0.04]">
        <div className="max-w-[640px] mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-light tracking-tight mb-6">
            Looking for collaborators
          </h2>
          <div className="space-y-6 text-foreground-muted text-[20px] leading-[1.8]">
            <p>
              We have not built the final thing yet. We are looking for people
              who want to help make it real. Researchers, technologists, artists,
              anyone who believes the relationship between people and the living
              world can go deeper.
            </p>
            <p>
              If any of this resonates, we would love to hear from you.
            </p>
          </div>
          <a
            href="mailto:kblind@uw.edu,cmekala@uw.edu"
            className="relative z-[80] pointer-events-auto cursor-pointer inline-block mt-10 px-8 py-3 rounded-full text-sm tracking-[0.1em] uppercase transition-all duration-300 hover:-translate-y-0.5"
            style={{
              background: "rgba(255,255,255,0.08)",
              border: "1px solid rgba(255,255,255,0.15)",
            }}
          >
            Get in touch
          </a>
        </div>
      </section>
    </div>
  );
}
