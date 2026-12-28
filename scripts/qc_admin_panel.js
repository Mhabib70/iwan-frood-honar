/* QC پنل مدیریتی: اسکرین‌شات صفحات + جریان کامل ویرایش محتوا و بازتاب در سایت */
const { chromium } = require("playwright");

const BASE = "http://localhost:3000";
const OUT = "/tmp/qc-admin";
const PASSWORD = "iwan-frood-1404";

(async () => {
  const fs = require("fs");
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errs = [];
  page.on("pageerror", (e) => errs.push("pageerror: " + String(e).slice(0, 120)));
  page.on("console", (m) => {
    if (m.type() === "error") errs.push("console: " + m.text().slice(0, 140));
  });

  const shot = (name) => page.screenshot({ path: `${OUT}/${name}.png` });

  // 1) login page
  await page.goto(`${BASE}/admin/login`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await shot("01-login");

  // 2) login
  await page.fill("#password", PASSWORD);
  await page.click("button[type=submit]");
  await page.waitForURL("**/admin", { timeout: 15000 });
  await page.waitForTimeout(1200);
  await shot("02-dashboard");

  // 3) activities + dialog
  await page.goto(`${BASE}/admin/activities`, { waitUntil: "networkidle" });
  await page.waitForTimeout(800);
  await shot("03-activities");
  const editBtn = page.locator("button:has-text('ویرایش')").first();
  if (await editBtn.count()) {
    await editBtn.click();
    await page.waitForTimeout(500);
    await shot("04-activity-dialog");
    await page.keyboard.press("Escape");
  }

  // 4) interviews / events / messages / settings
  await page.goto(`${BASE}/admin/interviews`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot("05-interviews");
  await page.goto(`${BASE}/admin/events`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot("06-events");
  await page.goto(`${BASE}/admin/messages`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot("07-messages");
  await page.goto(`${BASE}/admin/settings`, { waitUntil: "networkidle" });
  await page.waitForTimeout(600);
  await shot("08-settings");

  // 5) end-to-end: edit first event via API, verify on public home, revert
  const list = await page.evaluate(async () => {
    const r = await fetch("/api/admin/events");
    return r.json();
  });
  const first = list.events[0];
  const newTitle = first.title + " (ویرایش آزمایشی)";
  await page.evaluate(async ({ id, title }) => {
    const r = await fetch(`/api/admin/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, excerpt: "—", type: "اطلاعیه", published: true, order: 0 }),
    });
    return r.json();
  }, { id: first.id, title: newTitle });

  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1500);
  const visible = await page.evaluate((t) => document.body.innerText.includes(t), newTitle);
  console.log("E2E event edit visible on public home:", visible);
  await page.evaluate(async ({ id, title, excerpt }) => {
    await fetch(`/api/admin/events/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, excerpt, type: "اطلاعیه", published: true, order: 0 }),
    });
  }, { id: first.id, title: first.title, excerpt: first.excerpt });

  // 6) public pages intact
  await page.goto(`${BASE}/`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await shot("09-public-home");
  const heroOk = await page.evaluate(() => {
    const c = document.querySelector("canvas");
    return !!c && c.getBoundingClientRect().width > 0;
  });
  console.log("public hero canvas present:", heroOk);

  await page.goto(`${BASE}/#/contact`);
  await page.waitForTimeout(1200);
  const hasForm = await page.evaluate(() => document.body.innerText.includes("ارسال پیام به مؤسسه"));
  console.log("public contact form present:", hasForm);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(600);
  await shot("10-public-contact");

  await browser.close();
  console.log("console/page errors:", errs.length, errs.slice(0, 5));
})();
