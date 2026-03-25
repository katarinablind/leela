"use client";

import { useRef, useEffect } from "react";
import { Canvas, useThree, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import ParticleTree from "./ParticleTree";
import CompositionScene from "./CompositionScene";
import TerrainPlane from "./TerrainPlane";

// Normalized progress within a section (0-1)
function sectionT(p: number, start: number, end: number): number {
  return Math.max(0, Math.min(1, (p - start) / (end - start)));
}

// Smooth easing for transitions
function easeInOut(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

// Linear interpolation
function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// ─── Cursor state (shared between event handler and render loop) ───
const cursorNDC = new THREE.Vector2(-999, -999);
let cursorActive = false;
let cursorLastMoveTime = 0;

// ─── Exported cursor state for audio system ───
export const cursorState = {
  worldPos: new THREE.Vector3(0, -999, 0),
  intensity: 0,
  onTree: false,
  scrollProgress: 0,
};

// ─── Tree bounding check (approximate cylinder) ───
function isOnTree(pos: THREE.Vector3): boolean {
  const y = pos.y;
  const xzDist = Math.sqrt(pos.x * pos.x + pos.z * pos.z);
  if (y < -3.5 || y > 7) return false;
  let maxRadius: number;
  if (y < 0) maxRadius = 3.0;
  else if (y < 2.5) maxRadius = 1.5;
  else maxRadius = 4.0;
  return xzDist < maxRadius;
}

function SceneContent() {
  const rootsRef = useRef<THREE.Group>(null);
  const trunkRef = useRef<THREE.Group>(null);
  const canopyRef = useRef<THREE.Group>(null);
  const wholeTreeRef = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const timeRef = useRef(0);

  // Composition scene opacity and scroll progress
  const compositionOpacity = useRef(0);
  const terrainOpacity = useRef(0);
  const scrollProgressRef = useRef(0);

  // Smoothed camera values for gentle interpolation
  const smoothCamY = useRef(2.0);
  const smoothCamZ = useRef(12.0);
  const smoothLookY = useRef(1.5);

  // Cursor world position and intensity (eased)
  const cursorWorldSmooth = useRef(new THREE.Vector3(0, -999, 0));
  const cursorIntensitySmooth = useRef(0);
  const raycaster = useRef(new THREE.Raycaster());
  // Reusable objects to avoid GC
  const _plane = useRef(new THREE.Plane());
  const _planeNormal = useRef(new THREE.Vector3(0, 0, 1));
  const _planePoint = useRef(new THREE.Vector3(0, 0, 0));
  const _targetWorld = useRef(new THREE.Vector3());

  useFrame((_, delta) => {
    timeRef.current += delta;

    const scrollMax =
      document.documentElement.scrollHeight - window.innerHeight;
    const p = scrollMax > 0 ? window.scrollY / scrollMax : 0;

    const roots = rootsRef.current;
    const trunk = trunkRef.current;
    const canopy = canopyRef.current;
    const wholeTree = wholeTreeRef.current;

    if (!roots || !trunk || !canopy || !wholeTree) return;

    // ─── Section progress values (8 sections: hero, context, roots, trunk, canopy, compose, trace, soundmap) ───
    const rootsT = easeInOut(sectionT(p, 0.20, 0.32));
    const trunkT = easeInOut(sectionT(p, 0.33, 0.45));
    const canopyT = easeInOut(sectionT(p, 0.45, 0.57));
    const composeT = easeInOut(sectionT(p, 0.58, 0.70));
    const traceT = easeInOut(sectionT(p, 0.70, 0.82));
    const soundmapT = easeInOut(sectionT(p, 0.83, 1.0));

    // ─── Camera targets ───
    let camY = 2.0;
    let camZ = 12.0;
    let lookY = 1.5;

    if (p < 0.20) {
      // Hero + Context — camera at default overview
      camY = 2.0;
      camZ = 12.0;
      lookY = 1.5;
    } else if (p < 0.32) {
      camY = lerp(2.0, -0.8, rootsT);
      camZ = lerp(12.0, 2.5, rootsT);
      lookY = lerp(1.5, -1.2, rootsT);
    } else if (p < 0.45) {
      camY = lerp(-0.8, 1.0, trunkT);
      camZ = lerp(2.5, 1.5, trunkT);
      lookY = lerp(-1.2, 2.5, trunkT);
    } else if (p < 0.57) {
      camY = lerp(1.0, 4.0, canopyT);
      camZ = lerp(1.5, 0.5, canopyT);
      lookY = lerp(2.5, 4.5, canopyT);
    } else if (p < 0.70) {
      camY = lerp(4.0, 2.0, composeT);
      camZ = lerp(0.5, 10.0, composeT);
      lookY = lerp(4.5, 1.5, composeT);
    } else if (p < 0.82) {
      // Trace section — transition to top-down/plan view
      camY = lerp(2.0, 25.0, traceT);
      camZ = lerp(10.0, 0.001, traceT);
      lookY = lerp(1.5, -4.0, traceT);
    } else {
      // Soundmap section — hold position, trees fade out
      camY = 2.0;
      camZ = 12.0;
      lookY = 1.5;
    }

    // Smooth camera interpolation — fast enough to track scroll, smooth enough to avoid choppiness
    const camLerp = 1.0 - Math.pow(0.001, delta); // ~0.93 at 60fps — very responsive but smooth
    smoothCamY.current += (camY - smoothCamY.current) * camLerp;
    smoothCamZ.current += (camZ - smoothCamZ.current) * camLerp;
    smoothLookY.current += (lookY - smoothLookY.current) * camLerp;

    camera.position.y = smoothCamY.current;
    camera.position.z = smoothCamZ.current;
    camera.lookAt(0, smoothLookY.current, 0);

    // ─── Cursor: raycast to world space + ease intensity ───
    const timeSinceMove = (performance.now() - cursorLastMoveTime) / 1000;
    const targetIntensity = cursorActive && timeSinceMove < 2.0 ? 1.0 : 0.0;
    const easeFactor = targetIntensity > cursorIntensitySmooth.current ? 12.0 : 2.5;
    cursorIntensitySmooth.current += (targetIntensity - cursorIntensitySmooth.current) * easeFactor * delta;
    if (cursorIntensitySmooth.current < 0.001) cursorIntensitySmooth.current = 0;

    if (cursorActive && cursorIntensitySmooth.current > 0) {
      raycaster.current.setFromCamera(cursorNDC, camera);
      _plane.current.setFromNormalAndCoplanarPoint(_planeNormal.current, _planePoint.current);
      const hit = raycaster.current.ray.intersectPlane(_plane.current, _targetWorld.current);
      if (hit) {
        const posEase = 12.0;
        cursorWorldSmooth.current.x += (hit.x - cursorWorldSmooth.current.x) * posEase * delta;
        cursorWorldSmooth.current.y += (hit.y - cursorWorldSmooth.current.y) * posEase * delta;
        cursorWorldSmooth.current.z += (hit.z - cursorWorldSmooth.current.z) * posEase * delta;
      }
    }

    // ─── Update cursor uniforms on ALL materials (particles + lines) ───
    const allMats: THREE.ShaderMaterial[] = [];
    const leafMat = canopy.userData.leafMat as THREE.ShaderMaterial | undefined;
    const rootParticleMat = roots.userData.rootParticleMat as THREE.ShaderMaterial | undefined;
    const trunkParticleMat = trunk.userData.trunkParticleMat as THREE.ShaderMaterial | undefined;
    const rootLineMat = roots.userData.rootLineMat as THREE.ShaderMaterial | undefined;
    const trunkLineMat = trunk.userData.trunkLineMat as THREE.ShaderMaterial | undefined;

    if (leafMat) allMats.push(leafMat);
    if (rootParticleMat) allMats.push(rootParticleMat);
    if (trunkParticleMat) allMats.push(trunkParticleMat);
    if (rootLineMat) allMats.push(rootLineMat);
    if (trunkLineMat) allMats.push(trunkLineMat);

    for (const mat of allMats) {
      mat.uniforms.uCursorWorld.value.copy(cursorWorldSmooth.current);
      mat.uniforms.uCursorIntensity.value = cursorIntensitySmooth.current;
    }

    // ─── Leaf size multiplier (reduce when inside canopy) ───
    if (leafMat) {
      const sizeMult = p >= 0.45 && p < 0.57 ? lerp(1.0, 0.6, canopyT) : 1.0;
      leafMat.uniforms.uSizeMultiplier.value = sizeMult;
    }

    // ─── Main tree opacity — fade out only during soundmap section ───
    const mainTreeOpacity = p > 0.83 ? Math.max(0, 1.0 - soundmapT) : 1.0;
    // Apply fade to line materials by resetting base opacity then scaling
    if (rootLineMat) {
      rootLineMat.uniforms.uBaseOpacity.value = 0.9 * mainTreeOpacity;
    }
    if (trunkLineMat) {
      trunkLineMat.uniforms.uBaseOpacity.value = 0.85 * mainTreeOpacity;
    }
    // Apply fade to particle materials via size multiplier
    if (leafMat) {
      leafMat.uniforms.uSizeMultiplier.value *= mainTreeOpacity;
    }
    if (rootParticleMat) {
      rootParticleMat.uniforms.uSizeMultiplier.value = mainTreeOpacity;
    }
    if (trunkParticleMat) {
      trunkParticleMat.uniforms.uSizeMultiplier.value = mainTreeOpacity;
    }

    // ─── Highlight main tree trunk yellow when composition is visible ───
    if (trunkLineMat && trunkLineMat.uniforms.uHighlightY) {
      const hlStrength = compositionOpacity.current;
      trunkLineMat.uniforms.uHighlightY.value = 1.5; // mid-trunk
      trunkLineMat.uniforms.uHighlightStrength.value = hlStrength;
    }

    // ─── Composition scene opacity (visible during compose + trace, fade during soundmap) ───
    if (p >= 0.56 && p <= 1.0) {
      if (p < 0.60) compositionOpacity.current = (p - 0.56) / 0.04;
      else if (p > 0.85) compositionOpacity.current = Math.max(0, 1.0 - (p - 0.85) / 0.06);
      else compositionOpacity.current = 1.0;
    } else {
      compositionOpacity.current = Math.max(0, compositionOpacity.current - delta * 3);
    }
    // ─── Terrain opacity (visible during trace + soundmap) ───
    if (p >= 0.68 && p <= 1.0) {
      if (p < 0.72) terrainOpacity.current = (p - 0.68) / 0.04;
      else if (p > 0.92) terrainOpacity.current = Math.max(0, 1.0 - (p - 0.92) / 0.08);
      else terrainOpacity.current = 1.0;
    } else {
      terrainOpacity.current = Math.max(0, terrainOpacity.current - delta * 3);
    }

    scrollProgressRef.current = p;

    // ─── Update exported cursor state for audio ───
    cursorState.worldPos.copy(cursorWorldSmooth.current);
    cursorState.intensity = cursorIntensitySmooth.current;
    cursorState.onTree = isOnTree(cursorWorldSmooth.current);
    cursorState.scrollProgress = p;

    // ─── Split logic: focused part at origin, others pushed away ───
    if (p < 0.20) {
      roots.position.y = 0;
      roots.scale.set(1, 1, 1);
    } else if (p < 0.32) {
      roots.position.y = 0;
      const rs = lerp(1.0, 2.0, rootsT);
      roots.scale.set(rs, rs, rs);
    } else if (p < 0.58) {
      const pushT = easeInOut(sectionT(p, 0.32, 0.38));
      roots.position.y = lerp(0, -8, pushT);
      roots.scale.set(1, 1, 1);
    } else {
      const returnT = easeInOut(sectionT(p, 0.58, 0.64));
      roots.position.y = lerp(-8, 0, returnT);
      roots.scale.set(1, 1, 1);
    }

    if (p < 0.20) {
      trunk.position.y = 0;
      trunk.scale.set(1, 1, 1);
    } else if (p < 0.32) {
      trunk.position.y = lerp(0, 8, rootsT);
      trunk.scale.set(1, 1, 1);
    } else if (p < 0.45) {
      trunk.position.y = 0;
      const ts = lerp(1.0, 1.3, trunkT);
      trunk.scale.set(ts, ts, ts);
    } else if (p < 0.58) {
      const pushT = easeInOut(sectionT(p, 0.45, 0.52));
      trunk.position.y = lerp(0, -8, pushT);
      trunk.scale.set(1, 1, 1);
    } else {
      const returnT = easeInOut(sectionT(p, 0.58, 0.64));
      trunk.position.y = lerp(-8, 0, returnT);
      trunk.scale.set(1, 1, 1);
    }

    if (p < 0.20) {
      canopy.position.y = 0;
      canopy.scale.set(1, 1, 1);
    } else if (p < 0.32) {
      canopy.position.y = lerp(0, 10, rootsT);
      canopy.scale.set(1, 1, 1);
    } else if (p < 0.45) {
      canopy.position.y = 10;
      canopy.scale.set(1, 1, 1);
    } else if (p < 0.57) {
      canopy.position.y = 0;
      const cs = lerp(1.0, 1.5, canopyT);
      canopy.scale.set(cs, cs, cs);
    } else {
      canopy.position.y = 0;
      canopy.scale.set(1, 1, 1);
    }

    // ─── Rotation ───
    const rotSpeed = p < 0.20 || p > 0.82 ? 0.3 : 0.1;
    wholeTree.rotation.y += delta * rotSpeed;
  });

  return (
    <>
      <group ref={wholeTreeRef}>
        <ParticleTree refs={{ rootsRef, trunkRef, canopyRef }} />
      </group>
      <CompositionScene opacityRef={compositionOpacity} scrollProgressRef={scrollProgressRef} />
      <TerrainPlane opacityRef={terrainOpacity} />
    </>
  );
}

export default function TreeCanvas() {
  // Track cursor globally (doesn't block scroll or text interaction)
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      cursorNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
      cursorNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
      cursorActive = true;
      cursorLastMoveTime = performance.now();
    };
    const onLeave = () => { cursorActive = false; };
    window.addEventListener("mousemove", onMove);
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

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
        camera={{ position: [0, 2, 12], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0);
          scene.background = null;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.0;
        }}
      >
        <SceneContent />
        <EffectComposer>
          <Bloom
            intensity={0.15}
            luminanceThreshold={0.6}
            luminanceSmoothing={0.3}
            mipmapBlur
            radius={0.3}
          />
        </EffectComposer>
      </Canvas>
    </div>
  );
}
