// Contrôle responsive indépendant (C.rel-k4) : app MA réelle, vite dev, 14 tailles.
// Usage : node resp14.mjs <racine du worktree> <port> [date ISO pour l'horloge]
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(process.argv[2] + "/package.json");
const { chromium } = require("playwright");
const ROOT = process.argv[2]; const PORT = +process.argv[3] || 5291; const DATUM = process.argv[4] || null;
const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=timon-neuber&welt=ma`;
const G = [[320,568],[360,740],[375,667],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const TABS = ["Heute","Plan","Stunden","Team","Tank","Material","Profil"];
for (let i = 0; i < 60; i++) { try { const r = await fetch(URL_MA); if (r.ok) break; } catch {} await new Promise((r) => setTimeout(r, 1000)); }
const b = await chromium.launch(); const out = [];
try {
for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  if (DATUM) await p.clock.setFixedTime(new Date(DATUM));
  await p.goto(URL_MA, { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForSelector(".maapp", { timeout: 30000 }).catch(() => {});
  await p.waitForTimeout(1200);
  for (const t of TABS) {
    const k = p.locator(".maapp .tabbar button, .maapp nav button, .maapp .side button").filter({ hasText: new RegExp("^\\s*[^\\w]*" + t + "\\s*\\d*\\s*$") }).first();
    if (await k.count()) { await k.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(500); }
    const r = await p.evaluate(({ vw, vh }) => {
      const de = document.documentElement;
      const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth + 1) return true; } return false; };
      const sichtbar = (e) => { const c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity !== 0; };
      const raus = [...document.querySelectorAll(".maapp *")].filter((e) => { if (!sichtbar(e)) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; return (r.right > vw + 1 || r.left < -1) && !imScroll(e); });
      // boutons : atteignables (le point central, après défilement, est bien le bouton ou un descendant)
      const knoepfe = [...document.querySelectorAll(".maapp main button, .maapp main a[href], .maapp [data-anker^='heute.'] button, .maapp [data-anker^='heute.'] a")].filter(sichtbar);
      const blockiert = [];
      for (const e of knoepfe.slice(0, 80)) { e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); const r = e.getBoundingClientRect(); if (r.width < 1) continue; const x = r.left + r.width / 2, y = r.top + r.height / 2; if (x < 0 || x > vw || y < 0 || y > vh) { blockiert.push((e.textContent || "").trim().slice(0, 30) + "@hors"); continue; } const at = document.elementFromPoint(x, y); if (at && at !== e && !e.contains(at) && !at.contains(e)) blockiert.push((e.textContent || "").trim().slice(0, 30) + "@sous:" + (at.className || at.tagName).toString().slice(0, 30)); }
      window.scrollTo({ top: 0, behavior: "instant" });
      const tb = document.querySelector(".maapp .tabbar"); const tr = tb && tb.getBoundingClientRect();
      const tbOk = !!tr && tr.bottom <= vh + 1 && tr.top >= 0 && getComputedStyle(tb).display !== "none";
      return { ueber: Math.max(0, de.scrollWidth - vw), raus: raus.length, rausBsp: raus.slice(0, 3).map((e) => e.className.toString().slice(0, 40)), blockiert: blockiert.length, blockBsp: blockiert.slice(0, 3), tbOk, held: !!document.querySelector("[data-anker='heute.held']"), checkin: !!document.querySelector("[data-anker^='heute.checkin']") };
    }, { vw: w, vh: h });
    out.push({ w, h, tab: t, ...r });
  }
  await ctx.close();
}
} finally { await b.close(); vite.kill("SIGTERM"); }
const schlecht = out.filter((r) => r.ueber > 0 || r.raus > 0 || !r.tbOk || r.blockiert > 0);
for (const s of schlecht.slice(0, 30)) console.log(JSON.stringify(s));
console.log(JSON.stringify({ gemessen: out.length, schlecht: schlecht.length, heldGesehen: out.filter((r) => r.held).length, checkinGesehen: out.filter((r) => r.checkin).length }));
process.exit(schlecht.length ? 1 : 0);
