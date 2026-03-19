"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function NetworkBackground() {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;

        // Scene Setup
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x020617); // Deep slate/black
        scene.fog = new THREE.FogExp2(0x020617, 0.001);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 100;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        // Network Logic
        const particleCount = 150; // Adjust for density
        const particles = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities: { x: number, y: number, z: number }[] = [];

        // Initialize particles
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() * 200) - 100;
            positions[i * 3 + 1] = (Math.random() * 100) - 50;
            positions[i * 3 + 2] = (Math.random() * 100) - 50;

            velocities.push({
                x: (Math.random() - 0.5) * 0.1,
                y: (Math.random() - 0.5) * 0.1,
                z: (Math.random() - 0.5) * 0.1
            });
        }

        particles.setAttribute('position', new THREE.BufferAttribute(positions, 3));

        // Materials
        const particleMaterial = new THREE.PointsMaterial({
            color: 0xa855f7, // Purple-500
            size: 0.7,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending
        });

        const particleSystem = new THREE.Points(particles, particleMaterial);
        scene.add(particleSystem);

        const lineMaterial = new THREE.LineBasicMaterial({
            color: 0xd946ef, // Fuchsia-500
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending
        });

        // Animation Loop
        const animate = () => {
            requestAnimationFrame(animate);

            // Update Positions
            const positions = particleSystem.geometry.attributes.position.array as Float32Array;

            for (let i = 0; i < particleCount; i++) {
                // Determine new position
                positions[i * 3] += velocities[i].x;
                positions[i * 3 + 1] += velocities[i].y;
                positions[i * 3 + 2] += velocities[i].z;

                // Bounce off boundaries
                if (positions[i * 3] < -100 || positions[i * 3] > 100) velocities[i].x *= -1;
                if (positions[i * 3 + 1] < -50 || positions[i * 3 + 1] > 50) velocities[i].y *= -1;
                if (positions[i * 3 + 2] < -50 || positions[i * 3 + 2] > 50) velocities[i].z *= -1;
            }

            particleSystem.geometry.attributes.position.needsUpdate = true;

            // Draw Lines
            // Remove old lines
            const children = scene.children;
            for (let i = children.length - 1; i >= 0; i--) {
                if (children[i].type === "LineSegments") {
                    scene.remove(children[i]);
                    // Dispose geometry/material to prevent memory leaks
                    (children[i] as any).geometry.dispose();
                }
            }

            // Create new line geometry
            const linePositions: number[] = [];
            const connectDistance = 25;

            // Brute force distance check (optimize with octree if needed, but 150 particles is fine)
            for (let i = 0; i < particleCount; i++) {
                for (let j = i + 1; j < particleCount; j++) {
                    const dx = positions[i * 3] - positions[j * 3];
                    const dy = positions[i * 3 + 1] - positions[j * 3 + 1];
                    const dz = positions[i * 3 + 2] - positions[j * 3 + 2];
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

                    if (dist < connectDistance) {
                        linePositions.push(
                            positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2],
                            positions[j * 3], positions[j * 3 + 1], positions[j * 3 + 2]
                        );
                    }
                }
            }

            if (linePositions.length > 0) {
                const lineGeometry = new THREE.BufferGeometry();
                lineGeometry.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
                const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
                scene.add(lines);
            }

            // Slow rotation
            scene.rotation.y += 0.0005;

            renderer.render(scene, camera);
        };

        animate();

        // Handle Resize
        const handleResize = () => {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        };

        window.addEventListener("resize", handleResize);

        return () => {
            window.removeEventListener("resize", handleResize);
            if (mountRef.current) {
                mountRef.current.removeChild(renderer.domElement);
            }
            // Cleanup
            particles.dispose();
            particleMaterial.dispose();
            lineMaterial.dispose();
            renderer.dispose();
        };
    }, []);

    return (
        <div
            ref={mountRef}
            className="fixed inset-0 z-[-1] pointer-events-none opacity-60 mix-blend-screen"
        />
    );
}
