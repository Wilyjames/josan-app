// km-kopfzahl (reste-non-fait, 12.11 17:45Z) : /showroom, chefin, CLAIR et SOMBRE (vrai bouton), 1280 et 375. Pour chaque
// .km-kopfzahl et .urg visible : couleur, fond composé, rapport. Plus le balayage de l'écran (surfaces claires L>0,6 en
// sombre, textes <4,5) pour « 0 nouveau ». Base contre tête, comparaison hors banc.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-kopfzahl");
const ZIELE = (process.env.RNF_ZIELE || ".km-kopfzahl,.urg").split(",");
const EINTRAG = process.env.RNF_EINTRAG_EIN || "showroom";
let W;
beforeAll(async () => { fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten(); }, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
async function thema(page, ziel) {
  for (let n = 0; n < 2; n++) {
    const t = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    if ((ziel === "dark") === (t === "dark")) return t;
    await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(800);
  }
  return page.evaluate(() => document.documentElement.dataset.theme || "light");
}

function messen(ziele) {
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
  const gezielt = [];
  for (const sel of ziele) for (const e of document.querySelectorAll(sel)) { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) continue;
    const cs = getComputedStyle(e); const t = farbe(cs.color); const f = fond(e);
    gezielt.push({ sel, klasse: name(e), text: (e.innerText || "").trim().slice(0, 20), color: cs.color, fond: f.farbe ? rgb(f.farbe) : (f.unbekannt || "?"), ratio: t && f.farbe ? Math.round(ratio(ueber(t, f.farbe), f.farbe) * 100) / 100 : null }); }
  return { flaechen: [...flaechen.values()], texte: [...texte.values()], nichtGemessen, gezielt };
}

describe("km-kopfzahl · /showroom clair et sombre (chefin)", () => {
  it("chefin", async () => {
    const page = await W.anmelden("chefin", { width: 1280, height: 800 });
    await warten(3000);
    const zeilen = [];
    for (const ziel of ["light", "dark"]) {
      const ist = await thema(page, ziel); expect(ist === "dark" ? "dark" : "light", `témoin : thème ${ziel}`).toBe(ziel);
      for (const breite of [1280, 375]) {
        await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
        await page.evaluate((p) => { history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); }, "/" + EINTRAG);
        await warten(2000);
        const m = await page.evaluate(messen, ZIELE);
        zeilen.push({ thema: ziel, breite, pfad: await page.evaluate(() => location.pathname), ...m });
      }
    }
    fs.writeFileSync(path.join(AUS, "rnf-kopfzahl.json"), JSON.stringify(zeilen, null, 1));
    for (const z of zeilen) { console.log(`RNF-KZ ${z.thema} ${z.breite} ${z.pfad} gezielt ${JSON.stringify(z.gezielt)}`); }
    expect(zeilen.every((z) => z.gezielt.some((g) => g.sel === ".km-kopfzahl")), "témoin : .km-kopfzahl vu partout").toBe(true);
    expect(W.fremd.filter((u) => !/nominatim|photon/.test(u)), "aucune requête hors machine (hors géocodage connu)").toEqual([]);
  }, 900000);
});
