"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Float, MeshDistortMaterial, Sparkles } from "@react-three/drei";
import { useRef } from "react";
import type { Group, Mesh } from "three";

// Pointer position in normalised device coordinates, shared by the scene.
const pointer = { x: 0, y: 0 };

function Orb() {
  const group = useRef<Group>(null);
  const core = useRef<Mesh>(null);

  useFrame((state, delta) => {
    if (!group.current) return;
    // Ease the orb toward the pointer for an interactive feel.
    group.current.rotation.y += delta * 0.25;
    group.current.rotation.x += (pointer.y * 0.4 - group.current.rotation.x) * 0.05;
    group.current.rotation.z += (pointer.x * 0.4 - group.current.rotation.z) * 0.05;
    if (core.current) {
      core.current.scale.setScalar(1 + Math.sin(state.clock.elapsedTime * 1.4) * 0.02);
    }
  });

  return (
    <Float speed={1.6} rotationIntensity={0.4} floatIntensity={1.2}>
      <group ref={group}>
        <mesh ref={core}>
          <icosahedronGeometry args={[1.35, 16]} />
          <MeshDistortMaterial
            color="#7c3aed"
            emissive="#4c1d95"
            emissiveIntensity={0.35}
            roughness={0.15}
            metalness={0.6}
            distort={0.38}
            speed={2}
          />
        </mesh>
        <mesh scale={1.7}>
          <torusGeometry args={[1.6, 0.012, 16, 160]} />
          <meshBasicMaterial color="#3b82f6" transparent opacity={0.7} />
        </mesh>
        <mesh rotation={[Math.PI / 2.4, 0, 0]} scale={2.1}>
          <torusGeometry args={[1.6, 0.008, 16, 160]} />
          <meshBasicMaterial color="#a855f7" transparent opacity={0.55} />
        </mesh>
      </group>
    </Float>
  );
}

export default function HeroScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 5.2], fov: 45 }}
      dpr={[1, 1.75]}
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        pointer.y = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      }}
      aria-label="Interactive 3D sculpture of a glowing violet form"
      role="img"
    >
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 4, 5]} intensity={1.6} color="#e9d5ff" />
      <pointLight position={[-4, -2, 2]} intensity={2.2} color="#3b82f6" />
      <Orb />
      <Sparkles count={60} scale={6} size={2} speed={0.4} color="#c4b5fd" />
    </Canvas>
  );
}
