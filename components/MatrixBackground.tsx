"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

export default function MatrixBackground() {
    const mountRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!mountRef.current) return;

        // Scene Setup
        const scene = new THREE.Scene();
        // Transparent background to blend with CSS gradients if needed, or pure black
        scene.background = new THREE.Color(0x020617); // Deep slate/black
        scene.fog = new THREE.FogExp2(0x020617, 0.002);

        const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
        camera.position.z = 100;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(window.devicePixelRatio);
        mountRef.current.appendChild(renderer.domElement);

        // Matrix Rain Logic
        const columns = 50; // Number of columns of rain
        const drops: any[] = [];

        // Character texture creation (using canvas)
        const createCharTexture = (char: string, color: string) => {
            const canvas = document.createElement('canvas');
            canvas.width = 64;
            canvas.height = 64;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.fillStyle = color;
                ctx.font = 'bold 48px monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(char, 32, 32);
            }
            const tex = new THREE.CanvasTexture(canvas);
            return tex;
        };

        // Geometry for drops
        const geometry = new THREE.PlaneGeometry(2, 2); // Size of each character

        // Material - we will use a basic material with map
        // To make it look "Matrix-y", we need changing characters. 
        // For a simpler Three.js implementation that is performant:
        // We can use a particle system or instanced mesh.
        // Let's try a simpler approach first: Falling trails of text.

        // Actually, for "Internet Matrix", a particle system representing nodes or data might be cool too,
        // but "Matrix" usually means the rain.

        // Let's implement a 3D version of the rain.
        // We can use PointsMaterial with a custom texture atlas, but that's complex.
        // Let's go with a classic "Starfield" but moving down, and using code characters.

        const chars = "0123456789ABCDEFPROCESSCONNECTIONDATANETWORKISP";
        const charTextures: THREE.Texture[] = [];
        // Pre-generate some textures
        ['#a855f7', '#d946ef', '#22d3ee'].forEach(color => { // Purple, Fuchsia, Cyan
            // Just use a few representatives
            charTextures.push(createCharTexture('1', color));
            charTextures.push(createCharTexture('0', color));
            charTextures.push(createCharTexture('X', color));
        });

        const particleCount = 400;
        const particles = new THREE.Group();

        for (let i = 0; i < particleCount; i++) {
            const material = new THREE.SpriteMaterial({
                map: charTextures[Math.floor(Math.random() * charTextures.length)],
                transparent: true,
                opacity: Math.random() * 0.5 + 0.5,
                color: 0xffffff // Tint is baked into texture or use white to keep texture color
            });

            const sprite = new THREE.Sprite(material);
            sprite.position.set(
                (Math.random() - 0.5) * 200,
                (Math.random() - 0.5) * 100,
                (Math.random() - 0.5) * 50 + 50 // Keep them somewhat in front
            );

            // Custom properties for animation
            (sprite as any).userData = {
                velocity: Math.random() * 0.5 + 0.2,
                resetY: 60,
                limitY: -60
            };

            // Random scale
            const scale = Math.random() * 2 + 1;
            sprite.scale.set(scale, scale, 1);

            particles.add(sprite);
        }

        scene.add(particles);

        // Animation Loop
        const animate = () => {
            requestAnimationFrame(animate);

            particles.children.forEach((child: any) => {
                child.position.y -= child.userData.velocity;

                if (child.position.y < child.userData.limitY) {
                    child.position.y = child.userData.resetY;
                    child.position.x = (Math.random() - 0.5) * 200; // Randomize X on reset
                }
            });

            // Gentle rotation of the whole system for 3D feel
            // particles.rotation.y += 0.0005;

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
            geometry.dispose();
            renderer.dispose();
        };
    }, []);

    return (
        <div
            ref={mountRef}
            className="fixed inset-0 z-[-1] pointer-events-none opacity-40 mix-blend-screen"
            style={{ filter: 'blur(0.5px)' }}
        />
    );
}
