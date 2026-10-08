"use client";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { cameraPositionAt, shotAt } from "@phantom/domain";
import type { Data } from "../data";
import { base } from "../data";
import { live, state, useStore } from "../store";

const SUBJECT = new THREE.Vector3(0, 1.6, 2.4);
// Palette: Cinema Black #050505, Film Silver #B9B8B3, Kodak Amber #DA923D, Darkroom Red #A31F28, Slate Blue #233544, Paper White #F0EDE6.
const LIGHT_COLOR: Record<string, string> = { key: "#DA923D", practical: "#F0EDE6", backlit: "#A31F28", flat: "#B9B8B3" };

function Stage() {
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}><planeGeometry args={[14, 14]} /><meshStandardMaterial color="#13202b" roughness={0.9} /></mesh>
      <mesh position={[0, 2.5, -1]}><boxGeometry args={[10, 5, 0.2]} /><meshStandardMaterial color="#233544" roughness={0.85} /></mesh>
      <mesh position={[-5, 2.5, 2]} rotation={[0, Math.PI / 2, 0]}><boxGeometry args={[6, 5, 0.2]} /><meshStandardMaterial color="#1a2833" roughness={0.85} /></mesh>
      <mesh position={[0, 1.6, 2.4]}><boxGeometry args={[0.7, 1.6, 0.4]} /><meshStandardMaterial color="#B9B8B3" roughness={0.6} /></mesh>
    </group>
  );
}

function DollyRig() {
  const gltf = useLoader(GLTFLoader, `${base}/models/dolly-rig.glb`);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  return <primitive object={scene} position={[0, 0.05, 5.5]} scale={1.4} />;
}

function Slate() {
  const gltf = useLoader(GLTFLoader, `${base}/models/slate.glb`);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  const ref = useRef<THREE.Group>(null);
  useFrame(() => { if (ref.current) ref.current.visible = !state.introDone ? state.introStep <= 4 : state.shotIdx === 0; });
  return <group ref={ref} position={[1.5, 1.2, 3.5]} rotation={[0, -0.4, 0]} scale={2}><primitive object={scene} /></group>;
}

function PracticalLight({ data }: { data: Data }) {
  const ref = useRef<THREE.PointLight>(null), meshRef = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const { shot } = shotAt(data.shots, state.t);
    const color = LIGHT_COLOR[shot.lighting];
    if (ref.current) { ref.current.color.set(color); ref.current.intensity = 60; }
    if (meshRef.current) (meshRef.current.material as THREE.MeshStandardMaterial).color.set(color);
  });
  return (
    <group position={[-2.2, 2, 3]}>
      <mesh ref={meshRef}><sphereGeometry args={[0.15, 12, 8]} /><meshStandardMaterial emissive="#DA923D" emissiveIntensity={1.2} /></mesh>
      <pointLight ref={ref} distance={14} decay={1.6} />
    </group>
  );
}

function Rig({ data }: { data: Data }) {
  const { camera } = useThree(), want = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = state, { shot, progress } = shotAt(data.shots, s.t);
    const [x, y, z] = cameraPositionAt(shot, progress);
    want.set(x, y, z);
    if (!s.introDone) want.set(0 + live.pullback * 0.3, 1.8 + live.pullback * 2.4, 9 - live.pullback * 1);
    const k = s.reduced ? 1 : 1 - Math.exp(-dt * 3);
    camera.position.lerp(want, k);
    (camera as THREE.PerspectiveCamera).lookAt(SUBJECT);
    const fovFromLens = (lensMm: number) => THREE.MathUtils.radToDeg(2 * Math.atan(24 / (2 * lensMm)));
    (camera as THREE.PerspectiveCamera).fov = THREE.MathUtils.lerp((camera as THREE.PerspectiveCamera).fov, fovFromLens(shot.lensMm), k);
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });
  return null;
}

function Lifecycle() {
  const { setFrameloop, gl } = useThree();
  useEffect(() => {
    const vis = () => setFrameloop(document.hidden ? "never" : "always");
    const lost = (e: Event) => e.preventDefault();
    document.addEventListener("visibilitychange", vis); gl.domElement.addEventListener("webglcontextlost", lost);
    return () => { document.removeEventListener("visibilitychange", vis); gl.domElement.removeEventListener("webglcontextlost", lost); };
  }, [setFrameloop, gl]);
  return null;
}

declare global { interface Window { __phantomData?: Data; __phantomStats?: () => unknown } }
function Stats() {
  const gl = useThree((s) => s.gl);
  useEffect(() => { window.__phantomStats = () => ({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }); }, [gl]);
  return null;
}

export default function Scene({ data }: { data: Data }) {
  useStore();
  window.__phantomData = data;
  return (
    <Canvas className="stage" data-testid="stage" dpr={[1, 1.5]} camera={{ fov: 40, near: 0.1, far: 100, position: [0, 1.8, 9] }} gl={{ antialias: false, powerPreference: "high-performance" }} onCreated={({ gl }) => gl.setClearColor("#050505")}>
      <ambientLight intensity={0.3} color="#233544" /><directionalLight position={[4, 8, 6]} intensity={1.2} color="#F0EDE6" />
      <Rig data={data} /><Stage /><DollyRig /><Slate /><PracticalLight data={data} /><Lifecycle /><Stats />
    </Canvas>
  );
}
