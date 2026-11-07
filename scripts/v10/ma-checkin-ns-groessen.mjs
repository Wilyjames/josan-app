// ma-checkin-ns (c)/(g) : contrôle RESPONSIVE de l'app MA RÉELLE (vite, ?dev=ma,
// données démo locales : aucune base, aucun réseau), modèle ma-v19 2e.
// Par taille : ① Heute et ② le Profil (feuille « Benachrichtigungen » où vit
// « Nicht stören ») de l'app telle quelle ; ③ le VRAI écran du check-in monté
// dans la page (scripts/v10/ma-checkin-ns-sonde.jsx), une Schicht aujourd'hui.
// Mesure : défilement horizontal, éléments hors écran, barre du bas dans la
// fenêtre, boutons atteignables, « 📍 Ich bin vor Ort » sur UNE ligne.
// Usage : node scripts/v10/ma-checkin-ns-groessen.mjs [dossier-captures]   (code 0 = 0 défaut)
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5199;
const CAP = process.argv[2] || null;
const vite = spawn("npx", ["vite", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore" });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=timon-neuber&welt=ma`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
const GROESSEN = [[320,568],[360,740],[375,667],[414,896],[568,320],[844,390],[768,1024],[1024,768],[1440,900],[1920,1080]];
const messen = ({ vw, vh, wurzel }) => {
  const de = document.documentElement;
  const imScroll = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) { const o = getComputedStyle(x).overflowX; if ((o === "auto" || o === "scroll") && x.scrollWidth > x.clientWidth) return true; } return false; };
  const W = document.querySelector(wurzel) || document.body;
  const raus = [...W.querySelectorAll("*")].filter((e) => { const c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden") return false; const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; return (r.right > vw + 1 || r.left < -1) && !imScroll(e) && !e.closest(".tabbar"); });
  const tb = document.querySelector(".maapp .tabbar"); const tr = tb && tb.getBoundingClientRect();
  const knoepfe = [...W.querySelectorAll("button")].filter((e) => e.getBoundingClientRect().width > 0);
  // atteignable = dans la fenêtre en largeur ; texte coupé (scrollWidth) jugé sur les boutons du check-in
  const unerreichbar = knoepfe.filter((e) => { const r = e.getBoundingClientRect(); return r.right > vw + 1 || r.left < -1
    || (e.closest('[data-anker="mitarbeiter-checkin-status"]') && e.scrollWidth > e.clientWidth + 1); });
  const ck = W.querySelector('[data-anker="mitarbeiter-checkin-status"] .checkin-btn');
  let zeilen = null;
  if (ck) { const rg = document.createRange(); rg.selectNodeContents(ck); const tops = new Set([...rg.getClientRects()].map((r) => Math.round(r.top))); zeilen = tops.size; }
  // z-index effectif des boutons de ce lot (check-in, Nicht stören) : chaque ancêtre positionné compte ; < 50 (sous les modales)
  const zMax = Math.max(0, ...[...W.querySelectorAll('[data-anker="mitarbeiter-checkin-status"] button, [data-anker="push.nicht-stoeren"] input')].map((e) => {
    let z = 0; for (let x = e; x && x !== document.body; x = x.parentElement) { const v = parseInt(getComputedStyle(x).zIndex, 10); if (Number.isFinite(v)) z = Math.max(z, v); } return z; }));
  return { zMax, ueber: de.scrollWidth - de.clientWidth, raus: raus.length, beispiel: raus.slice(0, 2).map((e) => String(e.className || e.tagName).slice(0, 40)),
    knoepfe: knoepfe.length, unerreichbar: unerreichbar.length, tabbarUnten: tr ? Math.round(tr.bottom - vh) : null, tabbarSichtbar: !!tr && tr.top < vh && tr.height > 0,
    checkinZeilen: zeilen, checkinBreite: ck ? Math.round(ck.getBoundingClientRect().width) : null };
};
const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(URL_MA, { waitUntil: "load" });
  await p.waitForSelector(".maapp", { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(2500);
  out.push({ w, h, schirm: "Heute", ...(await p.evaluate(messen, { vw: w, vh: h, wurzel: ".maapp" })) });
  await p.locator('[data-anker="ma-avatar"]').first().click({ timeout: 3000 }).catch(() => {});
  await p.waitForTimeout(900);
  out.push({ w, h, schirm: "Profil", ...(await p.evaluate(messen, { vw: w, vh: h, wurzel: "body" })) });
  await p.keyboard.press("Escape").catch(() => {});
  await p.goto(URL_MA, { waitUntil: "load" }); await p.waitForSelector(".maapp", { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(1500);
  await p.evaluate(async () => {
    const ziel = document.createElement("div"); ziel.id = "ckns-sonde"; ziel.style.padding = "0 16px";
    const hd = document.querySelector(".maapp .mahead"); if (hd) hd.after(ziel); else document.querySelector(".maapp").prepend(ziel);
    const m = await import("/scripts/v10/ma-checkin-ns-sonde.jsx"); m.montieren(ziel);
  });
  await p.waitForSelector('#ckns-sonde [data-anker="mitarbeiter-checkin-status"]', { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(500);
  const nb = await p.evaluate(() => document.querySelectorAll('#ckns-sonde [data-anker="mitarbeiter-checkin-status"]').length);
  if (!nb) console.error("sonde non montée à", w, h);
  out.push({ w, h, schirm: "Check-in", sondeMontee: nb > 0, ...(await p.evaluate(messen, { vw: w, vh: h, wurzel: ".maapp" })) });
  if (CAP) { await p.locator("#ckns-sonde").scrollIntoViewIfNeeded().catch(() => {}); await p.screenshot({ path: `${CAP}/ckns-${w}x${h}.png` }); }
  await p.close();
}
await b.close(); vite.kill();
const schlecht = out.filter((r) => r.ueber > 0 || r.raus > 0 || r.unerreichbar > 0 || (r.tabbarUnten !== null && r.tabbarUnten > 1) || !r.tabbarSichtbar
  || r.zMax >= 50 || (r.schirm === "Check-in" && (r.checkinZeilen !== 1 || !r.sondeMontee)));
console.log(JSON.stringify({ gemessen: out.length, schlecht: schlecht.length }));
for (const r of out) console.log(JSON.stringify(r));
process.exit(schlecht.length ? 1 : 0);
