import { cn } from "@/lib/utils";

/* ------------------------------------------------------------------ */
/*  الگوی ایوان‌های تکرارشونده — بازسازی برداری از تصویر مرجع           */
/*  ردیف‌های قوس نوک‌تیز با چیدمان فیش‌اسکیل، تراکم بیشتر در بالا،        */
/*  خطوط باریک هم‌رنگ برند، زمینه سفید و بدون رنگ‌آمیزی داخلی.           */
/* ------------------------------------------------------------------ */

/** مسیر یک قوس نوک‌تیز ایرانی با پایه‌های گرد کوچک */
function archPath(cx: number, yBase: number, w: number, h: number): string {
  const hw = w / 2;
  const r = Math.min(w * 0.16, h * 0.2);
  const apexY = yBase - h;
  const shoulderY = yBase - h * 0.5;
  const c1y = yBase - h * 0.72;
  const c2x = cx - w * 0.24;
  const c2y = apexY + h * 0.075;
  return [
    `M${(cx - hw + r).toFixed(1)},${yBase.toFixed(1)}`,
    `A${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${(cx - hw).toFixed(1)},${(yBase - r).toFixed(1)}`,
    `L${(cx - hw).toFixed(1)},${shoulderY.toFixed(1)}`,
    `C${(cx - hw).toFixed(1)},${c1y.toFixed(1)} ${c2x.toFixed(1)},${c2y.toFixed(1)} ${cx.toFixed(1)},${apexY.toFixed(1)}`,
    `C${(2 * cx - c2x).toFixed(1)},${c2y.toFixed(1)} ${(2 * cx - (cx - hw)).toFixed(1)},${c1y.toFixed(1)} ${(cx + hw).toFixed(1)},${shoulderY.toFixed(1)}`,
    `L${(cx + hw).toFixed(1)},${(yBase - r).toFixed(1)}`,
    `A${r.toFixed(1)},${r.toFixed(1)} 0 0 0 ${(cx + hw - r).toFixed(1)},${yBase.toFixed(1)}`,
  ].join(" ");
}

interface PatternRow {
  d: string;
  echo: string | null;
  opacity: number;
}

function buildRows({
  width,
  height,
  baseH,
  growth,
  overlap,
  ratio,
  gapFactor,
  minH,
  opNear,
  opFar,
}: {
  width: number;
  height: number;
  baseH: number;
  growth: number;
  overlap: number;
  ratio: number;
  gapFactor: number;
  minH: number;
  opNear: number;
  opFar: number;
}): PatternRow[] {
  const rows: PatternRow[] = [];
  const heights: number[] = [];
  let h = baseH;
  while (h >= minH) {
    heights.push(h);
    h = h / growth;
  }
  const maxB = heights.length - 1;
  let yBase = height;
  for (let b = 0; b <= maxB; b++) {
    const hb = heights[b];
    const wb = hb * ratio;
    const pitch = wb * gapFactor;
    const offset = b % 2 === 1 ? pitch / 2 : 0;
    const t = maxB === 0 ? 0 : b / maxB;
    const opacity = opNear + (opFar - opNear) * t;
    let d = "";
    let echo: string | null = null;
    for (let x = -pitch + offset; x <= width + pitch; x += pitch) {
      d += ` ${archPath(x, yBase, wb, hb)}`;
      if (hb >= 34) {
        echo =
          (echo ?? "") +
          " " +
          archPath(x, yBase, wb * 0.84, hb * 0.9);
      }
    }
    rows.push({ d: d.trim(), echo, opacity });
    yBase -= heights[b] * overlap;
    if (yBase + heights[b] < -height * 0.1) break;
  }
  return rows;
}

/**
 * پس‌زمینه الگوی ایوانی؛ به‌صورت absolute inset-0 در بخش‌های مناسب استفاده شود.
 * قوس‌ها از لبه پایین بالا می‌آیند و به‌سمت بالا ریزتر و کمرنگ‌تر می‌شوند.
 */
export function IwanPattern({
  className,
  width = 1440,
  height = 640,
  baseH = 148,
  growth = 1.24,
  overlap = 0.55,
  ratio = 0.62,
  gapFactor = 1.1,
  minH = 22,
  fill = "#FFFFFF",
  centerLine = true,
}: {
  className?: string;
  width?: number;
  height?: number;
  baseH?: number;
  growth?: number;
  overlap?: number;
  ratio?: number;
  gapFactor?: number;
  minH?: number;
  fill?: string;
  centerLine?: boolean;
}) {
  const rows = buildRows({
    width,
    height,
    baseH,
    growth,
    overlap,
    ratio,
    gapFactor,
    minH,
    opNear: 0.66,
    opFar: 0.26,
  });
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={cn("pointer-events-none select-none", className)}
    >
      {[...rows].reverse().map((row, i) => (
        <g key={i} stroke="currentColor" fill={fill} strokeLinejoin="round">
          <path d={row.d} strokeOpacity={row.opacity} strokeWidth="1.4" />
          {row.echo ? (
            <path
              d={row.echo}
              strokeOpacity={row.opacity * 0.55}
              strokeWidth="1.1"
            />
          ) : null}
        </g>
      ))}
      {centerLine ? (
        <line
          x1={width / 2}
          y1="0"
          x2={width / 2}
          y2={height}
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeWidth="1"
        />
      ) : null}
    </svg>
  );
}

/** نوار افقی قوس‌ها برای جداکننده بخش‌ها (کتیبه‌ی ایوانی ظریف) */
export function ArchFrieze({
  className,
  archH = 44,
  fill = "#FFFFFF",
}: {
  className?: string;
  archH?: number;
  fill?: string;
}) {
  const width = 1440;
  const height = archH + 8;
  const ratio = 0.62;
  const pitch = archH * ratio * 1.1;
  let d = "";
  let echo = "";
  for (let x = -pitch; x <= width + pitch; x += pitch) {
    d += ` ${archPath(x, height - 1, archH * ratio, archH)}`;
    echo += ` ${archPath(x, height - 1, archH * ratio * 0.84, archH * 0.9)}`;
  }
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={cn("pointer-events-none block select-none", className)}
    >
      <g stroke="currentColor" fill={fill} strokeLinejoin="round">
        <path d={d.trim()} strokeOpacity="0.55" strokeWidth="1.4" />
        <path d={echo.trim()} strokeOpacity="0.3" strokeWidth="1.1" />
      </g>
    </svg>
  );
}
