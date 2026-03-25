"use client";

import { useRef, useMemo, useEffect } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

interface TreeRefs {
  rootsRef: React.RefObject<THREE.Group | null>;
  trunkRef: React.RefObject<THREE.Group | null>;
  canopyRef: React.RefObject<THREE.Group | null>;
}

// ─── Vertex shader shared by all particle types ───
// World-space cursor distance for reliable glow
const glowVertexShader = `
  attribute float size;
  uniform float uSizeMultiplier;
  uniform float uTime;
  uniform vec3 uCursorWorld;
  uniform float uCursorIntensity;

  varying float vCursorGlow;
  varying vec3 vWorldPos;

  void main() {
    vec3 pos = position;
    pos.x += sin(uTime * 0.5 + position.y * 2.0) * 0.05;
    pos.y += cos(uTime * 0.3 + position.x * 2.0) * 0.03;

    vec4 worldPos = modelMatrix * vec4(pos, 1.0);
    vWorldPos = worldPos.xyz;

    float cursorDist = distance(worldPos.xyz, uCursorWorld);
    float innerRadius = 0.25;
    float outerRadius = 1.2;
    float rawGlow = 1.0 - smoothstep(innerRadius, outerRadius, cursorDist);
    vCursorGlow = rawGlow * uCursorIntensity;

    float sizeBoost = 1.0 + vCursorGlow * 0.8;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = size * uSizeMultiplier * sizeBoost * (400.0 / -mvPosition.z);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// ─── Fragment shader: diffused yellow light illumination ───
const glowFragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uGlowColor;

  varying float vCursorGlow;
  varying vec3 vWorldPos;

  void main() {
    float d = distance(gl_PointCoord, vec2(0.5));
    if (d > 0.5) discard;

    float strength = pow(1.0 - d * 2.0, 2.0);

    // Diffused light: blend base color toward warm yellow
    // Like a real light, it washes the surface color with its own hue
    vec3 litColor = mix(uColor, uGlowColor, vCursorGlow * 0.85);

    // Light brightens what it touches (additive-style boost)
    float brightnessBoost = 1.0 + vCursorGlow * 2.5;
    litColor *= brightnessBoost;

    // Alpha also increases — particles are "revealed" by the light
    float alpha = strength * (0.85 + vCursorGlow * 0.6);
    gl_FragColor = vec4(litColor * strength, alpha);
  }
`;

// ─── Line vertex shader: world-space cursor + composition highlight ───
const lineVertexShader = `
  uniform vec3 uCursorWorld;
  uniform float uCursorIntensity;
  uniform float uTime;

  varying float vCursorGlow;
  varying float vLocalY;

  void main() {
    vLocalY = position.y;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);

    float cursorDist = distance(worldPos.xyz, uCursorWorld);
    float innerRadius = 0.25;
    float outerRadius = 1.2;
    float rawGlow = 1.0 - smoothstep(innerRadius, outerRadius, cursorDist);
    vCursorGlow = rawGlow * uCursorIntensity;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// ─── Line fragment shader: base color + cursor glow + composition highlight ───
const lineFragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uGlowColor;
  uniform float uBaseOpacity;
  uniform float uHighlightY;
  uniform float uHighlightRadius;
  uniform float uHighlightStrength;

  varying float vCursorGlow;
  varying float vLocalY;

  void main() {
    // Composition highlight: color segments yellow near highlightY
    float hlDist = abs(vLocalY - uHighlightY);
    float hlGlow = (1.0 - smoothstep(0.0, uHighlightRadius, hlDist)) * uHighlightStrength;

    // Combine cursor glow and composition highlight
    float totalGlow = max(vCursorGlow, hlGlow);

    // Diffused light washes the line color toward yellow
    vec3 litColor = mix(uColor, uGlowColor, totalGlow * 0.85);
    float brightnessBoost = 1.0 + totalGlow * 2.0;
    litColor *= brightnessBoost;

    float alpha = uBaseOpacity + totalGlow * 0.3;
    gl_FragColor = vec4(litColor, alpha);
  }
`;

function generateTree(seed: number) {
  const trunkPositions: number[] = [];
  const rootPositions: number[] = [];
  const leafPositions: number[] = [];
  const leafSizes: number[] = [];
  const rootParticlePositions: number[] = [];
  const rootParticleSizes: number[] = [];
  const trunkParticlePositions: number[] = [];
  const trunkParticleSizes: number[] = [];

  let s = seed;
  const rand = () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const params = {
    trunkStrands: Math.max(5, 8 + rand() * 12),
    trunkThickness: 0.12 + rand() * 0.1,
    rootStrands: Math.max(6, 5 + rand() * 4),
    height: 2.5 + rand() * 1.0,
    detail: 7,
    branchAngle: 0.4 + rand() * 0.2,
    leafSpread: 2.5 + rand(),
    leafSizeRange: [0.01, 0.35] as [number, number],
  };

  const growBranch = (
    start: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    iter: number
  ) => {
    const end = start.clone().add(dir.clone().multiplyScalar(length));
    const strands = params.trunkStrands;
    const radius = params.trunkThickness * (iter / params.detail);

    for (let i = 0; i < strands; i++) {
      const theta = (i / strands) * Math.PI * 2;
      const osX = Math.cos(theta) * radius;
      const osZ = Math.sin(theta) * radius;
      const oeX = Math.cos(theta) * radius * 0.7;
      const oeZ = Math.sin(theta) * radius * 0.7;
      trunkPositions.push(
        start.x + osX, start.y, start.z + osZ,
        end.x + oeX, end.y, end.z + oeZ
      );
    }

    // Scatter glow particles along trunk segments
    const numTP = Math.max(2, Math.floor(iter * 1.5));
    for (let i = 0; i < numTP; i++) {
      const t = rand();
      trunkParticlePositions.push(
        start.x + (end.x - start.x) * t + (rand() - 0.5) * radius * 2,
        start.y + (end.y - start.y) * t + (rand() - 0.5) * radius * 2,
        start.z + (end.z - start.z) * t + (rand() - 0.5) * radius * 2
      );
      trunkParticleSizes.push(0.02 + rand() * 0.12);
    }

    if (iter <= 0) {
      // 25 particles per tip (balanced density vs performance)
      for (let i = 0; i < 25; i++) {
        leafPositions.push(
          end.x + (rand() - 0.5) * params.leafSpread,
          end.y + (rand() - 0.5) * params.leafSpread,
          end.z + (rand() - 0.5) * params.leafSpread
        );
        leafSizes.push(
          rand() * (params.leafSizeRange[1] - params.leafSizeRange[0]) +
            params.leafSizeRange[0]
        );
      }
      return;
    }

    for (let i = 0; i < 2; i++) {
      const newDir = dir.clone();
      newDir.applyAxisAngle(
        new THREE.Vector3(1, 0, 0),
        (rand() - 0.5) * params.branchAngle * 3
      );
      newDir.applyAxisAngle(
        new THREE.Vector3(0, 0, 1),
        (rand() - 0.5) * params.branchAngle * 3
      );
      growBranch(end, newDir, length * 0.75, iter - 1);
    }
  };

  const growRoots = (
    start: THREE.Vector3,
    dir: THREE.Vector3,
    length: number,
    iter: number
  ) => {
    const end = start.clone().add(dir.clone().multiplyScalar(length));
    const strands = params.rootStrands;
    const radius = params.trunkThickness * 0.4;

    for (let i = 0; i < strands; i++) {
      const theta = (i / strands) * Math.PI * 2;
      rootPositions.push(
        start.x + Math.cos(theta) * radius, start.y, start.z + Math.sin(theta) * radius,
        end.x + Math.cos(theta) * radius, end.y, end.z + Math.sin(theta) * radius
      );
    }

    // Scatter glow particles along root segments
    const numRP = Math.max(3, Math.floor(iter * 2));
    for (let i = 0; i < numRP; i++) {
      const t = rand();
      rootParticlePositions.push(
        start.x + (end.x - start.x) * t + (rand() - 0.5) * radius * 3,
        start.y + (end.y - start.y) * t + (rand() - 0.5) * radius * 3,
        start.z + (end.z - start.z) * t + (rand() - 0.5) * radius * 3
      );
      rootParticleSizes.push(0.03 + rand() * 0.18);
    }

    if (iter <= 0) return;
    const branches = iter > 3 ? 3 : 2;
    for (let i = 0; i < branches; i++) {
      const newDir = dir.clone();
      newDir.x += (rand() - 0.5) * 1.4;
      newDir.z += (rand() - 0.5) * 1.4;
      newDir.normalize();
      growRoots(end, newDir, length * 0.72, iter - 1);
    }
  };

  growBranch(
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0, 1, 0),
    params.height * 0.5,
    params.detail
  );
  // Multiple root anchors for a denser, more visible root system
  growRoots(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1, 0), 1.2, 6);
  growRoots(new THREE.Vector3(0.15, 0, 0.1), new THREE.Vector3(0.3, -1, 0.2).normalize(), 0.9, 5);
  growRoots(new THREE.Vector3(-0.1, 0, 0.15), new THREE.Vector3(-0.2, -1, 0.3).normalize(), 0.9, 5);
  growRoots(new THREE.Vector3(0.1, 0, -0.12), new THREE.Vector3(0.2, -1, -0.3).normalize(), 0.9, 5);

  return { trunkPositions, rootPositions, leafPositions, leafSizes, rootParticlePositions, rootParticleSizes, trunkParticlePositions, trunkParticleSizes };
}

// Warm yellow light color
const GLOW_COLOR = new THREE.Color("#FFC700");

function createGlowMaterial(baseColor: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(baseColor) },
      uGlowColor: { value: GLOW_COLOR.clone() },
      uSizeMultiplier: { value: 1.0 },
      uTime: { value: 0.0 },
      uCursorWorld: { value: new THREE.Vector3(0, -999, 0) },
      uCursorIntensity: { value: 0.0 },
    },
    vertexShader: glowVertexShader,
    fragmentShader: glowFragmentShader,
    transparent: true,
    depthWrite: false,
  });
}

function createLineMaterial(baseColor: string, baseOpacity: number) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(baseColor) },
      uGlowColor: { value: GLOW_COLOR.clone() },
      uBaseOpacity: { value: baseOpacity },
      uCursorWorld: { value: new THREE.Vector3(0, -999, 0) },
      uCursorIntensity: { value: 0.0 },
      uTime: { value: 0.0 },
      uHighlightY: { value: -999.0 },
      uHighlightRadius: { value: 0.8 },
      uHighlightStrength: { value: 0.0 },
    },
    vertexShader: lineVertexShader,
    fragmentShader: lineFragmentShader,
    transparent: true,
    depthWrite: false,
  });
}

export default function ParticleTree({ refs }: { refs: TreeRefs }) {
  const timeRef = useRef(0);

  const tree = useMemo(() => generateTree(42), []);

  const trunkGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.trunkPositions, 3));
    return g;
  }, [tree]);

  const rootGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.rootPositions, 3));
    return g;
  }, [tree]);

  const leafGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.leafPositions, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(tree.leafSizes, 1));
    return g;
  }, [tree]);

  const rootParticleGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.rootParticlePositions, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(tree.rootParticleSizes, 1));
    return g;
  }, [tree]);

  const trunkParticleGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(tree.trunkParticlePositions, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(tree.trunkParticleSizes, 1));
    return g;
  }, [tree]);

  // ─── Particle materials with cursor light support ───
  const leafMat = useMemo(() => createGlowMaterial("#93c83e"), []);
  const rootParticleMat = useMemo(() => createGlowMaterial("#00ccff"), []);
  const trunkParticleMat = useMemo(() => createGlowMaterial("#aaaacc"), []);

  // ─── Line materials with cursor light support ───
  const rootLineMat = useMemo(() => createLineMaterial("#00ccff", 0.9), []);
  const trunkLineMat = useMemo(() => createLineMaterial("#ffffff", 0.85), []);

  // Expose ALL materials on refs for TreeCanvas to animate cursor uniforms
  useEffect(() => {
    const canopy = refs.canopyRef.current;
    if (canopy) {
      canopy.userData.leafMat = leafMat;
    }
    const rootsGroup = refs.rootsRef.current;
    if (rootsGroup) {
      rootsGroup.userData.rootParticleMat = rootParticleMat;
      rootsGroup.userData.rootLineMat = rootLineMat;
    }
    const trunkGroup = refs.trunkRef.current;
    if (trunkGroup) {
      trunkGroup.userData.trunkParticleMat = trunkParticleMat;
      trunkGroup.userData.trunkLineMat = trunkLineMat;
    }
  }, [refs.canopyRef, refs.rootsRef, refs.trunkRef, leafMat, rootParticleMat, trunkParticleMat, rootLineMat, trunkLineMat]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    // Update time on all materials
    leafMat.uniforms.uTime.value = timeRef.current;
    rootParticleMat.uniforms.uTime.value = timeRef.current;
    trunkParticleMat.uniforms.uTime.value = timeRef.current;
    rootLineMat.uniforms.uTime.value = timeRef.current;
    trunkLineMat.uniforms.uTime.value = timeRef.current;
  });

  return (
    <group>
      {/* Roots */}
      <group ref={refs.rootsRef}>
        <lineSegments geometry={rootGeom} material={rootLineMat} />
        <points geometry={rootParticleGeom} material={rootParticleMat} />
      </group>

      {/* Trunk */}
      <group ref={refs.trunkRef}>
        <lineSegments geometry={trunkGeom} material={trunkLineMat} />
        <points geometry={trunkParticleGeom} material={trunkParticleMat} />
      </group>

      {/* Canopy / Foliage */}
      <group ref={refs.canopyRef}>
        <points geometry={leafGeom} material={leafMat} />
      </group>
    </group>
  );
}
