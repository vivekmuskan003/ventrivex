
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

function SparkField({ reducedMotion }) {
    const fieldRef = useRef();
    const materialRefs = useRef([]);
    const layerOpacities = [0.92, 0.78, 0.62];

    const layers = useMemo(() => {
        const ringCount = 28;
        const layerData = [
            { size: 0.07, positions: [], colors: [] },
            { size: 0.045, positions: [], colors: [] },
            { size: 0.025, positions: [], colors: [] }
        ];
        const colorA = new THREE.Color("#c4b5fd");
        const colorB = new THREE.Color("#38bdf8");

        for (let ring = 0; ring < ringCount; ring++) {
            const progress = ring / (ringCount - 1);
            const radius = 1.92 + progress * 3.35;
            const pointCount = Math.round(48 + progress * 126);
            const layerIndex = progress < 0.2 ? 0 : progress < 0.55 ? 1 : 2;
            const layer = layerData[layerIndex];
            const color = colorA.clone().lerp(colorB, progress * 0.7);

            for (let point = 0; point < pointCount; point++) {
                const angle =
                    (point / pointCount) * Math.PI * 2 +
                    (ring % 2) * (Math.PI / pointCount);
                const jitter =
                    Math.sin(point * 12.9898 + ring * 78.233) * 0.018;
                const pointRadius = radius + jitter;

                layer.positions.push(
                    Math.cos(angle) * pointRadius,
                    Math.sin(angle) * pointRadius,
                    0
                );
                layer.colors.push(color.r, color.g, color.b);
            }
        }

        return layerData.map((layer) => ({
            ...layer,
            positions: new Float32Array(layer.positions),
            colors: new Float32Array(layer.colors)
        }));
    }, []);

    useFrame((state, delta) => {
        if (!fieldRef.current || reducedMotion) return;

        const pulse = (Math.sin(state.clock.elapsedTime * 1.3) + 1) / 2;
        fieldRef.current.rotation.z += delta * 0.025;
        fieldRef.current.scale.setScalar(1 + pulse * 0.035);

        materialRefs.current.forEach((material, index) => {
            if (!material) return;

            const wave =
                (Math.sin(state.clock.elapsedTime * 2 - index * 1.4) + 1) /
                2;
            material.opacity = layerOpacities[index] * (0.5 + wave * 0.5);
        });
    });

    return (
        <group ref={fieldRef}>
            {layers.map((layer, index) => (
                <points key={index}>
                    <bufferGeometry>
                        <bufferAttribute
                            attach="attributes-position"
                            args={[layer.positions, 3]}
                        />
                        <bufferAttribute
                            attach="attributes-color"
                            args={[layer.colors, 3]}
                        />
                    </bufferGeometry>
                    <pointsMaterial
                        ref={(material) => {
                            materialRefs.current[index] = material;
                        }}
                        size={layer.size}
                        vertexColors
                        transparent
                        opacity={layerOpacities[index]}
                        depthWrite={false}
                        sizeAttenuation
                    />
                </points>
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
                    <SparkField reducedMotion={reducedMotion} />
                </Float>
            </Canvas>
        </div>
    );
}
