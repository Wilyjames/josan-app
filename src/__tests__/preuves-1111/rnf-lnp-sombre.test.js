// HOTFIX propriétaire 12.11 (smart-f4 …2z4z) : Leistungsnachweis-Postfach (section.lnp, data-anker=ln-postfach) en SOMBRE
// et en CLAIR, 4 tailles (375×812, 768×1024, 1024×768, 1440×900), profil chefin. L'app GEBAUTE dans Chromium (p057-_welt.mjs),
// thème par le VRAI bouton « Hell / Dunkel ». Porte : /ln/<kw> puis l'onglet [data-anker=ln-volet-postfach] ; puis chaque
// onglet de tri [data-anker^="ln-postfach.sicht-"] (Zu tun / Nach Zeitraum / Deckung / Eingang selon l'arbre).
// SOMBRE : dans .lnp, .lnwb, .ln-abl, .lnp-warn, .lnp-refus (ceux présents) : surfaces claires (fond propre non transparent
//   ≥ 8×8, fond composé L>0,6) et textes sous 4,5:1, par classe. Verdict rendu par le relevé (la comparaison base/tête).
// CLAIR : capture PNG de [data-anker=ln-postfach] par taille et par onglet, dans RNF_AUS ; comparaison base/tête hors banc.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-lnp");
let W;
beforeAll(async () => { fs.mkdirSync(AUS, { recursive: true }); W = await weltStarten(); }, 600000);
afterAll(async () => { if (W) await W.stoppen(); });
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const WURZEL = ".lnp, .lnwb, .ln-abl, .lnp-warn, .lnp-refus";
const GROESSEN = [[375, 812], [768, 1024], [1024, 768], [1440, 900]];

async function thema(page, ziel) {
  for (let n = 0; n < 2; n++) {
    const t = await page.evaluate(() => document.documentElement.dataset.theme || "light");
    if ((ziel === "dark") === (t === "dark")) return t;
    await page.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); }); await warten(800);
  }
  return page.evaluate(() => document.documentElement.dataset.theme || "light");
}
async function postfach(page) {
  await page.evaluate(() => { const p = "/ln"; history.pushState({ josanOrt: p }, "", p); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: p } })); });
  await warten(1800);
  await page.evaluate(() => { const t = document.querySelector('[data-anker="ln-volet-postfach"]'); if (t) t.click(); });
  await warten(1500);
  return page.evaluate(() => ({ pfad: location.pathname, da: !!document.querySelector('[data-anker="ln-postfach"]'), sichten: [...document.querySelectorAll('[data-anker^="ln-postfach.sicht-"]')].map((e) => e.getAttribute("data-anker")) }));
}

function messen(wurzelSel) {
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
  const wurzeln = [...document.querySelectorAll(wurzelSel)];
  const alle = new Set(); for (const w of wurzeln) { alle.add(w); for (const x of w.querySelectorAll("*")) alle.add(x); }
  for (const e of alle) {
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
  return { wurzeln: wurzeln.length, flaechen: [...flaechen.values()], texte: [...texte.values()], nichtGemessen };
}

describe("HOTFIX LnPostfach · sombre et clair, 4 tailles (chefin)", () => {
  it("chefin", async () => {
    const page = await W.anmelden("chefin", { width: 1440, height: 900 });
    await warten(3000);
    const zeilen = [];
    for (const ziel of ["dark", "light"]) {
      for (const [w, h] of GROESSEN) {
        await page.setViewportSize({ width: w, height: h }); await warten(600);
        const ist = await thema(page, ziel); expect(ist === "dark" ? "dark" : "light", `témoin : thème ${ziel}`).toBe(ziel);
        const p = await postfach(page);
        expect(p.da, `témoin : le Postfach est ouvert (${w}×${h}, ${p.pfad})`).toBe(true);
        for (const s of [null, ...p.sichten]) {
          if (s) { await page.evaluate((s) => { const e = document.querySelector(`[data-anker="${s}"]`); if (e) e.click(); }, s); await warten(1200); }
          const zeile = { thema: ziel, breite: w, hoehe: h, sicht: s || "(départ)", pfad: p.pfad };
          if (ziel === "dark") Object.assign(zeile, await page.evaluate(messen, WURZEL));
          else {
            const el = await page.$('[data-anker="ln-postfach"]');
            const datei = path.join(AUS, `hell-${w}-${(s || "start").replace(/\W+/g, "_")}.png`);
            const buf = el ? await el.screenshot({ path: datei, animations: "disabled", caret: "hide" }) : null;
            Object.assign(zeile, { datei, sha256: buf ? crypto.createHash("sha256").update(buf).digest("hex") : null });
          }
          zeilen.push(zeile);
        }
      }
    }
    fs.writeFileSync(path.join(AUS, "rnf-lnp.json"), JSON.stringify(zeilen, null, 1));
    for (const z of zeilen) console.log(`RNF-LNP ${z.thema} ${z.breite} ${z.sicht} ${z.thema === "dark" ? `racines ${z.wurzeln} | claires ${z.flaechen.length} | textes<4,5 ${z.texte.length} | non mesurés ${z.nichtGemessen}` : z.sha256}`);
    console.log(`RNF-LNP-FREMD ${W.fremd.length} : ${[...new Set(W.fremd.map((u) => u.split("/")[2]))].join(", ")}`);
    expect(W.fremd.filter((u) => !/nominatim|photon/.test(u)), "aucune requête hors machine (hors géocodage connu)").toEqual([]);
  }, 1800000);
});
