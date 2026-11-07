// C.rel-k4 · responsive indépendant, app MA réelle, compte démo Dorian Hellmann (Schichten de démo vor / während / nach).
// 14 tailles × 7 onglets, vrais clics ; puis horloge avancée de 9 h 30 pour voir le héros après la fin.
// Usage : node held14.mjs <worktree> <port>
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
const ROOT = process.argv[2]; const PORT = +process.argv[3] || 5331;
const { chromium } = createRequire(ROOT + "/package.json")("playwright");
const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=dorian-hellmann&welt=ma`;
const G = [[320,568],[360,740],[375,667],[375,812],[390,844],[414,896],[430,932],[568,320],[844,390],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const TABS = ["Heute","Plan","Stunden","Team","Tank","Material"];
const T0 = new Date("2026-11-10T10:00:00+01:00");   // mardi, en pleine journée
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 750)); }
const messen = ({ vw, vh }) => {
  const de = document.documentElement; de.style.scrollBehavior = "auto";
  const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth + 1) return true; } return false; };
  const sichtbar = (e) => { const c = getComputedStyle(e); return c.display !== "none" && c.visibility !== "hidden" && +c.opacity !== 0; };
  const raus = [...document.querySelectorAll(".maapp *")].filter((e) => { if (!sichtbar(e)) return false; const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; return (r.right > vw + 1 || r.left < -1) && !imScroll(e); });
  const knoepfe = [...document.querySelectorAll(".maapp main button, .maapp main a[href], .maapp [data-anker^='heute.'] button, .maapp [data-anker^='heute.'] a, .maapp .fd button")].filter(sichtbar);
  const blockiert = [];
  for (const e of knoepfe.slice(0, 120)) {
    e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const r = e.getBoundingClientRect(); if (r.width < 1) continue;
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    if (x < 0 || x > vw || y < 0 || y > vh) { blockiert.push((e.textContent || "").trim().slice(0, 30) + "@hors"); continue; }
    const at = document.elementFromPoint(x, y);
    if (at && at !== e && !e.contains(at) && !at.contains(e) && !at.closest("[class*='nbell-ruf'],.toast,.jd-knopf")) blockiert.push((e.textContent || "").trim().slice(0, 30) + "@sous:" + String(at.className || at.tagName).slice(0, 30));
  }
  window.scrollTo({ top: 0, behavior: "instant" });
  const tb = document.querySelector(".maapp .tabbar"); const tr = tb && tb.getBoundingClientRect();
  const held = document.querySelector("[data-anker='heute.held']");
  return { ueber: Math.max(0, de.scrollWidth - vw), raus: raus.length, rausBsp: raus.slice(0, 3).map((e) => String(e.className).slice(0, 40)), blockiert: blockiert.length, blockBsp: blockiert.slice(0, 4),
    tbOk: !!tr && tr.bottom <= vh + 1 && tr.top >= 0, phase: held ? held.dataset.phase : null, held: held ? held.querySelector("h2")?.textContent : null,
    checkin: [...document.querySelectorAll("[data-anker^='heute.checkin']")].map((e) => e.dataset.anker + (e.disabled ? ":disabled" : "")), fd: !!document.querySelector("[data-anker='heute.fuer-dich']") };
};
const b = await chromium.launch(); const out = [];
try {
  for (const [w, h] of G) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage();
    await p.clock.install({ time: T0 });
    await p.goto(URL_MA, { waitUntil: "load" }).catch(() => {});
    await p.waitForSelector(".maapp", { timeout: 30000 }).catch(() => {});
    await p.waitForTimeout(2500);
    const klick = async (t) => { const k = p.locator(".maapp .tabbar button").filter({ hasText: new RegExp("^\\s*[^\\w]*" + t + "\\s*\\d*\\s*$") }).first(); if (!(await k.count())) return "fehlt"; try { await k.click({ timeout: 12000 }); return null; } catch { return "verdeckt"; } };
    for (const t of TABS) { const kf = await klick(t); await p.waitForTimeout(500); out.push({ w, h, tab: t, zeit: "T0", klick: kf, ...(await p.evaluate(messen, { vw: w, vh: h })) }); }
    await p.clock.setSystemTime(new Date(T0.getTime() + 9.5 * 3600000));
    for (const t of ["Plan", "Heute"]) { await klick(t); await p.waitForTimeout(500); }
    out.push({ w, h, tab: "Heute", zeit: "T0+9h30", ...(await p.evaluate(messen, { vw: w, vh: h })) });
    if (w === 390) await p.screenshot({ path: ROOT + "/../held-390-spaet.png" });
    await ctx.close();
  }
} finally { await b.close(); vite.kill("SIGTERM"); }
const schlecht = out.filter((r) => r.klick || r.ueber > 0 || r.raus > 0 || !r.tbOk || r.blockiert > 0);
for (const s of schlecht.slice(0, 30)) console.log(JSON.stringify(s));
const ph = {}; for (const r of out.filter((r) => r.tab === "Heute")) ph[r.zeit + ":" + r.phase] = (ph[r.zeit + ":" + r.phase] || 0) + 1;
console.log(JSON.stringify({ gemessen: out.length, schlecht: schlecht.length, phasen: ph, checkin: out.find((r) => r.tab === "Heute" && r.zeit === "T0")?.checkin, fd: out.filter((r) => r.fd).length }));
process.exit(schlecht.length ? 1 : 0);
