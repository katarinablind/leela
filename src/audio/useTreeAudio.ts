"use client";

import { useEffect, useRef, useCallback } from "react";
import treeAudio from "./TreeAudio";
import { cursorState } from "@/components/TreeCanvas";

/**
 * Hook that initializes the tree audio system and keeps it updated.
 * Call this once in the top-level page component.
 *
 * Audio starts on the first user interaction (click/pointerdown)
 * to satisfy browser autoplay policies.
 */
export function useTreeAudio() {
  const audioStarted = useRef(false);
  const rafId = useRef<number>(0);

  const startAudio = useCallback(async () => {
    if (audioStarted.current) return;
    audioStarted.current = true;

    await treeAudio.init();
    await treeAudio.start();

    // Start the update loop
    const update = () => {
      treeAudio.updateScroll(cursorState.scrollProgress);
      treeAudio.updateCursor(
        cursorState.worldPos.y,
        cursorState.intensity,
        cursorState.onTree
      );
      rafId.current = requestAnimationFrame(update);
    };
    rafId.current = requestAnimationFrame(update);
  }, []);

  useEffect(() => {
    // Listen for first user interaction to start audio
    const handler = () => {
      startAudio();
      // Remove listeners after first trigger
      window.removeEventListener("click", handler);
      window.removeEventListener("pointerdown", handler);
    };

    window.addEventListener("click", handler);
    window.addEventListener("pointerdown", handler);

    return () => {
      window.removeEventListener("click", handler);
      window.removeEventListener("pointerdown", handler);
      cancelAnimationFrame(rafId.current);
      treeAudio.dispose();
    };
  }, [startAudio]);
}
