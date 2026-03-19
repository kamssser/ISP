"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function HolographicBackground() {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;

        // Scene Setup
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0x020617); // Deep slate/black
        scene.fog = new THREE.FogExp2(0x020617, 0.001);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.set(0, 5, 20); // Elevated position to look down at the grid
        camera.lookAt(0, 0, 0);

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        // --- Holographic Elements ---

        // 1. Central Data Sphere (Wireframe)
        const sphereGeometry = new THREE.IcosahedronGeometry(4, 2);
        const sphereMaterial = new THREE.MeshBasicMaterial({
            color: 0xa855f7, // Purple
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        const mainSphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
        scene.add(mainSphere);

        // 2. Inner Kernel (Solid glow)
        const kernelGeometry = new THREE.IcosahedronGeometry(2, 1);
        const kernelMaterial = new THREE.MeshBasicMaterial({
            color: 0xd946ef, // Fuchsia
            wireframe: true,
            transparent: true,
            opacity: 0.5
        });
        const kernelSphere = new THREE.Mesh(kernelGeometry, kernelMaterial);
        scene.add(kernelSphere);

        // 3. Orbital Rings
        const ringGroup = new THREE.Group();
        const createRing = (radius: number, color: number, tiltX: number, tiltZ: number) => {
            const geometry = new THREE.TorusGeometry(radius, 0.05, 16, 100);
            const material = new THREE.MeshBasicMaterial({ color: color, transparent: true, opacity: 0.6 });
            const ring = new THREE.Mesh(geometry, material);
            ring.rotation.x = tiltX;
            ring.rotation.z = tiltZ;
            return ring;
        };

        const ring1 = createRing(6, 0x22d3ee, Math.PI / 2.2, 0); // Cyan
        const ring2 = createRing(7, 0xc026d3, Math.PI / 1.8, Math.PI / 6); // Purple
        const ring3 = createRing(8, 0x3b82f6, Math.PI / 2.5, -Math.PI / 6); // Blue

        ringGroup.add(ring1, ring2, ring3);
        scene.add(ringGroup);

        // 4. Floor Grid (Cyberpunk style)
        const gridHelper = new THREE.GridHelper(100, 40, 0xffffff, 0x334155);
        gridHelper.position.y = -6;
        (gridHelper.material as THREE.Material).transparent = true;
        (gridHelper.material as THREE.Material).opacity = 0.2;
        scene.add(gridHelper);

        // 5. Floating Particles
        const particlesGeometry = new THREE.BufferGeometry();
        const particlesCount = 300;
        const posArray = new Float32Array(particlesCount * 3);

        for (let i = 0; i < particlesCount * 3; i++) {
            // Spread wide
            posArray[i] = (Math.random() - 0.5) * 60;
        }

        particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
        const particlesMaterial = new THREE.PointsMaterial({
            size: 0.1,
            color: 0xffffff,
            transparent: true,
            opacity: 0.5
        });
        const particleMesh = new THREE.Points(particlesGeometry, particlesMaterial);
        scene.add(particleMesh);

        // Animation Loop
        const animate = () => {
            requestAnimationFrame(animate);

            // Rotations
            mainSphere.rotation.y += 0.002;
            mainSphere.rotation.x += 0.001;

            kernelSphere.rotation.y -= 0.005;
            kernelSphere.rotation.x -= 0.002;

            ringGroup.rotation.y += 0.003;
            ring1.rotation.z += 0.002;
            ring2.rotation.z -= 0.002;

            // Subtle particle movement (optional, keep simple for perf)
            particleMesh.rotation.y += 0.0005;

            // Gentle camera sway based on mouse could go here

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

        // Cleanup function
        return () => {
            window.removeEventListener("resize", handleResize);
            if (mountRef.current) {
                mountRef.current.removeChild(renderer.domElement);
            }
            // Dispose Geometries
            sphereGeometry.dispose();
            sphereMaterial.dispose();
            kernelGeometry.dispose();
            kernelMaterial.dispose();

            // Dispose Rings
            ringGroup.children.forEach((child: any) => {
                if (child.geometry) child.geometry.dispose();
                if (child.material) child.material.dispose();
            });

            // Dispose Grid
            if (gridHelper.geometry) gridHelper.geometry.dispose();
            if (gridHelper.material) (gridHelper.material as THREE.Material).dispose();

            // Dispose Particles
            particlesGeometry.dispose();
            particlesMaterial.dispose();

            renderer.dispose();
        };
    }, []);

    return (
        <div
            ref={mountRef}
            className="fixed inset-0 z-[-1] pointer-events-none opacity-50 mix-blend-screen"
        />
    );
}
