"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

export default function PageTransition({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  const isFirst = useRef(true);
  const [mounted, setMounted] = useState(false);

  // Mark as mounted on first client render
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    // Skip animation on initial mount — content should be visible immediately
    if (isFirst.current) {
      isFirst.current = false;
      return;
    }

    const el = ref.current;
    if (!el) return;

    // Reset to enter state
    el.classList.remove("page-transition-active");
    el.classList.add("page-transition-enter");

    // Trigger transition on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        el.classList.remove("page-transition-enter");
        el.classList.add("page-transition-active");
      });
    });
  }, [pathname]);

  return (
    <div
      ref={ref}
      className={mounted ? "page-transition-active" : "page-transition-active"}
    >
      {children}
    </div>
  );
}
