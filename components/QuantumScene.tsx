
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, MeshDistortMaterial, Sphere, Torus, Cylinder, Stars, Environment, Box } from '@react-three/drei';
import * as THREE from 'three';

// Add missing type definitions for R3F intrinsic elements
declare module 'react' {
  namespace JSX {
    interface IntrinsicElements {
      meshStandardMaterial: any;
      ambientLight: any;
      pointLight: any;
      spotLight: any;
      group: any;
      tubeGeometry: any;
    }
  }
}

// Ensure global JSX is also covered for some TS configurations
declare global {
  namespace JSX {
    interface IntrinsicElements {
      meshStandardMaterial: any;
      ambientLight: any;
      pointLight: any;
      spotLight: any;
      group: any;
      tubeGeometry: any;
    }
  }
}

const QuantumParticle = ({ position, color, scale = 1 }: { position: [number, number, number]; color: string; scale?: number }) => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
      const t = state.clock.getElapsedTime();
      ref.current.position.y = position[1] + Math.sin(t * 2 + position[0]) * 0.2;
      ref.current.rotation.x = t * 0.5;
      ref.current.rotation.z = t * 0.3;
    }
  });

  return (
    <Sphere ref={ref} args={[1, 32, 32]} position={position} scale={scale}>
      <MeshDistortMaterial
        color={color}
        envMapIntensity={1}
        clearcoat={1}
        clearcoatRoughness={0}
        metalness={0.5}
        distort={0.4}
        speed={2}
      />
    </Sphere>
  );
};

const MacroscopicWave = () => {
  const ref = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (ref.current) {
       const t = state.clock.getElapsedTime();
       ref.current.rotation.x = Math.sin(t * 0.2) * 0.2;
       ref.current.rotation.y = t * 0.1;
    }
  });

  return (
    <Torus ref={ref} args={[3, 0.1, 16, 100]} rotation={[Math.PI / 2, 0, 0]}>
      <meshStandardMaterial color="#C5A059" emissive="#C5A059" emissiveIntensity={0.5} transparent opacity={0.6} wireframe />
    </Torus>
  );
}

const SpiralCable = ({ radius, height, turns, startY, color = "#B87333", thickness = 0.015 }: any) => {
  const curve = useMemo(() => {
    const points = [];
    const count = 50;
    for (let i = 0; i <= count; i++) {
      const t = i / count;
      const angle = t * Math.PI * 2 * turns;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      const y = startY - (t * height);
      points.push(new THREE.Vector3(x, y, z));
    }
    return new THREE.CatmullRomCurve3(points);
  }, [radius, height, turns, startY]);

  return (
    <mesh>
      <tubeGeometry args={[curve, 64, thickness, 8, false]} />
      <meshStandardMaterial color={color} metalness={0.6} roughness={0.3} />
    </mesh>
  );
};

const DetailedChandelier = () => {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (groupRef.current) {
      // Slow rotation to showcase 3D structure
      groupRef.current.rotation.y = state.clock.getElapsedTime() * 0.15;
    }
  });

  // Structural definition of a dilution refrigerator
  const stages = [
    { y: 1.5, r: 1.4, h: 0.1 }, // 50K Plate
    { y: 0.9, r: 1.2, h: 0.1 }, // 4K Plate
    { y: 0.3, r: 1.0, h: 0.1 }, // Still Plate
    { y: -0.3, r: 0.8, h: 0.1 }, // Cold Plate
    { y: -0.8, r: 0.6, h: 0.15 }, // Mixing Chamber
  ];

  return (
    <group ref={groupRef}>
      {/* Central Support Column */}
      <Cylinder args={[0.2, 0.2, 2.5, 32]} position={[0, 0.35, 0]}>
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.2} />
      </Cylinder>

      {/* Plates */}
      {stages.map((stage, i) => (
        <group key={i}>
            <Cylinder args={[stage.r, stage.r, stage.h, 64]} position={[0, stage.y, 0]}>
                <meshStandardMaterial color="#C5A059" metalness={1} roughness={0.15} envMapIntensity={1.5} />
            </Cylinder>
            {/* Rim detail */}
            <Torus args={[stage.r, 0.02, 16, 64]} position={[0, stage.y - stage.h/2, 0]} rotation={[Math.PI/2, 0, 0]}>
                 <meshStandardMaterial color="#B87333" />
            </Torus>
        </group>
      ))}

      {/* Vertical Support Rods */}
      {[0, 1, 2, 3].map((idx) => {
         const angle = (idx / 4) * Math.PI * 2;
         return (
             <group key={idx} rotation={[0, angle, 0]}>
                 <Cylinder args={[0.04, 0.04, 2.3, 16]} position={[0.4, 0.35, 0]}>
                     <meshStandardMaterial color="#D1D5DB" metalness={0.9} roughness={0.2} />
                 </Cylinder>
             </group>
         )
      })}

      {/* Intricate Spiral Wiring */}
      {/* Outer Coils */}
      <SpiralCable radius={0.9} height={0.6} turns={2} startY={0.9} color="#B87333" thickness={0.02} />
      <SpiralCable radius={0.9} height={0.6} turns={2} startY={0.9} color="#B87333" thickness={0.02} />
      <group rotation={[0, Math.PI, 0]}>
          <SpiralCable radius={0.9} height={0.6} turns={2} startY={0.9} color="#cd7f32" thickness={0.02} />
      </group>

      {/* Inner Coils Lower Down */}
      <SpiralCable radius={0.5} height={0.5} turns={3} startY={-0.3} color="#D4AF37" thickness={0.015} />
      <group rotation={[0, Math.PI/2, 0]}>
           <SpiralCable radius={0.55} height={0.5} turns={2.5} startY={-0.3} color="#B87333" thickness={0.015} />
      </group>

      {/* Processor Chip at Bottom */}
      <group position={[0, -1.0, 0]}>
         {/* Chip Board */}
         <Box args={[0.3, 0.05, 0.3]}>
             <meshStandardMaterial color="#111" metalness={0.9} roughness={0.1} />
         </Box>
         {/* Gold Traces */}
         <Box args={[0.25, 0.06, 0.02]} position={[0, 0, 0]}>
             <meshStandardMaterial color="#C5A059" metalness={1} />
         </Box>
         <Box args={[0.02, 0.06, 0.25]} position={[0, 0, 0]}>
             <meshStandardMaterial color="#C5A059" metalness={1} />
         </Box>
         {/* Glowing Qubit Cores */}
         <Box args={[0.04, 0.07, 0.04]} position={[0.08, 0, 0.08]}>
             <meshStandardMaterial color="#4F46E5" emissive="#4F46E5" emissiveIntensity={2} toneMapped={false} />
         </Box>
         <Box args={[0.04, 0.07, 0.04]} position={[-0.08, 0, -0.08]}>
             <meshStandardMaterial color="#4F46E5" emissive="#4F46E5" emissiveIntensity={2} toneMapped={false} />
         </Box>
      </group>
    </group>
  );
};

export const HeroScene: React.FC = () => {
  return (
    <div className="absolute inset-0 z-0 opacity-60 pointer-events-none">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.5}>
          <QuantumParticle position={[0, 0, 0]} color="#4F46E5" scale={1.2} />
          <MacroscopicWave />
        </Float>
        
        <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
           <QuantumParticle position={[-3, 1, -2]} color="#9333EA" scale={0.5} />
           <QuantumParticle position={[3, -1, -3]} color="#C5A059" scale={0.6} />
        </Float>

        <Environment preset="city" />
        <Stars radius={100} depth={50} count={1000} factor={4} saturation={0} fade speed={1} />
      </Canvas>
    </div>
  );
};

export const QuantumComputerScene: React.FC = () => {
  return (
    <div className="w-full h-full absolute inset-0">
      <Canvas camera={{ position: [0, 1, 4.5], fov: 45 }}>
        <ambientLight intensity={0.5} />
        <spotLight position={[10, 10, 5]} angle={0.5} penumbra={1} intensity={2} color="#ffffff" castShadow />
        <pointLight position={[-5, 0, -5]} intensity={1} color="#C5A059" />
        <Environment preset="lobby" />
        
        <Float rotationIntensity={0.2} floatIntensity={0.2} speed={1} floatingRange={[-0.1, 0.1]}>
           <group position={[0, 0.5, 0]} scale={0.8}>
              <DetailedChandelier />
           </group>
        </Float>
      </Canvas>
    </div>
  );
}
