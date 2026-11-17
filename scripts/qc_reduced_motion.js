/* QC v2: reduced-motion → no rotation (frame diff == 0), static sphere visible, 0 console errors */
const { chromium } = require("playwright");

(async () => {
  const browser = await chromium.launch();

  async function runMode(reducedMotion, outA, outB) {
    const ctx = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      reducedMotion,
    });
    const page = await ctx.newPage();
    const errs = [];
    page.on("pageerror", (e) => errs.push("pageerror: " + String(e)));
    page.on("console", (m) => {
      if (m.type() === "error") errs.push("console.error: " + m.text().slice(0, 120));
    });
    await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
    await page.waitForTimeout(1500);
    // canvas bounding box
    const box = await page.evaluate(() => {
      const c = document.querySelector("canvas");
      if (!c) return null;
      const r = c.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    await page.screenshot({ path: outA });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: outB });
    await ctx.close();
    return { box, errs };
  }

  const rm = await runMode("reduce", "/tmp/rm_a.png", "/tmp/rm_b.png");
  const nm = await runMode("no-preference", "/tmp/nm_a.png", "/tmp/nm_b.png");
  await browser.close();

  const { PNG } = require("pngjs");
  function diffRect(a, b, rect) {
    const A = PNG.sync.read(require("fs").readFileSync(a));
    const B = PNG.sync.read(require("fs").readFileSync(b));
    if (!rect) return { mean: -1, changed: -1 };
    const X = Math.round(rect.x), Y = Math.round(rect.y);
    const W = Math.round(rect.w), H = Math.round(rect.h);
    let sum = 0, changed = 0, n = 0;
    for (let y = Y; y < Y + H; y++) {
      for (let x = X; x < X + W; x++) {
        const i = (A.width * y + x) << 2;
        const d =
          Math.abs(A.data[i] - B.data[i]) +
          Math.abs(A.data[i + 1] - B.data[i + 1]) +
          Math.abs(A.data[i + 2] - B.data[i + 2]);
        sum += d;
        if (d > 30) changed++;
        n++;
      }
    }
    return { mean: +(sum / n / 3).toFixed(2), changed };
  }

  console.log("REDUCE  box:", JSON.stringify(rm.box));
  console.log("REDUCE  sphere frame-diff:", JSON.stringify(diffRect("/tmp/rm_a.png", "/tmp/rm_b.png", rm.box)));
  console.log("REDUCE  errors:", rm.errs.length, rm.errs.slice(0, 3));
  console.log("NORMAL  sphere frame-diff:", JSON.stringify(diffRect("/tmp/nm_a.png", "/tmp/nm_b.png", nm.box)));
  console.log("NORMAL  errors:", nm.errs.length, nm.errs.slice(0, 3));
})();
