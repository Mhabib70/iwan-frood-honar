/* Verify 7s revolution period on the ball region: t vs t+7s nearly identical,
   t vs t+3.5s maximally different. */
const { chromium } = require("playwright");
const { PNG } = require("pngjs");

function diff(A, B, X, Y, W, H) {
  let sum = 0, changed = 0, n = 0;
  for (let y = Y; y < Y + H; y++)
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
  return { mean: +(sum / n / 3).toFixed(2), changedPct: +((changed / n) * 100).toFixed(1) };
}

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  await page.goto("http://localhost:3000/", { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const geo = await page.evaluate(() => {
    const c = document.querySelector("canvas").getBoundingClientRect();
    return { x: c.x, y: c.y, w: c.width, h: c.height };
  });
  const pad = 18;
  const X = Math.round(geo.x - pad), Y = Math.round(geo.y - pad);
  const W = Math.round(geo.w + pad * 2), H = Math.round(geo.h + pad * 2);
  const opt = { clip: { x: X, y: Y, width: W, height: H } };

  const t0 = PNG.sync.read(await page.screenshot(opt));
  await page.waitForTimeout(3500);
  const t35 = PNG.sync.read(await page.screenshot(opt));
  await page.waitForTimeout(3500);
  const t7 = PNG.sync.read(await page.screenshot(opt));

  console.log("t0 vs t+3.5s:", JSON.stringify(diff(t0, t35, 0, 0, W, H)));
  console.log("t0 vs t+7.0s:", JSON.stringify(diff(t0, t7, 0, 0, W, H)));
  console.log("t+3.5s vs t+7.0s:", JSON.stringify(diff(t35, t7, 0, 0, W, H)));
  await browser.close();
})();
