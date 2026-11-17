"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

/* هندسهٔ کره در تصویر مرجع — خروجی scripts/hero_assets.py */
const SPHERE = {
  left: 0.429791,
  top: 0.531501,
  width: 0.148008,
  height: 0.104558,
};

/* بوم WebGL کمی بزرگ‌تر از کره تا سیلوئت کره داخل بوم بماند */
const CANVAS = {
  left: 0.420512,
  top: 0.524946,
  width: 0.166565,
  height: 0.117668,
};

const toBox = (b: { left: number; top: number; width: number; height: number }) =>
  ({
    left: `${b.left * 100}%`,
    top: `${b.top * 100}%`,
    width: `${b.width * 100}%`,
    height: `${b.height * 100}%`,
  }) as const;

/** یک دور کامل: ۷ ثانیه — چرخش نرم، پیوسته و بی‌نهایت حول محور X */
const REVOLUTION_SECONDS = 7;

/**
 * قاب ایوانی مرمری (ثابت، از تصویر مرجع) + کرهٔ سبزآبی سه‌بعدی در مرکز که
 * به‌صورت جسم صلب حول محور افقی خودش می‌چرخد.
 *
 * چرخش واقعی سه‌بعدی با WebGL: هندسهٔ کره طوری ساخته شده که قطب‌های تکسچر روی
 * محور X (همان محور چرخش) قرار گیرند؛ در نتیجه نقاط قطبی و درز تکسچر همیشه روی
 * خط سیلوئت (لبهٔ کره) می‌مانند و هرگز دیده نمی‌شوند. نیم‌کرهٔ پشتی آینهٔ جلوست
 * و گذار آن روی سیلوئت پیوسته است. متریال بدون نور (MeshBasicMaterial) است تا
 * رنگ و نور شیشه دقیقاً مطابق تصویر مرجع بماند.
 *
 * قاب، پس‌زمینه و سایهٔ کره ثابت‌اند؛ فقط خود کره می‌چرخد.
 * در حالت Reduced-Motion انیمیشن متوقف می‌شود و کرهٔ ثابت مرجع دیده می‌شود؛
 * بدون WebGL هم همان کرهٔ ثابت نمایش داده می‌شود.
 */
export function HeroMarble({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    let cleanup: (() => void) | null = null;
    let cancelled = false;

    const start = async () => {
      try {
        const THREE = await import("three");
        if (cancelled) return;

        const renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power",
        });
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.NoToneMapping;

        const texture = await new THREE.TextureLoader().loadAsync(
          "/images/hero-sphere-map.png"
        );
        if (cancelled) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.ClampToEdgeWrapping;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();

        /* هندسهٔ کره با قطب‌ها روی محور X؛ uv.y به‌گونه‌ای که قطب +X به بالای
           تکسچر (پس از flipY سه‌جی‌اس) نگاشته شود. شعاع ۰٫۸۵ → سیلوئت ≈ ۹۲٪ بوم */
        const R = 0.85;
        const A = 128;
        const B = 64;
        const positions: number[] = [];
        const uvs: number[] = [];
        const indices: number[] = [];
        for (let j = 0; j <= B; j++) {
          const beta = (j / B) * Math.PI;
          const cb = Math.cos(beta) * R;
          const sb = Math.sin(beta) * R;
          for (let i = 0; i <= A; i++) {
            const alpha = (i / A) * Math.PI * 2;
            positions.push(cb, sb * Math.cos(alpha), sb * Math.sin(alpha));
            uvs.push(i / A, 1 - j / B);
          }
        }
        for (let j = 0; j < B; j++) {
          for (let i = 0; i < A; i++) {
            const a0 = j * (A + 1) + i;
            const b0 = a0 + 1;
            const c0 = a0 + A + 1;
            const d0 = c0 + 1;
            indices.push(a0, c0, b0, b0, c0, d0);
          }
        }
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute(
          "position",
          new THREE.Float32BufferAttribute(positions, 3)
        );
        geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
        geometry.setIndex(indices);

        const material = new THREE.MeshBasicMaterial({
          map: texture,
          side: THREE.DoubleSide,
        });
        const sphere = new THREE.Mesh(geometry, material);
        const scene = new THREE.Scene();
        scene.add(sphere);

        /* دوربین: قطر سیلوئت کره ≈ ۹۲٪ بوم → کرهٔ ثابتِ زیرین کامل پوشانده
           می‌شود و لبهٔ کره هم داخل بوم می‌ماند */
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 10);
        camera.position.set(0, 0, 3.05);

        const resize = () => {
          const w = canvas.clientWidth || 1;
          const h = canvas.clientHeight || 1;
          renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        let raf = 0;
        let last = performance.now();
        let visible = true;
        const io = new IntersectionObserver(
          (entries) => {
            visible = entries[0]?.isIntersecting ?? true;
          },
          { rootMargin: "80px" }
        );
        io.observe(wrap);

        const speed = (Math.PI * 2) / REVOLUTION_SECONDS;
        const tick = (now: number) => {
          raf = requestAnimationFrame(tick);
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          if (!visible) return;
          sphere.rotation.x += dt * speed;
          renderer.render(scene, camera);
        };

        const applyMotionPref = () => {
          if (mql.matches) {
            if (raf) cancelAnimationFrame(raf);
            raf = 0;
          } else if (!raf) {
            last = performance.now();
            raf = requestAnimationFrame(tick);
          }
        };
        applyMotionPref();
        mql.addEventListener("change", applyMotionPref);

        cleanup = () => {
          mql.removeEventListener("change", applyMotionPref);
          io.disconnect();
          ro.disconnect();
          if (raf) cancelAnimationFrame(raf);
          geometry.dispose();
          material.dispose();
          texture.dispose();
          renderer.dispose();
        };
      } catch {
        /* بدون WebGL — کرهٔ ثابت مرجع باقی می‌ماند */
      }
    };

    if (!mql.matches) void start();

    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={cn("relative select-none overflow-hidden", className)}
      style={{ aspectRatio: "1054 / 1492" }}
      aria-hidden="true"
    >
      {/* قاب ایوانی مرمری — ثابت (پس‌زمینهٔ خاکستری حذف و شفاف شده؛ خروجی scripts/hero_bg_transparent.py) */}
      <Image
        src="/images/hero-arch-marble.png"
        alt=""
        fill
        sizes="(max-width: 640px) 55vw, 320px"
        quality={90}
        priority
        draggable={false}
        className="object-cover"
      />

      {/* کرهٔ ثابت مرجع — تا پیش از آماده‌شدن WebGL و در حالت کاهش حرکت */}
      <div className="absolute" style={toBox(SPHERE)}>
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
      <canvas ref={canvasRef} className="absolute" style={toBox(CANVAS)} />
    </div>
  );
}
