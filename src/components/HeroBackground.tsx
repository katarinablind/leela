"use client";

import { useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// ─── Tree data ───
const TREES = [
  { x: -4, z: -3, height: 2.2, leaf: "#66ccff", trunk: "#446688", seed: 101 },
  { x: 3, z: -5, height: 2.5, leaf: "#ff7700", trunk: "#dddddd", seed: 202 },
  { x: -7, z: -1, height: 1.8, leaf: "#ddaaff", trunk: "#583400", seed: 303 },
  { x: 6, z: -2, height: 2.0, leaf: "#ff66aa", trunk: "#dddddd", seed: 404 },
  { x: -10, z: -7, height: 2.8, leaf: "#77bb41", trunk: "#583400", seed: 505 },
  { x: 9, z: -8, height: 2.4, leaf: "#ffffff", trunk: "#446688", seed: 606 },
  { x: 0, z: -10, height: 2.6, leaf: "#93c83e", trunk: "#446688", seed: 707 },
  { x: -12, z: -12, height: 3.0, leaf: "#ff7700", trunk: "#446688", seed: 909 },
  { x: 11, z: -14, height: 2.6, leaf: "#77bb41", trunk: "#dddddd", seed: 1010 },
];

function generateTree(seed: number, height: number) {
  const trunkPositions: number[] = [];
  const leafPositions: number[] = [];
  const leafSizes: number[] = [];

  let s = seed;
  const rand = () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const strands = 6 + Math.floor(rand() * 8);
  const thickness = 0.08 + rand() * 0.06;
  const detail = 6;
  const branchAngle = 0.35 + rand() * 0.25;
  const leafSpread = 1.8 + rand() * 0.8;

  const growBranch = (start: THREE.Vector3, dir: THREE.Vector3, length: number, iter: number) => {
    const end = start.clone().add(dir.clone().multiplyScalar(length));
    const radius = thickness * (iter / detail);
    for (let i = 0; i < strands; i++) {
      const theta = (i / strands) * Math.PI * 2;
      trunkPositions.push(
        start.x + Math.cos(theta) * radius, start.y, start.z + Math.sin(theta) * radius,
        end.x + Math.cos(theta) * radius * 0.7, end.y, end.z + Math.sin(theta) * radius * 0.7
      );
    }
    if (iter <= 0) {
      for (let i = 0; i < 35; i++) {
        leafPositions.push(
          end.x + (rand() - 0.5) * leafSpread,
          end.y + (rand() - 0.5) * leafSpread,
          end.z + (rand() - 0.5) * leafSpread
        );
        leafSizes.push(0.03 + rand() * 0.35);
      }
      return;
    }
    for (let i = 0; i < 2; i++) {
      const newDir = dir.clone();
      newDir.applyAxisAngle(new THREE.Vector3(1, 0, 0), (rand() - 0.5) * branchAngle * 3);
      newDir.applyAxisAngle(new THREE.Vector3(0, 0, 1), (rand() - 0.5) * branchAngle * 3);
      growBranch(end, newDir, length * 0.72, iter - 1);
    }
  };

  growBranch(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), height * 0.5, detail);
  return { trunkPositions, leafPositions, leafSizes };
}

function Tree({ config, mode }: { config: typeof TREES[0]; mode: "full" | "foliage" }) {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(config.seed * 0.01);
  const tree = useMemo(() => generateTree(config.seed, config.height), [config.seed, config.height]);

  const trunkGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.trunkPositions, 3));
    return g;
  }, [tree]);

  const leafGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.leafPositions, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(tree.leafSizes, 1));
    return g;
  }, [tree]);

  const trunkMat = useMemo(() => new THREE.LineBasicMaterial({
    color: config.trunk,
    transparent: true,
    opacity: 0.9,
  }), [config.trunk]);

  const leafMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(config.leaf) },
      uTime: { value: 0 },
    },
    vertexShader: `
      attribute float size;
      uniform float uTime;
      void main() {
        vec3 pos = position;
        pos.x += sin(uTime * 0.5 + position.y * 2.0) * 0.04;
        pos.y += cos(uTime * 0.3 + position.x * 2.0) * 0.02;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * 2.0 * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        float strength = pow(1.0 - d * 2.0, 1.2);
        vec3 boosted = uColor * 2.5;
        gl_FragColor = vec4(boosted * strength, strength);
      }
    `,
    transparent: true,
    depthWrite: false,
  }), [config.leaf]);

  const rotSpeed = useMemo(() => 0.1 + (config.seed % 7) * 0.03, [config.seed]);
  const rotDir = useMemo(() => config.seed % 2 === 0 ? 1 : -1, [config.seed]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    leafMat.uniforms.uTime.value = timeRef.current;
    if (groupRef.current) groupRef.current.rotation.y += delta * rotSpeed * rotDir;
  });

  return (
    <group position={[config.x, 0, config.z]}>
      <group ref={groupRef} scale={0.7}>
        {mode === "full" && <lineSegments geometry={trunkGeom} material={trunkMat} />}
        <points geometry={leafGeom} material={leafMat} />
      </group>
    </group>
  );
}

function Scene({ mode }: { mode: "full" | "foliage" }) {
  return (
    <group>
      {TREES.map((t, i) => (
        <Tree key={i} config={t} mode={mode} />
      ))}
    </group>
  );
}

export default function HeroBackground({ mode = "full" }: { mode?: "full" | "foliage" }) {
  return (
    <div className="absolute inset-0" style={{ opacity: 1 }}>
      <Canvas
        camera={{ position: [0, 2, 10], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
        }}
      >
        <Scene mode={mode} />
      </Canvas>
    </div>
  );
}
