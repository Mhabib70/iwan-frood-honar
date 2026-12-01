/* QC v3: new hero reference image
   - wrapper/canvas/img geometry
   - rotation still animates (frame diff on canvas box)
   - no rectangular boundary: pixel continuity across wrapper edges
   - reduced-motion: static sphere, no animation, 0 errors
   - 375 / 820 / 1440 screenshots
   - no failed network requests for images */
const { chromium } = require("playwright");
const fs = require("fs");
const { PNG } = require("pngjs");

(async () => {
  const browser = await chromium.launch();
  const report = {};

  async function run(viewport, reducedMotion, tag) {
    const ctx = await browser.newContext({ viewport, reducedMotion });
    const page = await ctx.newPage();
    const errs = [];
    const failed = [];
    page.on("pageerror", (e) => errs.push("pageerror: " + String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errs.push("console.error: " + m.text().slice(0, 140));
    });
    page.on("requestfailed", (r) => failed.push(r.url().slice(0, 120)));
    page.on("response", (r) => {
      if (r.status() >= 400 && r.url().includes("image")) failed.push(r.status() + " " + r.url().slice(0, 120));
    });
    await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1800);

    const geo = await page.evaluate(() => {
      const wrap = document.querySelector("[aria-hidden='true'] canvas")?.parentElement;
      const canvas = document.querySelector("canvas");
      const img = document.querySelector('img[src*="hero-arch-marble"]');
      const rb = (el) => {
        if (!el) return null;
        const r = el.getBoundingClientRect();
        return { x: +r.x.toFixed(1), y: +r.y.toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) };
      };
      return { wrap: rb(wrap), canvas: rb(canvas), img: rb(img), imgSrc: img?.getAttribute("src")?.slice(0, 80) };
    });

    if (tag === "nm1440") {
      await page.screenshot({ path: "/tmp/qc_1440.png" });
      if (geo.wrap) {
        const pad = 30;
        await page.screenshot({
          path: "/tmp/qc_hero_crop.png",
          clip: {
            x: geo.wrap.x - pad,
            y: geo.wrap.y - pad,
            width: geo.wrap.w + pad * 2,
            height: geo.wrap.h + pad * 2,
          },
        });
      }
      if (geo.canvas) {
        const pad = 55;
        await page.screenshot({
          path: "/tmp/qc_ball_zoom.png",
          clip: {
            x: geo.canvas.x + geo.canvas.w / 2 - pad,
            y: geo.canvas.y + geo.canvas.h / 2 - pad,
            width: pad * 2,
            height: pad * 2,
          },
        });
      }
    }
    if (tag === "nm820") await page.screenshot({ path: "/tmp/qc_820.png" });
    if (tag === "nm375") await page.screenshot({ path: "/tmp/qc_375.png" });

    // frame diff for rotation (canvas box), 1.2s apart
    let framediff = null;
    if (geo.canvas) {
      const a = await page.screenshot();
      await page.waitForTimeout(1200);
      const b = await page.screenshot();
      const A = PNG.sync.read(a), B = PNG.sync.read(b);
      const X = Math.round(geo.canvas.x), Y = Math.round(geo.canvas.y);
      const W = Math.round(geo.canvas.w), H = Math.round(geo.canvas.h);
      let sum = 0, changed = 0, n = 0;
      for (let y = Y; y < Y + H; y++)
        for (let x = X; x < X + W; x++) {
          const i = (A.width * y + x) << 2;
          const d = Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]);
          sum += d;
          if (d > 30) changed++;
          n++;
        }
      framediff = { mean: +(sum / n / 3).toFixed(2), changedPct: +((changed / n) * 100).toFixed(1) };
    }

    // rectangle-boundary check: continuity across wrapper left/right edges
    // in the top margin band of the image (PNG transparent there)
    let edge = null;
    if (geo.wrap) {
      const shot = PNG.sync.read(await page.screenshot());
      const wx = Math.round(geo.wrap.x), wy = Math.round(geo.wrap.y), ww = Math.round(geo.wrap.w), wh = Math.round(geo.wrap.h);
      const bandTop = wy + Math.round(wh * 0.03); // top margin area (transparent in PNG)
      const maxStep = (row, x0, x1) => {
        let m = 0;
        for (let x = x0; x < x1; x++) {
          const i = (shot.width * row + x) << 2;
          const j = (shot.width * row + x + 1) << 2;
          const d = Math.abs(shot.data[i] - shot.data[j]) + Math.abs(shot.data[i + 1] - shot.data[j + 1]) + Math.abs(shot.data[i + 2] - shot.data[j + 2]);
          if (d > m) m = d;
        }
        return m;
      };
      edge = {
        topBand_in_out_step: maxStep(bandTop, wx - 6, wx + 6),
        topBand_right_step: maxStep(bandTop, wx + ww - 6, wx + ww + 6),
      };
    }

    await ctx.close();
    return { geo, errs, failed, framediff, edge };
  }

  report.nm1440 = await run({ width: 1440, height: 900 }, "no-preference", "nm1440");
  report.nm820 = await run({ width: 820, height: 1180 }, "no-preference", "nm820");
  report.nm375 = await run({ width: 375, height: 812 }, "no-preference", "nm375");
  report.rm1440 = await run({ width: 1440, height: 900 }, "reduce", "rm1440");
  await browser.close();

  for (const k of Object.keys(report)) {
    const r = report[k];
    console.log(`\n== ${k}`);
    console.log("  geo:", JSON.stringify(r.geo));
    console.log("  frame-diff:", JSON.stringify(r.framediff));
    console.log("  edge-step:", JSON.stringify(r.edge));
    console.log("  errors:", r.errs.length, r.errs.slice(0, 3));
    console.log("  failed-req:", r.failed.length, r.failed.slice(0, 3));
  }
})();
