import { spawn } from "node:child_process";
import { chromium } from "playwright";
const dir = process.argv[2], out = process.argv[3], port = 5199;
const srv = spawn("npx", ["vite", "--port", String(port), "--strictPort", "--host", "127.0.0.1"], { cwd: dir, stdio: "ignore", env: { ...process.env, TZ: "Europe/Berlin" } });
const b = await chromium.launch();
try {
  for (let i = 0; i < 60; i++) { try { await fetch(`http://127.0.0.1:${port}/`); break; } catch { await new Promise(r => setTimeout(r, 1000)); } }
  const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(`http://127.0.0.1:${port}/ma/plan?dev=ma&mid=fabian-nack`, { waitUntil: "domcontentloaded" });
  const sp = page.getByText("Später einrichten", { exact: false }).first();
  await sp.waitFor({ timeout: 120000 }).catch(() => {});
  if (await sp.isVisible().catch(() => false)) await sp.click();
  await page.locator(".maapp").first().waitFor({ timeout: 120000 });
  await page.waitForTimeout(4000);
  const r = await page.evaluate(() => ({
    karten: document.querySelectorAll(".maapp .mdays .mcard").length,
    bestaetigenKnoepfe: [...document.querySelectorAll("button")].filter(x => /bestätigen/i.test(x.textContent)).map(x => x.textContent.trim()).slice(0, 5),
    querscroll: document.documentElement.scrollWidth > innerWidth,
    text: (document.querySelector(".maapp")?.innerText || "").slice(0, 600),
  }));
  console.log(JSON.stringify(r, null, 1));
  await page.screenshot({ path: out });
} finally { await b.close(); srv.kill(); }
