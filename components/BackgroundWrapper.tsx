"use client";

import dynamic from "next/dynamic";

const HolographicBackground = dynamic(() => import("@/components/HolographicBackground"), {
    ssr: false
});

export default function BackgroundWrapper() {
    return <HolographicBackground />;
}
