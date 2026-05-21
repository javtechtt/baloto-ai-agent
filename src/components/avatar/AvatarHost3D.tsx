"use client";

import { ContactShadows, useGLTF } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode, Ref } from "react";
import * as THREE from "three";
import type { GLTF } from "three-stdlib";
import { DEFAULT_AVATAR_MODEL_PATH, getAvatarModelPath } from "@/lib/config/avatar";
import { useExperienceStore } from "@/lib/store/useExperienceStore";
import type { HostessVisualState } from "@/types";

type AvatarRig = {
  head?: THREE.Bone;
  neck?: THREE.Bone;
  spine?: THREE.Bone;
  leftShoulder?: THREE.Bone;
  rightShoulder?: THREE.Bone;
  leftUpperArm?: THREE.Bone;
  rightUpperArm?: THREE.Bone;
  leftForeArm?: THREE.Bone;
  rightForeArm?: THREE.Bone;
  leftHand?: THREE.Bone;
  rightHand?: THREE.Bone;
  jaw?: THREE.Bone;
  skinnedMeshes: THREE.SkinnedMesh[];
};

type AvatarAssetStatus = "checking" | "ready" | "missing";

export function AvatarHost3D({ state }: { state: HostessVisualState }) {
  const requestedPath = useMemo(() => getAvatarModelPath(), []);
  const speechLevel = useExperienceStore((store) => store.voiceOutputLevel);
  const [asset, setAsset] = useState<{ status: AvatarAssetStatus; path: string }>({ status: "checking", path: requestedPath });

  useEffect(() => {
    let cancelled = false;

    async function resolveAsset() {
      const primaryPath = requestedPath || DEFAULT_AVATAR_MODEL_PATH;
      const fallbackPaths = primaryPath === DEFAULT_AVATAR_MODEL_PATH ? [primaryPath] : [primaryPath, DEFAULT_AVATAR_MODEL_PATH];

      for (const path of fallbackPaths) {
        const available = await avatarAssetAvailable(path);
        if (cancelled) return;
        if (available) {
          setAsset({ status: "ready", path });
          return;
        }
      }

      setAsset({ status: "missing", path: DEFAULT_AVATAR_MODEL_PATH });
    }

    void resolveAsset();
    return () => {
      cancelled = true;
    };
  }, [requestedPath]);

  return (
    <div className="relative h-[610px] w-full overflow-visible sm:h-[650px]" data-avatar-system="local-glb-r3f" data-avatar-model-path={asset.path}>
      {asset.status === "ready" ? (
        <AvatarCanvasBoundary key={asset.path} fallback={<AvatarFallbackCanvas state={state} speechLevel={speechLevel} status="model-error" />}>
          <Canvas
            camera={{ position: [0, 1.22, 2.72], fov: 27 }}
            dpr={[1, 1.75]}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            shadows="percentage"
          >
            <Suspense fallback={<StageOnly state={state} />}>
              <AvatarScene state={state} modelPath={asset.path} speechLevel={speechLevel} />
            </Suspense>
          </Canvas>
        </AvatarCanvasBoundary>
      ) : (
        <AvatarFallbackCanvas state={state} speechLevel={speechLevel} status={asset.status === "checking" ? "loading" : "missing-local-asset"} />
      )}
      <div className="pointer-events-none absolute inset-x-10 bottom-8 h-16 rounded-[50%] bg-[radial-gradient(ellipse_at_center,rgba(254,240,138,0.34),rgba(29,78,216,0.12)_42%,transparent_70%)] blur-xl" />
    </div>
  );
}

class AvatarCanvasBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("Avatar model render failed; showing branded fallback.", error);
  }

  render() {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

async function avatarAssetAvailable(path: string) {
  try {
    const response = await fetch(path, { method: "HEAD", cache: "no-store" });
    if (response.ok) return true;
    if (response.status !== 405) return false;
  } catch {
    return false;
  }

  try {
    const response = await fetch(path, { method: "GET", cache: "no-store", headers: { Range: "bytes=0-0" } });
    return response.ok;
  } catch {
    return false;
  }
}

function AvatarScene({ state, modelPath, speechLevel }: { state: HostessVisualState; modelPath: string; speechLevel: number }) {
  const gltf = useGLTF(modelPath) as GLTF;
  const root = useRef<THREE.Group>(null);
  const podium = useRef<THREE.Group>(null);
  const keyLight = useRef<THREE.SpotLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const rigRef = useRef<AvatarRig>({ skinnedMeshes: [] });
  const speechEnvelope = useRef(0);

  useEffect(() => {
    rigRef.current = collectRig(gltf.scene);
    gltf.scene.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
      if (object instanceof THREE.SkinnedMesh) {
        object.frustumCulled = false;
      }
    });
  }, [gltf.scene]);

  useFrame(({ clock, camera }) => {
    const rig = rigRef.current;
    const t = clock.elapsedTime;
    const speaking = state === "speaking" || state === "greeting";
    const presenting = speaking || state === "guiding";
    const listening = state === "listening" || state === "thinking";
    const celebrating = state === "celebrating";
    const cautioning = state === "cautioning";
    const breath = Math.sin(t * 1.7) * 0.012;
    const attention = listening ? Math.sin(t * 2.4) * 0.026 : Math.sin(t * 0.85) * 0.014;
    const rhythm = naturalSpeechRhythm(t);
    const targetSpeech = speaking ? Math.max(speechLevel, rhythm * 0.42) : 0;
    speechEnvelope.current = THREE.MathUtils.lerp(speechEnvelope.current, targetSpeech, targetSpeech > speechEnvelope.current ? 0.18 : 0.12);

    if (root.current) {
      root.current.position.y = -1.06 + breath + (celebrating ? Math.sin(t * 3) * 0.018 : 0);
      root.current.rotation.y = attention;
      root.current.rotation.z = cautioning ? -0.018 : celebrating ? Math.sin(t * 2.2) * 0.018 : 0;
    }

    if (podium.current) {
      podium.current.scale.setScalar(1 + (speaking ? Math.sin(t * 4.6) * 0.01 : Math.sin(t * 1.2) * 0.004));
    }

    if (rig.head) {
      rig.head.rotation.x = THREE.MathUtils.lerp(rig.head.rotation.x, listening ? -0.09 + Math.sin(t * 1.8) * 0.03 : speaking ? -0.035 + Math.sin(t * 1.35) * 0.026 : Math.sin(t * 0.9) * 0.025, 0.08);
      rig.head.rotation.y = THREE.MathUtils.lerp(rig.head.rotation.y, speaking ? Math.sin(t * 2.2) * 0.058 : Math.sin(t * 0.75) * 0.035, 0.08);
      rig.head.rotation.z = THREE.MathUtils.lerp(rig.head.rotation.z, cautioning ? -0.07 : celebrating ? 0.08 : Math.sin(t * 0.65) * 0.018, 0.06);
    }

    if (rig.spine) {
      rig.spine.rotation.x = THREE.MathUtils.lerp(rig.spine.rotation.x, breath * 1.8, 0.05);
      rig.spine.rotation.z = THREE.MathUtils.lerp(rig.spine.rotation.z, celebrating ? Math.sin(t * 2.1) * 0.035 : 0, 0.04);
    }

    applyNaturalArmPose(rig, state, t);

    const blink = Math.sin(t * 2.35) > 0.982 ? 1 : 0;
    const mouth = speaking ? 0.03 + speechEnvelope.current * 0.54 : 0;
    const smile = celebrating ? 0.72 : presenting ? 0.32 : cautioning ? 0.04 : 0.18;
    rotateBone(rig.jaw, { x: mouth * 0.32, y: 0, z: 0 }, 0.22);
    applyMorphs(rig.skinnedMeshes, {
      mouthOpen: mouth,
      jawOpen: mouth * 0.8,
      visemeaa: mouth * 0.7,
      visemeoh: mouth * 0.28,
      visemeou: mouth * 0.22,
      mouthfunnel: mouth * 0.16,
      mouthSmileLeft: smile,
      mouthSmileRight: smile,
      eyeBlinkLeft: blink,
      eyeBlinkRight: blink,
      browInnerUp: listening ? 0.28 : cautioning ? 0.1 : 0.05,
    });

    if (keyLight.current) {
      keyLight.current.intensity = THREE.MathUtils.lerp(keyLight.current.intensity, celebrating ? 4.2 : speaking ? 3.4 : cautioning ? 2.8 : presenting ? 3.25 : 3.05, 0.06);
      keyLight.current.color.set(celebrating ? "#ffe38a" : cautioning ? "#f97316" : "#fff1b8");
    }
    if (rimLight.current) {
      rimLight.current.intensity = THREE.MathUtils.lerp(rimLight.current.intensity, listening ? 2.8 : 1.8, 0.06);
      rimLight.current.color.set(listening ? "#2563eb" : "#facc15");
    }

    camera.lookAt(0, 0.98, 0);
  });

  return (
    <>
      <ambientLight intensity={1.05} color="#fff7d6" />
      <spotLight ref={keyLight} position={[0.9, 3.2, 2.9]} angle={0.36} penumbra={0.85} intensity={3.05} color="#fff1b8" castShadow />
      <pointLight ref={rimLight} position={[-1.7, 1.25, 0.4]} intensity={1.8} color="#facc15" />
      <pointLight position={[1.6, 0.65, 1.1]} intensity={1.15} color="#2563eb" />
      <StageSet state={state} podiumRef={podium} />
      <group ref={root} scale={1.42} position={[0, -1.06, 0]} rotation={[0, 0, 0]}>
        <primitive object={gltf.scene} />
        <HostessWardrobeAccents />
      </group>
      <ContactShadows position={[0, -1.36, 0]} opacity={0.42} scale={4.5} blur={2.2} far={3.2} color="#220a0a" />
    </>
  );
}

function StageOnly({ state }: { state: HostessVisualState }) {
  return (
    <>
      <ambientLight intensity={1.1} color="#fff7d6" />
      <spotLight position={[0.8, 3, 2.4]} intensity={2.6} color="#fff1b8" />
      <StageSet state={state} />
    </>
  );
}

function AvatarFallbackCanvas({ state, speechLevel, status }: { state: HostessVisualState; speechLevel: number; status: "loading" | "missing-local-asset" | "model-error" }) {
  return (
    <div className="h-full w-full" data-avatar-status={status}>
      <Canvas
        camera={{ position: [0, 1.22, 2.85], fov: 29 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        shadows="percentage"
      >
        <ProceduralHostessScene state={state} speechLevel={speechLevel} />
      </Canvas>
    </div>
  );
}

function ProceduralHostessScene({ state, speechLevel }: { state: HostessVisualState; speechLevel: number }) {
  const root = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const torso = useRef<THREE.Group>(null);
  const mouth = useRef<THREE.Mesh>(null);
  const leftEye = useRef<THREE.Group>(null);
  const rightEye = useRef<THREE.Group>(null);
  const leftLid = useRef<THREE.Mesh>(null);
  const rightLid = useRef<THREE.Mesh>(null);
  const leftArm = useRef<THREE.Group>(null);
  const rightArm = useRef<THREE.Group>(null);
  const keyLight = useRef<THREE.SpotLight>(null);
  const rimLight = useRef<THREE.PointLight>(null);
  const speechEnvelope = useRef(0);

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime;
    const speaking = state === "speaking" || state === "greeting";
    const presenting = speaking || state === "guiding";
    const listening = state === "listening" || state === "thinking";
    const celebrating = state === "celebrating";
    const cautioning = state === "cautioning";
    const breath = Math.sin(t * 1.55) * 0.018;
    const blink = Math.sin(t * 2.25) > 0.982 ? 0.08 : 1;
    const targetSpeech = speaking ? Math.max(speechLevel, naturalSpeechRhythm(t) * 0.42) : 0;
    speechEnvelope.current = THREE.MathUtils.lerp(speechEnvelope.current, targetSpeech, targetSpeech > speechEnvelope.current ? 0.18 : 0.12);

    if (root.current) {
      root.current.position.y = -0.03 + breath;
      root.current.rotation.y = THREE.MathUtils.lerp(root.current.rotation.y, listening ? Math.sin(t * 2) * 0.035 : Math.sin(t * 0.8) * 0.018, 0.06);
    }
    if (head.current) {
      head.current.rotation.x = THREE.MathUtils.lerp(head.current.rotation.x, listening ? -0.08 + Math.sin(t * 1.7) * 0.025 : speaking ? -0.04 + Math.sin(t * 1.2) * 0.02 : Math.sin(t * 0.85) * 0.018, 0.08);
      head.current.rotation.y = THREE.MathUtils.lerp(head.current.rotation.y, speaking ? Math.sin(t * 2.1) * 0.055 : Math.sin(t * 0.7) * 0.026, 0.08);
      head.current.rotation.z = THREE.MathUtils.lerp(head.current.rotation.z, cautioning ? -0.055 : celebrating ? 0.05 : 0, 0.05);
    }
    if (torso.current) {
      torso.current.scale.y = 1 + breath * 0.8;
      torso.current.rotation.z = celebrating ? Math.sin(t * 2.4) * 0.02 : 0;
    }
    if (mouth.current) {
      const mouthHeight = speaking ? 0.018 + speechEnvelope.current * 0.07 : 0.018;
      mouth.current.scale.set(1 + (celebrating ? 0.2 : 0), mouthHeight, 1);
    }
    if (leftEye.current && rightEye.current) {
      leftEye.current.rotation.y = Math.sin(t * 1.8) * 0.04;
      rightEye.current.rotation.y = Math.sin(t * 1.8) * 0.04;
    }
    if (leftLid.current && rightLid.current) {
      leftLid.current.scale.y = blink;
      rightLid.current.scale.y = blink;
    }
    if (leftArm.current && rightArm.current) {
      const raise = celebrating ? 0.35 + Math.sin(t * 3.8) * 0.05 : cautioning ? -0.12 : presenting ? 0.12 + Math.sin(t * 1.8) * 0.03 : 0.03;
      leftArm.current.rotation.z = THREE.MathUtils.lerp(leftArm.current.rotation.z, raise, 0.05);
      rightArm.current.rotation.z = THREE.MathUtils.lerp(rightArm.current.rotation.z, -raise, 0.05);
    }
    if (keyLight.current) {
      keyLight.current.intensity = THREE.MathUtils.lerp(keyLight.current.intensity, celebrating ? 4 : speaking ? 3.35 : presenting ? 3.18 : 3, 0.06);
      keyLight.current.color.set(cautioning ? "#fb923c" : "#fff2b8");
    }
    if (rimLight.current) {
      rimLight.current.intensity = THREE.MathUtils.lerp(rimLight.current.intensity, listening ? 2.8 : 1.9, 0.06);
    }
    camera.lookAt(0, 0.98, 0);
  });

  return (
    <>
      <ambientLight intensity={1.08} color="#fff7d6" />
      <spotLight ref={keyLight} position={[0.8, 3.3, 2.7]} angle={0.38} penumbra={0.9} intensity={3} color="#fff2b8" castShadow />
      <pointLight ref={rimLight} position={[-1.5, 1.2, 0.5]} intensity={1.9} color="#2563eb" />
      <pointLight position={[1.4, 0.65, 1.1]} intensity={1.2} color="#facc15" />
      <StageSet state={state} />
      <group ref={root} position={[0, -0.04, 0]}>
        <group ref={torso} position={[0, -0.48, 0.1]}>
          <mesh castShadow receiveShadow scale={[0.72, 0.88, 0.34]} position={[0, -0.24, 0]}>
            <sphereGeometry args={[0.72, 48, 32]} />
            <meshStandardMaterial color="#111827" roughness={0.35} metalness={0.08} />
          </mesh>
          <mesh castShadow scale={[0.52, 0.7, 0.1]} position={[0, -0.18, 0.33]}>
            <sphereGeometry args={[0.58, 48, 32]} />
            <meshStandardMaterial color="#0f3b8f" roughness={0.28} metalness={0.12} emissive="#082d74" emissiveIntensity={0.08} />
          </mesh>
          <mesh castShadow scale={[0.1, 0.78, 0.03]} position={[-0.12, -0.2, 0.56]} rotation={[0, 0, -0.28]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#f4c430" roughness={0.2} metalness={0.62} emissive="#a16207" emissiveIntensity={0.08} />
          </mesh>
          <group ref={leftArm} position={[-0.62, -0.24, 0.08]} rotation={[0, 0, 0.04]}>
            <mesh castShadow scale={[0.18, 0.64, 0.18]} rotation={[0, 0, -0.22]}>
              <capsuleGeometry args={[0.23, 0.7, 8, 24]} />
              <meshStandardMaterial color="#111827" roughness={0.38} />
            </mesh>
          </group>
          <group ref={rightArm} position={[0.62, -0.24, 0.08]} rotation={[0, 0, -0.04]}>
            <mesh castShadow scale={[0.18, 0.64, 0.18]} rotation={[0, 0, 0.22]}>
              <capsuleGeometry args={[0.23, 0.7, 8, 24]} />
              <meshStandardMaterial color="#111827" roughness={0.38} />
            </mesh>
          </group>
        </group>

        <mesh position={[0, 0.02, 0.02]} scale={[0.24, 0.34, 0.2]} castShadow>
          <capsuleGeometry args={[0.22, 0.22, 16, 32]} />
          <meshStandardMaterial color="#d9986f" roughness={0.42} metalness={0.02} />
        </mesh>

        <group ref={head} position={[0, 0.72, 0.1]}>
          <mesh castShadow receiveShadow scale={[0.48, 0.62, 0.42]}>
            <sphereGeometry args={[0.62, 64, 48]} />
            <meshStandardMaterial color="#e5ad82" roughness={0.38} metalness={0.03} emissive="#7c2d12" emissiveIntensity={0.025} />
          </mesh>
          <mesh castShadow position={[0, 0.18, -0.08]} scale={[0.55, 0.28, 0.38]}>
            <sphereGeometry args={[0.6, 48, 32]} />
            <meshStandardMaterial color="#21130d" roughness={0.52} />
          </mesh>
          <mesh castShadow position={[-0.36, -0.05, -0.08]} rotation={[0, 0, 0.18]} scale={[0.14, 0.58, 0.18]}>
            <capsuleGeometry args={[0.25, 0.9, 12, 24]} />
            <meshStandardMaterial color="#21130d" roughness={0.56} />
          </mesh>
          <mesh castShadow position={[0.36, -0.05, -0.08]} rotation={[0, 0, -0.18]} scale={[0.14, 0.58, 0.18]}>
            <capsuleGeometry args={[0.25, 0.9, 12, 24]} />
            <meshStandardMaterial color="#21130d" roughness={0.56} />
          </mesh>
          <mesh position={[0, -0.02, 0.42]} scale={[0.06, 0.13, 0.05]}>
            <sphereGeometry args={[0.5, 24, 16]} />
            <meshStandardMaterial color="#cf855f" roughness={0.44} />
          </mesh>
          <EyeGroup refObject={leftEye} lidRef={leftLid} x={-0.18} />
          <EyeGroup refObject={rightEye} lidRef={rightLid} x={0.18} />
          <mesh position={[-0.18, 0.12, 0.41]} rotation={[0, 0, -0.1]} scale={[0.16, 0.018, 0.018]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#3a2116" roughness={0.4} />
          </mesh>
          <mesh position={[0.18, 0.12, 0.41]} rotation={[0, 0, 0.1]} scale={[0.16, 0.018, 0.018]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#3a2116" roughness={0.4} />
          </mesh>
          <mesh ref={mouth} position={[0, -0.24, 0.43]} scale={[0.18, 0.025, 0.018]}>
            <sphereGeometry args={[0.5, 32, 16]} />
            <meshStandardMaterial color="#7f1d1d" roughness={0.38} />
          </mesh>
          <mesh position={[0, -0.31, 0.42]} scale={[0.18, 0.02, 0.02]}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial color="#b56c50" roughness={0.4} />
          </mesh>
        </group>
      </group>
      <ContactShadows position={[0, -1.55, 0]} opacity={0.48} scale={5} blur={2.3} far={3.5} color="#04143d" />
    </>
  );
}

function EyeGroup({ refObject, lidRef, x }: { refObject: Ref<THREE.Group>; lidRef: Ref<THREE.Mesh>; x: number }) {
  return (
    <group ref={refObject} position={[x, -0.02, 0.43]}>
      <mesh scale={[0.11, 0.055, 0.018]}>
        <sphereGeometry args={[0.5, 32, 16]} />
        <meshStandardMaterial color="#fffaf0" roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.018]} scale={[0.04, 0.04, 0.012]}>
        <sphereGeometry args={[0.5, 24, 16]} />
        <meshStandardMaterial color="#1f2937" roughness={0.16} />
      </mesh>
      <mesh position={[0.013, 0.014, 0.028]} scale={[0.012, 0.012, 0.006]}>
        <sphereGeometry args={[0.5, 12, 8]} />
        <meshStandardMaterial color="#ffffff" roughness={0.1} />
      </mesh>
      <mesh ref={lidRef} position={[0, 0.008, 0.032]} scale={[0.12, 0.02, 0.012]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#d9986f" roughness={0.38} />
      </mesh>
    </group>
  );
}

function StageSet({ state, podiumRef }: { state: HostessVisualState; podiumRef?: Ref<THREE.Group> }) {
  const celebrating = state === "celebrating";
  const cautioning = state === "cautioning";
  const listening = state === "listening" || state === "thinking";

  return (
    <group ref={podiumRef}>
      <mesh position={[0, -1.62, -0.06]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[1.55, 96]} />
        <meshStandardMaterial color={cautioning ? "#7c2d12" : "#0f3b8f"} roughness={0.28} metalness={0.2} emissive={listening ? "#1d4ed8" : "#8a4c00"} emissiveIntensity={listening ? 0.18 : 0.08} />
      </mesh>
      <mesh position={[0, -1.66, 0.45]} scale={[2.35, 0.34, 0.34]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0f3b8f" roughness={0.22} metalness={0.36} emissive="#082d74" emissiveIntensity={0.12} />
      </mesh>
      <mesh position={[0, -1.43, 0.47]} scale={[1.55, 0.18, 0.16]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={celebrating ? "#facc15" : "#f4c430"} roughness={0.18} metalness={0.66} emissive="#f59e0b" emissiveIntensity={celebrating ? 0.22 : 0.1} />
      </mesh>
      <LotteryBall3D position={[-1.12, -1.18, 0.55]} labelColor="#facc15" />
      <LotteryBall3D position={[1.1, -1.2, 0.56]} labelColor="#2563eb" />
    </group>
  );
}

function HostessWardrobeAccents() {
  return (
    <group position={[0, 0.18, 0.18]}>
      <mesh position={[0, -0.58, 0.11]} rotation={[0, 0, -0.36]} scale={[0.08, 0.52, 0.012]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#f4c430" roughness={0.22} metalness={0.62} emissive="#a16207" emissiveIntensity={0.07} />
      </mesh>
      <mesh position={[0.15, -0.79, 0.13]} scale={[0.12, 0.05, 0.012]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#0f3b8f" roughness={0.34} metalness={0.18} emissive="#1d4ed8" emissiveIntensity={0.16} />
      </mesh>
    </group>
  );
}

function LotteryBall3D({ position, labelColor }: { position: [number, number, number]; labelColor: string }) {
  return (
    <mesh position={position} castShadow>
      <sphereGeometry args={[0.12, 32, 32]} />
      <meshStandardMaterial color="#fff8dc" roughness={0.18} metalness={0.05} emissive={labelColor} emissiveIntensity={0.06} />
    </mesh>
  );
}

function collectRig(scene: THREE.Object3D): AvatarRig {
  const rig: AvatarRig = { skinnedMeshes: [] };
  scene.traverse((object) => {
    if (object instanceof THREE.Bone) {
      const name = object.name.toLowerCase();
      if (!rig.head && name.includes("head")) rig.head = object;
      if (!rig.neck && name.includes("neck")) rig.neck = object;
      if (!rig.spine && (name.includes("spine2") || name.includes("chest") || name.includes("spine"))) rig.spine = object;
      if (!rig.leftShoulder && isBone(name, ["leftshoulder", "mixamorigleftshoulder"])) rig.leftShoulder = object;
      if (!rig.rightShoulder && isBone(name, ["rightshoulder", "mixamorigrightshoulder"])) rig.rightShoulder = object;
      if (!rig.leftUpperArm && isBone(name, ["leftarm", "leftupperarm", "mixamorigleftarm"])) rig.leftUpperArm = object;
      if (!rig.rightUpperArm && isBone(name, ["rightarm", "rightupperarm", "mixamorigrightarm"])) rig.rightUpperArm = object;
      if (!rig.leftForeArm && isBone(name, ["leftforearm", "leftlowerarm", "mixamorigleftforearm"])) rig.leftForeArm = object;
      if (!rig.rightForeArm && isBone(name, ["rightforearm", "rightlowerarm", "mixamorigrightforearm"])) rig.rightForeArm = object;
      if (!rig.leftHand && isBone(name, ["lefthand", "mixamoriglefthand"])) rig.leftHand = object;
      if (!rig.rightHand && isBone(name, ["righthand", "mixamorigrighthand"])) rig.rightHand = object;
      if (!rig.jaw && isBone(name, ["jaw", "lowerjaw", "mouth"])) rig.jaw = object;
    }
    if (object instanceof THREE.SkinnedMesh) {
      rig.skinnedMeshes.push(object);
    }
  });

  // Capture each arm-chain bone's shipped bind rotation ONCE (stored on the bone so it
  // survives HMR and the cached GLTF scene). We pose RELATIVE to this, so the model keeps
  // its authored natural arm hang instead of being flattened by absolute rotations.
  for (const bone of [
    rig.leftShoulder,
    rig.rightShoulder,
    rig.leftUpperArm,
    rig.rightUpperArm,
    rig.leftForeArm,
    rig.rightForeArm,
    rig.leftHand,
    rig.rightHand,
  ]) {
    if (bone && !bone.userData.bindQuat) bone.userData.bindQuat = bone.quaternion.clone();
  }

  return rig;
}

function isBone(name: string, candidates: string[]) {
  return candidates.some((candidate) => name.includes(candidate));
}

function applyNaturalArmPose(rig: AvatarRig, state: HostessVisualState, t: number) {
  const celebrating = state === "celebrating";
  const cautioning = state === "cautioning";
  const speaking = state === "speaking" || state === "guiding" || state === "greeting";
  const listening = state === "listening" || state === "thinking";
  const sway = speaking ? Math.sin(t * 2.4) * 0.05 : listening ? Math.sin(t * 1.9) * 0.03 : Math.sin(t * 1.1) * 0.018;

  // The model's bind pose is a T-pose (arms horizontal). Swing the upper arms DOWN by
  // rotating them about the WORLD forward axis (Z) — a clean elevation change with no splay,
  // independent of the bone's local-axis quirks. The avatar faces the camera (+Z), so her
  // LEFT arm drops with a negative angle and her RIGHT arm with a positive one (mirror).
  //
  // === TUNE === `drop` ≈ how far below horizontal the arms hang (Math.PI/2 ≈ straight down).
  // If the arms swing UP instead of down, flip the sign of `drop`.
  const drop = celebrating ? -0.8 + Math.sin(t * 3.2) * 0.08 : 1.35 + sway;
  rotateAboutWorldAxis(rig.leftUpperArm, _WORLD_Z, -drop, 0.06);
  rotateAboutWorldAxis(rig.rightUpperArm, _WORLD_Z, drop, 0.06);

  // Shoulders keep their authored bind; forearms add a gentle elbow bend (more for celebration).
  const elbow = celebrating ? 0.6 : cautioning ? 0.3 : 0.06;
  poseFromBind(rig.leftShoulder, { x: 0, y: 0, z: 0 }, 0.05);
  poseFromBind(rig.rightShoulder, { x: 0, y: 0, z: 0 }, 0.05);
  poseFromBind(rig.leftForeArm, { x: 0, y: 0, z: elbow }, 0.055);
  poseFromBind(rig.rightForeArm, { x: 0, y: 0, z: -elbow }, 0.055);
  poseFromBind(rig.leftHand, { x: 0, y: 0, z: 0 }, 0.05);
  poseFromBind(rig.rightHand, { x: 0, y: 0, z: 0 }, 0.05);
}

function rotateBone(bone: THREE.Bone | undefined, target: { x: number; y: number; z: number }, alpha: number) {
  if (!bone) return;
  bone.rotation.x = THREE.MathUtils.lerp(bone.rotation.x, target.x, alpha);
  bone.rotation.y = THREE.MathUtils.lerp(bone.rotation.y, target.y, alpha);
  bone.rotation.z = THREE.MathUtils.lerp(bone.rotation.z, target.z, alpha);
}

const _poseEuler = new THREE.Euler();
const _poseOffset = new THREE.Quaternion();
const _poseTarget = new THREE.Quaternion();

// Slerp a bone toward (bindRotation * localOffset). With a zero offset the bone settles back
// to its shipped bind pose; small offsets layer on gestures without destroying that pose.
function poseFromBind(bone: THREE.Bone | undefined, offset: { x: number; y: number; z: number }, alpha: number) {
  if (!bone) return;
  const bind = bone.userData.bindQuat as THREE.Quaternion | undefined;
  if (!bind) return;
  _poseOffset.setFromEuler(_poseEuler.set(offset.x, offset.y, offset.z));
  _poseTarget.copy(bind).multiply(_poseOffset);
  bone.quaternion.slerp(_poseTarget, alpha);
}

const _parentQuat = new THREE.Quaternion();
const _localAxis = new THREE.Vector3();
const _axisQuat = new THREE.Quaternion();
const _WORLD_Z = new THREE.Vector3(0, 0, 1);

// Rotate a bone about a WORLD axis, layered on its bind pose. Expressing the axis in the
// bone's parent frame makes this a clean world-space swing (e.g. lowering an arm in the
// frontal plane) regardless of how the bone's own local axes happen to be oriented.
function rotateAboutWorldAxis(bone: THREE.Bone | undefined, worldAxis: THREE.Vector3, angle: number, alpha: number) {
  if (!bone) return;
  const bind = bone.userData.bindQuat as THREE.Quaternion | undefined;
  if (!bind) return;
  if (bone.parent) bone.parent.getWorldQuaternion(_parentQuat);
  else _parentQuat.identity();
  _localAxis.copy(worldAxis).applyQuaternion(_parentQuat.invert()).normalize();
  _axisQuat.setFromAxisAngle(_localAxis, angle);
  _poseTarget.copy(_axisQuat).multiply(bind);
  bone.quaternion.slerp(_poseTarget, alpha);
}

function naturalSpeechRhythm(t: number) {
  const syllables = Math.abs(Math.sin(t * 5.4)) * 0.55 + Math.abs(Math.sin(t * 8.9 + 0.7)) * 0.34 + Math.abs(Math.sin(t * 3.1 + 1.2)) * 0.18;
  return THREE.MathUtils.clamp(syllables / 1.07, 0, 1);
}

function applyMorphs(meshes: THREE.SkinnedMesh[], values: Record<string, number>) {
  for (const mesh of meshes) {
    const dictionary = mesh.morphTargetDictionary;
    const influences = mesh.morphTargetInfluences;
    if (!dictionary || !influences) continue;

    for (const [target, value] of Object.entries(values)) {
      const normalizedTarget = normalizeMorphName(target);
      for (const [key, index] of Object.entries(dictionary)) {
        const normalizedKey = normalizeMorphName(key);
        if (normalizedKey.includes(normalizedTarget)) {
          influences[index] = THREE.MathUtils.lerp(influences[index] ?? 0, value, 0.26);
        }
      }
    }
  }
}

function normalizeMorphName(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}
