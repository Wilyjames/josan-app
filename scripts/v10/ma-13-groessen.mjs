// ma-v19-angleich 2e : contrôle RESPONSIVE de l'app MA RÉELLE sur 13 tailles.
// Lance `vite` (mode développement, compte de recette ?dev=ma, données démo
// locales : aucune base, aucun réseau), ouvre chaque onglet du Mitarbeiter et
// mesure : défilement horizontal de la page, éléments hors écran (hors
// conteneurs qui défilent eux-mêmes), barre du bas dans la fenêtre.
// Usage : node scripts/v10/ma-13-groessen.mjs   (code 0 = 0 défaut)
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5197;
const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=timon-neuber&welt=ma`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
const GROESSEN = [[320,568],[360,740],[390,844],[430,932],[568,320],[844,390],[600,960],[768,1024],[1024,768],[1180,820],[1280,800],[1440,900],[1920,1080]];
const TABS = ["Heute","Plan","Stunden","Team","Tank","Material","Profil"];
const b = await chromium.launch(); const out = [];
for (const [w,h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_MA, { waitUntil: "load" });
  await p.waitForSelector(".maapp", { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(2500);
  for (const t of TABS) {
    const knopf = p.locator(".maapp .tabbar button, .maapp nav button, .maapp .side button").filter({ hasText: new RegExp("^\\s*[^\\w]*" + t + "\\s*\\d*\\s*$") }).first();
    if (await knopf.count()) { await knopf.click({ timeout: 3000 }).catch(() => {}); await p.waitForTimeout(700); }
    const r = await p.evaluate(({ vw, vh }) => {
      const de = document.documentElement;
      const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth) return true; } return false; };
      const raus = [...document.querySelectorAll(".maapp *")].filter((e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || c.position === "fixed" && false) return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; return (r.right > vw + 1 || r.left < -1) && !imScroll(e) && !e.closest(".tabbar"); });
      const tb = document.querySelector(".maapp .tabbar"); const tr = tb && tb.getBoundingClientRect();
      return { ueber: de.scrollWidth - de.clientWidth, raus: raus.length, beispiel: raus.slice(0, 2).map((e) => (e.className && e.className.baseVal === undefined ? e.className : e.tagName).toString().slice(0, 40)), tabbarUnten: tr ? Math.round(tr.bottom - vh) : null, tabbarOben: tr ? Math.round(tr.top) : null, pos: tb ? getComputedStyle(tb).position : null };
    }, { vw: w, vh: h });
    out.push({ w, h, tab: t, ...r });
  }
  await p.close();
}
await b.close(); vite.kill();
// L'écran bas (≤520 px de haut, ≤1000 de large) : barre sticky ; sinon : fixed (inchangé).
const flach = (r) => r.h <= 520 && r.w <= 1000;
const schlecht = out.filter((r) => r.ueber > 0 || r.raus > 0 || (r.tabbarUnten !== null && r.tabbarUnten > 1)
  || (r.pos !== (flach(r) ? "sticky" : "fixed")));
console.log(JSON.stringify({ gemessen: out.length, schlecht: schlecht.length }));
for (const s of schlecht.slice(0, 40)) console.log(JSON.stringify(s));
process.exit(schlecht.length ? 1 : 0);
