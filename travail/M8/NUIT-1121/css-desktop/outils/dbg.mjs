import { chromium } from "/home/user/josan-app/scripts/lib/playwright-garde.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const br = await chromium.launch({ executablePath: "/opt/pw-browsers/chromium", args: ["--no-sandbox"] }).catch(() => chromium.launch({ args: ["--no-sandbox"] }));
const ctx = await br.newContext({ viewport: { width: 1280, height: 800 }, locale: "de-DE", timezoneId: "Europe/Berlin" });
const page = await ctx.newPage();
await page.goto("http://127.0.0.1:5195/?dev=dispo", { waitUntil: "domcontentloaded" });
const b = page.getByRole("button").filter({ hasText: /^Administrator/ }).first(); await b.waitFor({ state: "visible", timeout: 120000 }); await b.click();
await page.waitForSelector("[data-anker^='menue-eintrag-']", { timeout: 60000, state: "attached" }); await page.waitForTimeout(2500);
await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; }" });
await page.evaluate((v) => document.querySelector(`[data-anker='menue-eintrag-${v}']`).click(), arg("view")); await page.waitForTimeout(1800);
const tab = arg("tab", ""); if (tab) { await page.evaluate((t) => { const l = [...document.querySelectorAll("main [role=tab], main button")].find((e) => (e.innerText || "").replace(/\s+/g, " ").trim().startsWith(t) && e.getBoundingClientRect().width > 2); if (l) l.click(); }, tab); await page.waitForTimeout(1300); }
await page.evaluate((t) => { document.documentElement.dataset.theme = t; }, arg("theme", "dark")); await page.waitForTimeout(300);
console.log(JSON.stringify(await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return "absent"; e.scrollIntoView({ block: "center" }); const out = []; for (let p = e; p && p !== document.documentElement; p = p.parentElement) { const s = getComputedStyle(p); const r = p.getBoundingClientRect(); out.push([p.tagName + "." + String(p.className).slice(0, 50), Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), s.color, s.backgroundColor, s.backgroundImage.slice(0, 40), "op" + s.opacity, s.overflow, s.position, s.visibility, s.clipPath, s.zIndex].join(" | ")); } const r = e.getBoundingClientRect(); const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); out.push("HIT " + (h ? h.tagName + "." + String(h.className).slice(0, 60) : null)); return out; }, arg("sel")), null, 1));
await br.close();
