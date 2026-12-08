
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import { useReducedMotion } from "motion/react";
import * as THREE from "three";

function ParticleSphere({ reducedMotion }) {
    const groupRef = useRef();

    const particles = useMemo(() => {
        const count = 4500;
        const positions = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        const goldenAngle = Math.PI * (3 - Math.sqrt(5));

        const colorA = new THREE.Color("#a78bfa");
        const colorB = new THREE.Color("#38bdf8");

        for (let i = 0; i < count; i++) {
            const y = 1 - (i / (count - 1)) * 2;
            const radius = Math.sqrt(1 - y * y);
            const theta = goldenAngle * i;

            const x = Math.cos(theta) * radius;
            const z = Math.sin(theta) * radius;

            positions[i * 3] = x * 1.65;
            positions[i * 3 + 1] = y * 1.65;
            positions[i * 3 + 2] = z * 1.65;

            const color = colorA.clone().lerp(
                colorB,
                (y + 1) / 2
            );

            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }

        return { positions, colors };
    }, []);

    useFrame((state, delta) => {
        if (!groupRef.current || reducedMotion) return;

        groupRef.current.rotation.y += delta * 0.16;

        groupRef.current.rotation.x = THREE.MathUtils.lerp(
            groupRef.current.rotation.x,
            state.pointer.y * 0.3,
            0.025
        );

        groupRef.current.rotation.z = THREE.MathUtils.lerp(
            groupRef.current.rotation.z,
            state.pointer.x * 0.2,
            0.025
        );
    });

    return (
        <group ref={groupRef}>
            <points>
                <bufferGeometry>
                    <bufferAttribute
                        attach="attributes-position"
                        args={[particles.positions, 3]}
                    />

                    <bufferAttribute
                        attach="attributes-color"
                        args={[particles.colors, 3]}
                    />
                </bufferGeometry>

                <pointsMaterial
                    size={0.023}
                    vertexColors
                    transparent
                    opacity={0.9}
                    depthWrite={false}
                    blending={THREE.AdditiveBlending}
                    sizeAttenuation
                />
            </points>

            <mesh>
                <sphereGeometry args={[1.58, 48, 48]} />
                <meshBasicMaterial
                    color="#17102c"
                    transparent
                    opacity={0.35}
                />
            </mesh>
        </group>
    );
}

function OrbitalRings({ reducedMotion }) {
    const ringRef = useRef();

    useFrame((state, delta) => {
        if (!ringRef.current || reducedMotion) return;

        ringRef.current.rotation.y += delta * 0.1;
        ringRef.current.rotation.z += delta * 0.04;
    });

    return (
        <group ref={ringRef}>
            {[0, 1, 2].map((index) => (
                <mesh
                    key={index}
                    rotation={[
                        Math.PI / 3 + index * 0.55,
                        index * 0.8,
                        index * 0.5
                    ]}
                >
                    <torusGeometry
                        args={[
                            2.05 + index * 0.17,
                            0.008,
                            12,
                            160
                        ]}
                    />

                    <meshBasicMaterial
                        color={index === 1 ? "#38bdf8" : "#8b5cf6"}
                        transparent
                        opacity={0.5}
                    />
                </mesh>
            ))}
        </group>
    );
}

export default function IntelligenceOrb() {
    const reducedMotion = useReducedMotion();

    return (
        <div className="intelligence-orb" aria-hidden="true">
            <Canvas
                camera={{
                    position: [0, 0, 7],
                    fov: 45
                }}
                dpr={[1, 1.5]}
                frameloop={reducedMotion ? "demand" : "always"}
                gl={{
                    alpha: true,
                    antialias: true
                }}
                fallback={<div className="orb-fallback" />}
            >
                <Float
                    speed={reducedMotion ? 0 : 1.5}
                    rotationIntensity={0.15}
                    floatIntensity={0.4}
                >
                    <ParticleSphere reducedMotion={reducedMotion} />
                    <OrbitalRings reducedMotion={reducedMotion} />
                </Float>
            </Canvas>
        </div>
    );
}
