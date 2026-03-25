"use client";

import { useRef, useMemo, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

// ─── Tree themes matching the demo2 forest palette ───
const FOREST_TREES = [
  // Near cluster (visible first)
  { x: -5,  z: -6,  height: 2.2, leaf: "#66ccff", trunk: "#446688", root: "#00a3d7", seed: 101 },
  { x: 4,   z: -8,  height: 2.5, leaf: "#ff7700", trunk: "#dddddd", root: "#00a3d7", seed: 202 },
  { x: -8,  z: -3,  height: 1.8, leaf: "#ddaaff", trunk: "#583400", root: "#00a3d7", seed: 303 },
  { x: 7,   z: -4,  height: 2.0, leaf: "#ff66aa", trunk: "#dddddd", root: "#00a3d7", seed: 404 },

  // Mid ring
  { x: -12, z: -10, height: 2.8, leaf: "#77bb41", trunk: "#583400", root: "#00a3d7", seed: 505 },
  { x: 11,  z: -12, height: 2.4, leaf: "#ffffff", trunk: "#446688", root: "#00a3d7", seed: 606 },

  // Far scattered
  { x: -14, z: -18, height: 3.0, leaf: "#ff7700", trunk: "#446688", root: "#00a3d7", seed: 909 },
  { x: 13,  z: -20, height: 2.6, leaf: "#77bb41", trunk: "#dddddd", root: "#00a3d7", seed: 1010 },
];

// Indices of the 3 "connected" trees (main center + left + right)
const CONNECTED_TREE_INDICES = [0, 3]; // cyan left, pink right (main tree is always connected)

// Connection points: main center tree connects to left and right (V shape from sketch)
// Each connection: which forest tree, what Y on that tree the string meets, what Y on main tree
const STRING_CONNECTIONS = [
  { forestIdx: 0, forestY: 1.8, mainY: 1.2 }, // main → cyan left (mid-trunk)
  { forestIdx: 3, forestY: 1.0, mainY: 1.8 }, // main → pink right (lower-trunk)
];

// ─── Tree generator ───
function generateForestTree(seed: number, height: number) {
  const trunkPositions: number[] = [];
  const rootPositions: number[] = [];
  const leafPositions: number[] = [];
  const leafSizes: number[] = [];

  let s = seed;
  const rand = () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const strands = 6 + Math.floor(rand() * 8);
  const thickness = 0.08 + rand() * 0.06;
  const rootStrands = 4 + Math.floor(rand() * 4);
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
      for (let i = 0; i < 25; i++) {
        leafPositions.push(
          end.x + (rand() - 0.5) * leafSpread,
          end.y + (rand() - 0.5) * leafSpread,
          end.z + (rand() - 0.5) * leafSpread
        );
        leafSizes.push(0.01 + rand() * 0.25);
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

  const growRoots = (start: THREE.Vector3, dir: THREE.Vector3, length: number, iter: number) => {
    const end = start.clone().add(dir.clone().multiplyScalar(length));
    const radius = thickness * 0.3;
    for (let i = 0; i < rootStrands; i++) {
      const theta = (i / rootStrands) * Math.PI * 2;
      rootPositions.push(
        start.x + Math.cos(theta) * radius, start.y, start.z + Math.sin(theta) * radius,
        end.x + Math.cos(theta) * radius, end.y, end.z + Math.sin(theta) * radius
      );
    }
    if (iter <= 0) return;
    for (let i = 0; i < 2; i++) {
      const newDir = dir.clone();
      newDir.x += (rand() - 0.5) * 1.2;
      newDir.z += (rand() - 0.5) * 1.2;
      newDir.normalize();
      growRoots(end, newDir, length * 0.7, iter - 1);
    }
  };

  growBranch(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 1, 0), height * 0.5, detail);
  growRoots(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, -1, 0), 0.8, 4);
  growRoots(new THREE.Vector3(0.1, 0, 0.1), new THREE.Vector3(0.2, -1, 0.2).normalize(), 0.6, 3);
  growRoots(new THREE.Vector3(-0.1, 0, 0.1), new THREE.Vector3(-0.2, -1, 0.2).normalize(), 0.6, 3);

  return { trunkPositions, rootPositions, leafPositions, leafSizes };
}

// ─── Highlight line shader: colors segments yellow near a Y position ───
const highlightLineVertexShader = `
  varying float vLocalY;
  void main() {
    vLocalY = position.y;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const highlightLineFragmentShader = `
  uniform vec3 uBaseColor;
  uniform vec3 uHighlightColor;
  uniform float uOpacity;
  uniform float uHighlightY;
  uniform float uHighlightRadius;
  uniform float uHighlightStrength;

  varying float vLocalY;

  void main() {
    // How close is this fragment to the highlight Y?
    float dist = abs(vLocalY - uHighlightY);
    float glow = 1.0 - smoothstep(0.0, uHighlightRadius, dist);
    glow *= uHighlightStrength;

    vec3 color = mix(uBaseColor, uHighlightColor, glow);
    float brightness = 1.0 + glow * 2.0;
    gl_FragColor = vec4(color * brightness, uOpacity);
  }
`;

function createHighlightLineMaterial(baseColor: string) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uBaseColor: { value: new THREE.Color(baseColor) },
      uHighlightColor: { value: new THREE.Color("#FFC700") },
      uOpacity: { value: 0 },
      uHighlightY: { value: -999 },
      uHighlightRadius: { value: 0.6 }, // ~few inches above and below
      uHighlightStrength: { value: 0 },
    },
    vertexShader: highlightLineVertexShader,
    fragmentShader: highlightLineFragmentShader,
    transparent: true,
    depthWrite: false,
  });
}

// ─── Individual forest tree with Y-based highlight ───
function ForestTree({ config, opacity, highlightY }: {
  config: typeof FOREST_TREES[0];
  opacity: number;
  highlightY?: number; // local Y where the connection string meets — colors tree yellow there
}) {
  const groupRef = useRef<THREE.Group>(null);
  const timeRef = useRef(config.seed * 0.01);
  const tree = useMemo(() => generateForestTree(config.seed, config.height), [config.seed, config.height]);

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

  // Use highlight shader materials for trunk and root lines
  const trunkMat = useMemo(() => createHighlightLineMaterial(config.trunk), [config.trunk]);
  const rootMat = useMemo(() => createHighlightLineMaterial(config.root), [config.root]);

  const leafMat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(config.leaf) },
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    },
    vertexShader: `
      attribute float size;
      uniform float uTime;
      void main() {
        vec3 pos = position;
        pos.x += sin(uTime * 0.5 + position.y * 2.0) * 0.04;
        pos.y += cos(uTime * 0.3 + position.x * 2.0) * 0.02;
        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_PointSize = size * 1.3 * (300.0 / -mvPosition.z);
        gl_Position = projectionMatrix * mvPosition;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        float d = distance(gl_PointCoord, vec2(0.5));
        if (d > 0.5) discard;
        float strength = pow(1.0 - d * 2.0, 1.5);
        vec3 boosted = uColor * 1.8;
        gl_FragColor = vec4(boosted * strength, strength * uOpacity);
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
    leafMat.uniforms.uOpacity.value = opacity;
    trunkMat.uniforms.uOpacity.value = 0.9 * opacity;
    rootMat.uniforms.uOpacity.value = 0.85 * opacity;

    // Set highlight position and strength
    const hasHighlight = highlightY !== undefined && highlightY > -900;
    trunkMat.uniforms.uHighlightY.value = hasHighlight ? highlightY : -999;
    trunkMat.uniforms.uHighlightStrength.value = hasHighlight ? 1.0 : 0;
    rootMat.uniforms.uHighlightY.value = hasHighlight ? highlightY : -999;
    rootMat.uniforms.uHighlightStrength.value = hasHighlight ? 1.0 : 0;

    if (groupRef.current) {
      groupRef.current.rotation.y += delta * rotSpeed * rotDir;
    }
  });

  return (
    <group position={[config.x, 0, config.z]}>
      <group ref={groupRef} scale={0.7}>
        <lineSegments geometry={trunkGeom} material={trunkMat} />
        <lineSegments geometry={rootGeom} material={rootMat} />
        <points geometry={leafGeom} material={leafMat} />
      </group>
    </group>
  );
}

// ─── Ground particles (subtle ambient glow on the forest floor) ───
function GroundParticles({ opacity }: { opacity: number }) {
  const timeRef = useRef(0);

  const { geom, mat } = useMemo(() => {
    const positions: number[] = [];
    const sizes: number[] = [];
    for (let i = 0; i < 300; i++) {
      positions.push(
        (Math.random() - 0.5) * 40,
        -0.5 + Math.random() * 0.3,
        -Math.random() * 30
      );
      sizes.push(0.02 + Math.random() * 0.08);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(sizes, 1));

    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
      },
      vertexShader: `
        attribute float size;
        uniform float uTime;
        void main() {
          vec3 pos = position;
          pos.y += sin(uTime * 0.2 + position.x * 0.5) * 0.05;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = size * (200.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform float uOpacity;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float strength = pow(1.0 - d * 2.0, 1.5);
          vec3 color = vec3(0.4, 0.6, 0.9);
          gl_FragColor = vec4(color * 0.8, strength * uOpacity * 0.45);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    return { geom: g, mat: m };
  }, []);

  useFrame((_, delta) => {
    timeRef.current += delta;
    mat.uniforms.uTime.value = timeRef.current;
    mat.uniforms.uOpacity.value = opacity;
  });

  return <points geometry={geom} material={mat} />;
}

// ─── Connection string between two world points ───
function ConnectionString({ from, to, opacity }: {
  from: THREE.Vector3;
  to: THREE.Vector3;
  opacity: number;
}) {
  const timeRef = useRef(Math.random() * 100);
  const PARTICLE_COUNT = 40;

  const lineGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setFromPoints([from, to]);
    return g;
  }, [from, to]);

  const lineMat = useMemo(() => new THREE.LineBasicMaterial({
    color: "#FFD633",
    transparent: true,
    opacity: 0,
    linewidth: 2,
  }), []);

  // Particles that float around the string
  const { particleGeom, particleMat } = useMemo(() => {
    const positions = new Float32Array(PARTICLE_COUNT * 3);
    const sizes = new Float32Array(PARTICLE_COUNT);
    const offsets = new Float32Array(PARTICLE_COUNT); // t along string [0,1]

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      offsets[i] = Math.random();
      sizes[i] = 0.02 + Math.random() * 0.06;
      // Initial positions along string
      const t = offsets[i];
      positions[i * 3] = from.x + (to.x - from.x) * t;
      positions[i * 3 + 1] = from.y + (to.y - from.y) * t;
      positions[i * 3 + 2] = from.z + (to.z - from.z) * t;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute("size", new THREE.Float32BufferAttribute(sizes, 1));
    g.setAttribute("aOffset", new THREE.Float32BufferAttribute(offsets, 1));

    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uOpacity: { value: 0 },
        uFrom: { value: from.clone() },
        uTo: { value: to.clone() },
      },
      vertexShader: `
        attribute float size;
        attribute float aOffset;
        uniform float uTime;
        uniform vec3 uFrom;
        uniform vec3 uTo;
        uniform float uOpacity;
        varying float vAlpha;
        void main() {
          float t = aOffset;
          vec3 linePos = mix(uFrom, uTo, t);
          // Float around the line
          float wobble = 0.15;
          linePos.x += sin(uTime * 0.8 + t * 12.0) * wobble;
          linePos.y += cos(uTime * 0.6 + t * 10.0) * wobble;
          linePos.z += sin(uTime * 0.7 + t * 8.0 + 1.5) * wobble;
          vAlpha = uOpacity * (0.5 + 0.5 * sin(uTime * 0.5 + t * 6.0));
          vec4 mvPosition = modelViewMatrix * vec4(linePos, 1.0);
          gl_PointSize = size * (250.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying float vAlpha;
        void main() {
          float d = distance(gl_PointCoord, vec2(0.5));
          if (d > 0.5) discard;
          float strength = pow(1.0 - d * 2.0, 1.2);
          vec3 color = vec3(1.0, 0.84, 0.1); // bright golden
          gl_FragColor = vec4(color * 3.0 * strength, strength * vAlpha);
        }
      `,
      transparent: true,
      depthWrite: false,
    });

    return { particleGeom: g, particleMat: m };
  }, [from, to]);

  const lineObj = useMemo(() => {
    const l = new THREE.Line(lineGeom, lineMat);
    return l;
  }, [lineGeom, lineMat]);

  useFrame((_, delta) => {
    timeRef.current += delta;
    lineMat.opacity = opacity * 0.95;
    particleMat.uniforms.uTime.value = timeRef.current;
    particleMat.uniforms.uOpacity.value = opacity * 1.2;
  });

  return (
    <group>
      <primitive object={lineObj} />
      <points geometry={particleGeom} material={particleMat} />
    </group>
  );
}

// ─── Main composition scene ───
export default function CompositionScene({
  opacityRef,
  scrollProgressRef,
}: {
  opacityRef: React.RefObject<number>;
  scrollProgressRef: React.RefObject<number>;
}) {
  const [opacity, setOpacity] = useState(0);
  const [scrollP, setScrollP] = useState(0);

  useFrame(() => {
    const val = opacityRef.current;
    setOpacity((prev) => {
      if (Math.abs(prev - val) > 0.02 || (prev < 0.01 && val >= 0.01) || (prev >= 0.01 && val < 0.01)) {
        return val;
      }
      return prev;
    });
    setScrollP(scrollProgressRef.current);
  });

  if (opacity < 0.01) return null;

  // During trace section (p > 0.86), fade non-connected trees to 15%
  const isTrace = scrollP > 0.86;
  const traceFade = isTrace ? Math.min(1, (scrollP - 0.86) / 0.04) : 0;

  // Connection strings: from main tree (center, 0,0) to connected forest trees
  const connectionOpacity = opacity * (1 - traceFade * 0.3); // slightly dim connections in trace

  return (
    <group>
      {/* Forest trees — connected ones get yellow highlight at connection Y, others dim in trace */}
      {FOREST_TREES.map((config, i) => {
        const isConnected = CONNECTED_TREE_INDICES.includes(i);
        const treeOpacity = isConnected
          ? opacity
          : opacity * (1 - traceFade * 0.85); // fade to ~15%

        // Find the highlight Y for this tree (where the string connects)
        const conn = STRING_CONNECTIONS.find(c => c.forestIdx === i);
        // Scale by 0.7 because the group has scale={0.7}, so local Y in geometry
        // maps to world Y * 0.7. The forestY is in world coords, so divide by scale.
        const highlightY = conn ? conn.forestY / 0.7 : undefined;

        return (
          <ForestTree
            key={i}
            config={config}
            opacity={treeOpacity}
            highlightY={highlightY}
          />
        );
      })}

      {/* Connection strings: V shape from main center tree to left and right */}
      {STRING_CONNECTIONS.map((conn, i) => {
        const tree = FOREST_TREES[conn.forestIdx];
        return (
          <ConnectionString
            key={`conn-${i}`}
            from={new THREE.Vector3(0, conn.mainY, 0)}
            to={new THREE.Vector3(tree.x, conn.forestY, tree.z)}
            opacity={connectionOpacity}
          />
        );
      })}

      {/* Ground particles */}
      <GroundParticles opacity={opacity * (1 - traceFade * 0.7)} />
    </group>
  );
}
