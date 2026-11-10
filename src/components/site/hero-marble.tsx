"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

/* هندسهٔ کره در تصویر مرجع (نسبت به ابعاد قاب) */
const SPHERE = {
  left: 0.421727,
  top: 0.531836,
  width: 0.159393,
  height: 0.112601,
};

const SPHERE_BOX: React.CSSProperties = {
  left: `${SPHERE.left * 100}%`,
  top: `${SPHERE.top * 100}%`,
  width: `${SPHERE.width * 100}%`,
  height: `${SPHERE.height * 100}%`,
};

/** یک دور کامل: ۷ ثانیه — چرخش نرم، پیوسته و بی‌نهایت حول محور X */
const REVOLUTION_SECONDS = 7;

/**
 * قاب ایوانی مرمری (ثابت، از تصویر مرجع) + کرهٔ سبزآبی سه‌بعدی در مرکز که
 * با WebGL حول محور افقی خودش می‌چرخد. نورپردازی شیشه به‌صورت لایهٔ ثابت
 * روی کره حفظ می‌شود؛ پس‌زمینه و قاب هیچ حرکتی ندارند.
 * در حالت Reduced-Motion یا بدون WebGL، کرهٔ ثابتِ همان تصویر نمایش داده می‌شود.
 */
export function HeroMarble({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | null = null;
    let cancelled = false;

    (async () => {
      try {
        const THREE = await import("three");
        const canvas = canvasRef.current;
        if (cancelled || !canvas) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10);
        camera.position.set(0, 0, 2.78);

        const texture = await new THREE.TextureLoader().loadAsync(
          "/images/hero-sphere-map.png"
        );
        if (cancelled) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

        const geometry = new THREE.SphereGeometry(0.85, 96, 96);
        const material = new THREE.MeshStandardMaterial({
          map: texture,
          roughness: 0.4,
          metalness: 0.04,
        });
        const sphere = new THREE.Mesh(geometry, material);
        scene.add(sphere);

        scene.add(new THREE.AmbientLight(0xffffff, 1.3));
        const key = new THREE.DirectionalLight(0xffffff, 1.0);
        key.position.set(-1.6, 2.2, 2.5);
        scene.add(key);
        const fill = new THREE.DirectionalLight(0xe8f2f2, 0.45);
        fill.position.set(1.6, -1.1, 1.4);
        scene.add(fill);

        const resize = () => {
          const w = canvas.clientWidth || 1;
          const h = canvas.clientHeight || 1;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const observer = new ResizeObserver(resize);
        observer.observe(canvas);

        let raf = 0;
        let last = performance.now();
        const speed = (Math.PI * 2) / REVOLUTION_SECONDS;
        const tick = (now: number) => {
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          sphere.rotation.x += dt * speed;
          renderer.render(scene, camera);
          raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);

        cleanup = () => {
          cancelAnimationFrame(raf);
          observer.disconnect();
          geometry.dispose();
          material.dispose();
          texture.dispose();
          renderer.dispose();
        };
      } catch {
        /* بدون WebGL — کرهٔ ثابت مرجع باقی می‌ماند */
      }
    })();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      className={cn("relative select-none overflow-hidden", className)}
      style={{ aspectRatio: "1054 / 1492" }}
      aria-hidden="true"
    >
      {/* قاب ایوانی مرمری — ثابت */}
      <Image
        src="/images/hero-arch-marble.jpg"
        alt=""
        fill
        sizes="(max-width: 640px) 55vw, 320px"
        quality={90}
        priority
        draggable={false}
        className="object-cover"
      />

      {/* کرهٔ ثابت مرجع — تا پیش از آماده‌شدن WebGL و در حالت کاهش حرکت */}
      <div className="absolute" style={SPHERE_BOX}>
        <Image
          src="/images/hero-sphere-static.png"
          alt=""
          fill
          sizes="60px"
          draggable={false}
          className="object-contain"
        />
      </div>

      {/* کرهٔ سه‌بعدی در حال چرخش */}
      <canvas ref={canvasRef} className="absolute" style={SPHERE_BOX} />

      {/* نورپردازی ثابت شیشه — هایلایت و سایهٔ داخلی کره */}
      <div
        className="pointer-events-none absolute"
        style={{
          ...SPHERE_BOX,
          borderRadius: "50%",
          background: [
            "radial-gradient(ellipse 60% 46% at 50% 12%, rgba(255,255,255,0.34), rgba(255,255,255,0) 64%)",
            "radial-gradient(ellipse 36% 17% at 40% 10%, rgba(255,255,255,0.5), rgba(255,255,255,0) 72%)",
            "radial-gradient(ellipse 90% 60% at 50% 100%, rgba(255,255,255,0.14), rgba(255,255,255,0) 55%)",
            "radial-gradient(ellipse 80% 55% at 50% 104%, rgba(38,84,88,0.22), rgba(38,84,88,0) 58%)",
          ].join(", "),
          boxShadow:
            "inset 0 0 0 1px rgba(255,255,255,0.18), inset 0 -10px 18px -6px rgba(28,72,78,0.26), inset 0 10px 14px -8px rgba(255,255,255,0.4)",
        }}
      />
    </div>
  );
}
