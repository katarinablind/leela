"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Generate canopy-like particle clusters — same approach as ParticleTree
// but positioned all around the camera as if we're inside the canopy
function generateCanopyCloud(seed: number) {
  const positions: number[] = [];
  const sizes: number[] = [];

  let s = seed;
  const rand = () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };

  // Create ~30 cluster centers spread around the viewer
  const clusterCount = 30;
  for (let c = 0; c < clusterCount; c++) {
    // Cluster positions: surround the camera in a sphere
    const angle = rand() * Math.PI * 2;
    const elevation = (rand() - 0.4) * Math.PI * 0.8; // slightly biased upward
    const dist = 1 + rand() * 5;

    const cx = Math.cos(angle) * Math.cos(elevation) * dist;
    const cy = Math.sin(elevation) * dist;
    const cz = Math.sin(angle) * Math.cos(elevation) * dist - 2;

    // Each cluster has 20-35 particles (like branch tip foliage)
    const leafCount = 20 + Math.floor(rand() * 15);
    const spread = 1.0 + rand() * 1.8;

    for (let i = 0; i < leafCount; i++) {
      positions.push(
        cx + (rand() - 0.5) * spread,
        cy + (rand() - 0.5) * spread,
        cz + (rand() - 0.5) * spread
      );
      sizes.push(0.05 + rand() * 0.45);
    }
  }

  return { positions: new Float32Array(positions), sizes: new Float32Array(sizes) };
}

// Same vertex/fragment shaders as ParticleTree canopy — just without cursor glow
const vertexShader = `
  attribute float size;
  uniform float uTime;
  uniform float uSizeMultiplier;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.5 + position.y * 2.0) * 0.05;
    pos.y += cos(uTime * 0.3 + position.x * 2.0) * 0.03;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = size * uSizeMultiplier * (400.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const fragmentShader = `
  uniform vec3 uColor;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;

    float strength = pow(1.0 - d * 2.0, 1.5);
    float alpha = strength * 0.9;
    gl_FragColor = vec4(uColor * 1.2 * strength, alpha);
  }
`;

function FoliageScene() {
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  const { geometry, uniforms } = useMemo(() => {
    const cloud = generateCanopyCloud(42);

    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(cloud.positions, 3));
    geo.setAttribute("size", new THREE.BufferAttribute(cloud.sizes, 1));

    const u = {
      uColor: { value: new THREE.Color("#93c83e") },
      uTime: { value: 0 },
      uSizeMultiplier: { value: 1.0 },
    };

    return { geometry: geo, uniforms: u };
  }, []);

  useFrame((_, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += delta;

    // Rotate the whole cloud slowly around center
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.08;
      groupRef.current.rotation.x += delta * 0.02;
    }

    // Fade out as page scrolls
    const scrollMax = document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollMax > 0 ? window.scrollY / scrollMax : 0;
    const fade = 1.0 - Math.min(1, p / 0.12);
    matRef.current.uniforms.uSizeMultiplier.value = Math.max(0, fade);
  });

  return (
    <group ref={groupRef}>
    <points geometry={geometry}>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
      />
    </points>
    </group>
  );
}

export default function ImmersiveFoliage() {
  return (
    <div
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100vw",
        height: "100vh",
        zIndex: 1,
        pointerEvents: "none",
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 0], fov: 60 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
      >
        <FoliageScene />
      </Canvas>
    </div>
  );
}
