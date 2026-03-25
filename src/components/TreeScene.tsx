"use client";

import { useRef, useEffect, useCallback } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ParticleTree from "./ParticleTree";

gsap.registerPlugin(ScrollTrigger);

function SceneContent({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  const rootsRef = useRef<THREE.Group>(null);
  const trunkRef = useRef<THREE.Group>(null);
  const canopyRef = useRef<THREE.Group>(null);
  const wholeTreeRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const scrollState = useRef({ progress: 0 });

  const setupScrollTrigger = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    ScrollTrigger.getAll().forEach((t) => t.kill());

    gsap.timeline({
      scrollTrigger: {
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.5,
        onUpdate: (self) => {
          scrollState.current.progress = self.progress;
        },
      },
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
  }, [containerRef]);

  useEffect(() => {
    const timer = setTimeout(setupScrollTrigger, 200);
    return () => clearTimeout(timer);
  }, [setupScrollTrigger]);

  useFrame(() => {
    const p = scrollState.current.progress;
    const roots = rootsRef.current;
    const trunk = trunkRef.current;
    const canopy = canopyRef.current;
    const wholeTree = wholeTreeRef.current;

    if (!roots || !trunk || !canopy || !wholeTree) return;

    // Rotation: slow orbit driven by scroll
    wholeTree.rotation.y = p * Math.PI * 2.5;

    // Separation: tree splits apart in the middle sections
    const splitStart = 0.15;
    const splitEnd = 0.85;
    const splitAmount =
      p < splitStart
        ? 0
        : p > splitEnd
          ? 0
          : Math.sin(((p - splitStart) / (splitEnd - splitStart)) * Math.PI);

    roots.position.y = -splitAmount * 3.0;
    canopy.position.y = splitAmount * 3.0;
    trunk.position.y = 0;

    roots.position.x = -splitAmount * 0.8;
    canopy.position.x = splitAmount * 0.8;

    // Camera follows focus section
    let camY: number;
    let camZ: number;

    if (p < 0.2) {
      camY = 2;
      camZ = 16;
    } else if (p < 0.4) {
      const t = (p - 0.2) / 0.2;
      camY = 2 - t * 5;
      camZ = 16 - t * 4;
    } else if (p < 0.65) {
      const t = (p - 0.4) / 0.25;
      camY = -3 + t * 4;
      camZ = 12;
    } else if (p < 0.85) {
      const t = (p - 0.65) / 0.2;
      camY = 1 + t * 5;
      camZ = 12 + t * 2;
    } else {
      const t = (p - 0.85) / 0.15;
      camY = 6 - t * 4;
      camZ = 14 + t * 2;
    }

    camera.position.y += (camY - camera.position.y) * 0.06;
    camera.position.z += (camZ - camera.position.z) * 0.06;
    camera.lookAt(0, camera.position.y * 0.3, 0);
  });

  return (
    <group ref={wholeTreeRef}>
      <ParticleTree refs={{ rootsRef, trunkRef, canopyRef }} />
    </group>
  );
}

export default function TreeScene({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div className="sticky top-0 h-screen w-full" style={{ marginBottom: "-100vh" }}>
      <Canvas
        camera={{ position: [0, 2, 16], fov: 45 }}
        gl={{ antialias: true }}
        style={{ background: "#0A0A0A" }}
      >
        <SceneContent containerRef={containerRef} />
      </Canvas>
    </div>
  );
}
