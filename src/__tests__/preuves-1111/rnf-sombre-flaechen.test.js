// Hotfix dark (demande M2 via reste-non-fait, 12.11 16:36Z) : balayage SOMBRE écran par écran, profils chefin et
// mitarbeiter (vue MA du Material), 1280 et 375 px. L'app GEBAUTE dans Chromium (p057-_welt.mjs), thème posé par le VRAI
// bouton « Hell / Dunkel ». Pour chaque écran du menu :
//   - SURFACES CLAIRES : élément visible (≥ 8×8 px) dont le fond PROPRE n'est pas transparent et dont le fond composé
//     (chaîne des fonds jusqu'au premier opaque) a une luminance relative > 0,6 ;
//   - TEXTES SOUS 4,5:1 : élément visible qui porte un nœud texte non vide en propre, couleur du texte composée sur le
//     fond composé (opacité des ancêtres ignorée : relevé, pas verdict).
// Fond à image ou couleur illisible : « non mesuré ». Regroupé par classe (2 premières classes) et par écran.
// Relevé seul : le banc est vert s'il a vu des écrans et rien hors machine ; les listes sont la sortie.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-sombre-flaechen");
let W;
beforeAll(async () => { fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten(); }, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));

async function eintraege(page) {
  const views = new Set();
  const koepfe = await page.evaluate(() => [...document.querySelectorAll('.side-nav [data-anker^="menue-gruppe-kopf-"]')].map((e) => e.getAttribute("data-anker")));
  for (const k of [null, ...koepfe]) {
    if (k) { await page.evaluate((k) => { const e = document.querySelector(`[data-anker="${k}"]`); const g = e && e.closest(".side-grp"); if (e && g && !g.classList.contains("gopen")) e.click(); }, k); await warten(250); }
    for (const v of await page.evaluate(() => [...document.querySelectorAll(".side-nav [data-view]")].map((e) => e.getAttribute("data-view")))) views.add(v);
  }
  return [...views];
}
async function oeffnen(page, eintrag) {
  await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, "/" + eintrag);
  await warten(1800);
}
async function thema(page, ziel) {
  for (let n = 0; n < 2; n++) {
    const t = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    if ((ziel === "dark") === (t === "dark")) return t;
    await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(800);
  }
  return page.evaluate(() => document.documentElement.dataset.theme || "light");
}

function messen() {
  const farbe = (s) => {
    let m = s.match(/^rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?\)$/);
    if (m) return [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]];
    m = s.match(/^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/);
    if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : +m[4]];
    return null;
  };
  const ueber = (o, u) => { const a = o[3] + u[3] * (1 - o[3]); if (!a) return [0, 0, 0, 0]; return [0, 1, 2].map((i) => (o[i] * o[3] + u[i] * u[3] * (1 - o[3])) / a).concat(a); };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const name = (e) => { const s = e.tagName.toLowerCase(); const c = typeof e.className === "string" ? e.className.trim().split(/\s+/).filter(Boolean).slice(0, 2) : []; return s + (c.length ? "." + c.join(".") : ""); };
  const cache = new Map();
  const fond = (e) => {
    if (cache.has(e)) return cache.get(e);
    const schichten = []; let r = null;
    for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x);
      if (cs.backgroundImage && cs.backgroundImage !== "none") { r = { unbekannt: "background-image sur " + name(x) }; break; }
      const f = farbe(cs.backgroundColor); if (!f) { r = { unbekannt: "couleur " + cs.backgroundColor + " sur " + name(x) }; break; }
      if (f[3] > 0) schichten.push(f);
      if (f[3] >= 1) break; }
    if (!r) { let c = [255, 255, 255, 1]; for (let i = schichten.length - 1; i >= 0; i--) c = ueber(schichten[i], c); r = { farbe: c }; }
    cache.set(e, r); return r;
  };
  const rgb = (c) => "rgb(" + c.slice(0, 3).map(Math.round).join(", ") + ")";
  const flaechen = new Map(); const texte = new Map(); let nichtGemessen = 0;
  const main = document.querySelector("main") || document.body;
  for (const e of main.querySelectorAll("*")) {
    const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(e); if (cs.visibility === "hidden" || cs.display === "none") continue;
    const eigen = farbe(cs.backgroundColor);
    if (r.width >= 8 && r.height >= 8 && eigen && eigen[3] > 0) {
      const f = fond(e);
      if (f.farbe && lum(f.farbe) > 0.6) { const k = name(e); const v = flaechen.get(k) || { klasse: k, n: 0, fond: rgb(f.farbe), lum: Math.round(lum(f.farbe) * 100) / 100, text: "" }; v.n++; if (!v.text) v.text = (e.innerText || "").trim().slice(0, 30); flaechen.set(k, v); }
    }
    const hatText = [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
    if (!hatText) continue;
    const t = farbe(cs.color); const f = fond(e);
    if (!t || !f.farbe) { nichtGemessen++; continue; }
    const q = Math.round(ratio(ueber(t, f.farbe), f.farbe) * 100) / 100;
    if (q < 4.5) { const k = name(e); const v = texte.get(k) || { klasse: k, n: 0, min: 99, color: cs.color, fond: rgb(f.farbe), text: "" }; v.n++; if (q < v.min) { v.min = q; v.color = cs.color; v.fond = rgb(f.farbe); v.text = [...e.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent.trim()).join(" ").slice(0, 30); } texte.set(k, v); }
  }
  return { flaechen: [...flaechen.values()], texte: [...texte.values()], nichtGemessen };
}

describe("Hotfix dark · surfaces claires et textes sous 4,5:1 en SOMBRE, écran par écran", () => {
  // RNF_PROFILE : liste de profils (défaut chefin ; mitarbeiter n'a pas de .side-nav, son menu n'est pas lu ici)
  for (const drole of (process.env.RNF_PROFILE || "chefin").split(",")) {
    it(`profil ${drole}`, async () => {
      const page = await W.anmelden(drole, { width: 1280, height: 800 });
      await warten(3000);
      const liste = await eintraege(page);
      expect(liste.length, "témoin : le menu a des entrées").toBeGreaterThan(0);
      const ist = await thema(page, "dark"); expect(ist, "témoin : le vrai bouton pose dark").toBe("dark");
      const zeilen = [];
      for (const breite of [1280, 375]) {
        await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
        for (const e of liste) {
          await oeffnen(page, e);
          const m = await page.evaluate(messen).catch((x) => ({ fehler: String(x).slice(0, 120), flaechen: [], texte: [], nichtGemessen: 0 }));
          const th = await page.evaluate(() => document.documentElement.dataset.theme || "light");
          zeilen.push({ breite, eintrag: e, pfad: await page.evaluate(() => location.pathname), thema: th, ...m });
        }
      }
      fs.writeFileSync(path.join(AUS, `rnf-sombre-${drole}.json`), JSON.stringify({ profil: drole, zeilen }, null, 1));
      for (const z of zeilen) {
        console.log(`RNF-SOMBRE ${drole} ${z.breite} ${z.pfad} thème ${z.thema} | surfaces claires ${z.flaechen.length} | textes <4,5 ${z.texte.length} | non mesurés ${z.nichtGemessen}${z.fehler ? " | ERREUR " + z.fehler : ""}`);
        for (const f of z.flaechen) console.log(`RNF-SOMBRE-HELL ${drole} ${z.breite} ${z.pfad} ${f.klasse} ×${f.n} fond ${f.fond} L=${f.lum} «${f.text}»`);
        for (const t of z.texte) console.log(`RNF-SOMBRE-TEXT ${drole} ${z.breite} ${z.pfad} ${t.klasse} ×${t.n} min ${t.min}:1 color ${t.color} fond ${t.fond} «${t.text}»`);
      }
      console.log(`RNF-SOMBRE-FREMD ${W.fremd.length} requêtes coupées par le banc : ${[...new Set(W.fremd.map((u) => u.split("/")[2]))].join(", ")}`);
      expect(zeilen.filter((z) => z.thema !== "dark").map((z) => `${z.breite} ${z.pfad}`), "témoin : sombre tenu sur chaque écran").toEqual([]);
      expect(zeilen.filter((z) => z.fehler).map((z) => `${z.breite} ${z.pfad} ${z.fehler}`), "mesure sans erreur").toEqual([]);
    }, 3000000);
  }
});
