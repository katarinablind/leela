"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import treeAudio from "@/audio/TreeAudio";

export default function SoundMapPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [fs, setFs] = useState(false);

  useEffect(() => {
    // Ensure the main site audio engine is not playing under the iframe.
    // (This is deliberately aggressive; we want ONLY the iframe audio.)
    treeAudio.forceSilence();

    const onChange = () => setFs(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await el.requestFullscreen();
      }
    } catch {
      /* user gesture / browser policy */
    }
  }, []);

  return (
    <div ref={containerRef} className="relative w-screen h-screen bg-[#020204]">
      <iframe
        src="/sound-map/index.html"
        className="w-full h-full border-0"
        allow="camera; microphone; fullscreen"
        title="Tree Sound Map — Pacific Northwest"
      />
      <button
        type="button"
        onClick={toggleFullscreen}
        className="absolute top-6 right-6 z-10 px-4 py-2 text-xs tracking-[0.2em] uppercase rounded-md transition-colors hover:bg-black/60"
        style={{
          color: "rgba(255,255,255,0.75)",
          background: "rgba(0,0,0,0.45)",
          border: "1px solid rgba(255,255,255,0.12)",
        }}
      >
        {fs ? "Exit fullscreen" : "Fullscreen"}
      </button>
    </div>
  );
}
