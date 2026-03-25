import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const vertexShader = `
  //
  // Simplex 3D noise
  //
  vec4 permute(vec4 x){ return mod(((x*34.0)+1.0)*x, 289.0); }
  vec4 taylorInvSqrt(vec4 r){ return 1.79284291400159 - 0.85373472095314 * r; }

  float snoise(vec3 v){
    const vec2 C = vec2(1.0/6.0, 1.0/3.0);
    const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
    vec3 i  = floor(v + dot(v, C.yyy));
    vec3 x0 = v - i + dot(i, C.xxx);
    vec3 g  = step(x0.yzx, x0.xyz);
    vec3 l  = 1.0 - g;
    vec3 i1 = min(g.xyz, l.zxy);
    vec3 i2 = max(g.xyz, l.zxy);
    vec3 x1 = x0 - i1 + C.xxx;
    vec3 x2 = x0 - i2 + C.yyy;
    vec3 x3 = x0 - D.yyy;
    i = mod(i, 289.0);
    vec4 p = permute(permute(permute(
        i.z + vec4(0.0, i1.z, i2.z, 1.0))
      + i.y + vec4(0.0, i1.y, i2.y, 1.0))
      + i.x + vec4(0.0, i1.x, i2.x, 1.0));
    float n_ = 1.0/7.0;
    vec3 ns = n_ * D.wyz - D.xzx;
    vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
    vec4 x_ = floor(j * ns.z);
    vec4 y_ = floor(j - 7.0 * x_);
    vec4 x  = x_ * ns.x + ns.yyyy;
    vec4 y  = y_ * ns.x + ns.yyyy;
    vec4 h  = 1.0 - abs(x) - abs(y);
    vec4 b0 = vec4(x.xy, y.xy);
    vec4 b1 = vec4(x.zw, y.zw);
    vec4 s0 = floor(b0)*2.0 + 1.0;
    vec4 s1 = floor(b1)*2.0 + 1.0;
    vec4 sh = -step(h, vec4(0.0));
    vec4 a0 = b0.xzyw + s0.xzyw*sh.xxyy;
    vec4 a1 = b1.xzyw + s1.xzyw*sh.zzww;
    vec3 p0 = vec3(a0.xy,h.x);
    vec3 p1 = vec3(a0.zw,h.y);
    vec3 p2 = vec3(a1.xy,h.z);
    vec3 p3 = vec3(a1.zw,h.w);
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m*m, vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
  }

  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vBary;

  attribute vec3 aBary;

  void main() {
    vUv = uv;
    vBary = aBary;

    vec3 pos = position;
    float e  = snoise(vec3(pos.x * 0.028, pos.z * 0.028, uTime * 0.015)) * 1.4;
          e += snoise(vec3(pos.x * 0.059, pos.z * 0.059, uTime * 0.015 + 4.0)) * 0.42;
          e += sin(uTime * 0.25 + pos.x * 0.03 + pos.z * 0.02) * 0.3;
    pos.y = e * 0.3;
    vElevation = e;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const fragmentShader = `
  uniform float uOpacity;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vBary;

  void main() {
    // Contour grid lines
    float bMin = min(vBary.x, min(vBary.y, vBary.z));
    float line = 1.0 - smoothstep(0.0, 0.015, bMin);

    // Base terrain color — dark green
    vec3 baseCol = vec3(0.01, 0.025, 0.015);

    // Contour line color — subtle green glow
    vec3 gridCol = vec3(0.015, 0.06, 0.025);

    // Elevation-based color variation
    float elNorm = (vElevation + 1.5) / 3.0;
    vec3 deepCol = vec3(0.008, 0.02, 0.012);
    vec3 highCol = vec3(0.02, 0.05, 0.025);
    baseCol = mix(deepCol, highCol, elNorm);

    vec3 col = mix(baseCol, gridCol, line * 0.35);

    // Edge fade
    float dist = length(vUv - 0.5) * 2.0;
    float edgeFade = 1.0 - smoothstep(0.6, 1.0, dist);

    gl_FragColor = vec4(col, edgeFade * uOpacity);
  }
`;

export default function TerrainPlane({ opacityRef }: { opacityRef: React.MutableRefObject<number> }) {
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const geometry = useMemo(() => {
    const size = 80;
    const segments = 120;
    const geo = new THREE.PlaneGeometry(size, size, segments, segments);
    geo.rotateX(-Math.PI / 2);

    // Add barycentric coordinates for wireframe rendering
    const pos = geo.attributes.position;
    const count = pos.count;
    const bary = new Float32Array(count * 3);

    // For each triangle, assign barycentric coords
    const index = geo.index;
    if (index) {
      for (let i = 0; i < index.count; i += 3) {
        const a = index.getX(i);
        const b = index.getX(i + 1);
        const c = index.getX(i + 2);
        // Cycle through barycentric assignments
        const phase = (i / 3) % 3;
        if (phase === 0) {
          bary[a * 3] = 1; bary[a * 3 + 1] = 0; bary[a * 3 + 2] = 0;
          bary[b * 3] = 0; bary[b * 3 + 1] = 1; bary[b * 3 + 2] = 0;
          bary[c * 3] = 0; bary[c * 3 + 1] = 0; bary[c * 3 + 2] = 1;
        } else if (phase === 1) {
          bary[a * 3] = 0; bary[a * 3 + 1] = 1; bary[a * 3 + 2] = 0;
          bary[b * 3] = 0; bary[b * 3 + 1] = 0; bary[b * 3 + 2] = 1;
          bary[c * 3] = 1; bary[c * 3 + 1] = 0; bary[c * 3 + 2] = 0;
        } else {
          bary[a * 3] = 0; bary[a * 3 + 1] = 0; bary[a * 3 + 2] = 1;
          bary[b * 3] = 1; bary[b * 3 + 1] = 0; bary[b * 3 + 2] = 0;
          bary[c * 3] = 0; bary[c * 3 + 1] = 1; bary[c * 3 + 2] = 0;
        }
      }
    }

    geo.setAttribute("aBary", new THREE.BufferAttribute(bary, 3));
    return geo;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uOpacity: { value: 0 },
    }),
    []
  );

  useFrame((_, delta) => {
    if (!matRef.current) return;
    matRef.current.uniforms.uTime.value += delta;
    matRef.current.uniforms.uOpacity.value = opacityRef.current;
  });

  return (
    <mesh geometry={geometry} position={[0, -4, 0]}>
      <shaderMaterial
        ref={matRef}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
