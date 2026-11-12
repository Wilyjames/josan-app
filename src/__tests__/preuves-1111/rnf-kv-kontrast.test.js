// W9 famille 5 — chiffre .kv des tuiles KPI (KpiKachel) au CLAIR et au SOMBRE, profil chefin (demande M2 via
// reste-non-fait, 12.11). L'app GEBAUTE dans Chromium (p057-_welt.mjs). Thème posé par le VRAI bouton « Hell / Dunkel ».
// Chaque entrée du menu, 1280 et 375 px. Pour chaque .kpi .kv visible : couleur calculée, fond effectif (chaîne des
// fonds composée jusqu'au premier opaque), rapport WCAG. Fond à image ou couleur illisible : « fond non mesuré ».
// Relevé en plus : .fuss-fremd (fond, opacité, rapport en tenant compte de l'opacité). Seuil : 4,5:1.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltStarten } from "./p057-_welt.mjs";

const AUS = process.env.RNF_AUS || path.join(os.tmpdir(), "rnf-kv");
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
  const fond = (e) => {   // fond effectif sous e (e compris), composé du haut vers le bas
    const schichten = []; const kette = [];
    for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x);
      if (cs.backgroundImage && cs.backgroundImage !== "none") return { unbekannt: "background-image sur " + name(x), kette };
      const f = farbe(cs.backgroundColor); if (!f) return { unbekannt: "couleur " + cs.backgroundColor + " sur " + name(x), kette };
      if (f[3] > 0) { schichten.push(f); kette.push(name(x) + " " + cs.backgroundColor); }
      if (f[3] >= 1) break; }
    let c = [255, 255, 255, 1]; for (let i = schichten.length - 1; i >= 0; i--) c = ueber(schichten[i], c);
    return { farbe: c, kette };
  };
  const sicht = (e) => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== "hidden"; };
  const kv = [...document.querySelectorAll(".kpi .kv")].filter(sicht).map((e) => {
    const cs = getComputedStyle(e); const t = farbe(cs.color); const f = fond(e);
    const r = t && f.farbe ? Math.round(ratio(ueber(t, f.farbe), f.farbe) * 100) / 100 : null;
    return { text: (e.innerText || "").trim().slice(0, 20), color: cs.color, inline: e.getAttribute("style") || "", fond: f.farbe ? "rgb(" + f.farbe.slice(0, 3).map(Math.round).join(", ") + ")" : null, fondNonMesure: f.unbekannt || null, kette: f.kette.slice(0, 3), ratio: r };
  });
  const fremd = [...document.querySelectorAll(".fuss-fremd")].filter(sicht).map((e) => {
    const cs = getComputedStyle(e); const op = +cs.opacity; const t = farbe(cs.color); const eigen = fond(e); const unten = e.parentElement ? fond(e.parentElement) : { farbe: [255, 255, 255, 1] };
    let r = null;
    if (t && eigen.farbe && unten.farbe) { const bg = ueber([...eigen.farbe.slice(0, 3), op], unten.farbe); const tx = ueber([...ueber(t, eigen.farbe).slice(0, 3), op], unten.farbe); r = Math.round(ratio(tx, bg) * 100) / 100; }
    return { text: (e.innerText || "").trim().slice(0, 40), color: cs.color, background: cs.backgroundColor, opacity: cs.opacity, fondNonMesure: eigen.unbekannt || unten.unbekannt || null, ratio: r };
  });
  return { kv, fremd };
}

describe("W9 famille 5 · chiffre .kv des tuiles KPI, clair et sombre (chefin)", () => {
  it("profil chefin", async () => {
    const page = await W.anmelden("chefin", { width: 1280, height: 800 });
    await warten(3000);
    const liste = await eintraege(page);
    expect(liste.length, "témoin : le menu a des entrées").toBeGreaterThan(0);
    const zeilen = [];
    for (const ziel of ["light", "dark"]) {
      const ist = await thema(page, ziel); expect(ist === "dark" ? "dark" : "light", `témoin : le vrai bouton pose ${ziel}`).toBe(ziel);
      for (const breite of [1280, 375]) {
        await page.setViewportSize({ width: breite, height: breite < 600 ? 812 : 800 }); await warten(600);
        for (const e of liste) {
          await oeffnen(page, e);
          const m = await page.evaluate(messen).catch((x) => ({ fehler: String(x).slice(0, 120), kv: [], fremd: [] }));
          if (m.fehler || m.kv.length || m.fremd.length) zeilen.push({ thema: ziel, breite, eintrag: e, pfad: await page.evaluate(() => location.pathname), ...m });
        }
      }
    }
    fs.writeFileSync(path.join(AUS, "rnf-kv-chefin.json"), JSON.stringify({ profil: "chefin", zeilen }, null, 1));
    const kvAlle = zeilen.flatMap((z) => z.kv.map((k) => ({ ...k, thema: z.thema, breite: z.breite, pfad: z.pfad })));
    const unter = kvAlle.filter((k) => k.ratio != null && k.ratio < 4.5);
    const nichtGemessen = kvAlle.filter((k) => k.ratio == null);
    for (const t of ["light", "dark"]) { const a = kvAlle.filter((k) => k.thema === t); const r = a.map((k) => k.ratio).filter((x) => x != null);
      console.log(`RNF-KV chefin ${t} : ${a.length} chiffres .kv | min ${r.length ? Math.min(...r) : "-"} | sous 4,5 : ${a.filter((k) => k.ratio != null && k.ratio < 4.5).length} | non mesurés ${a.filter((k) => k.ratio == null).length}`); }
    for (const k of unter.slice(0, 20)) console.log(`RNF-KV-UNTER ${k.thema} ${k.breite} ${k.pfad} «${k.text}» ${k.ratio}:1 color ${k.color} fond ${k.fond} inline «${k.inline}» | ${k.kette.join(" < ")}`);
    for (const z of zeilen) for (const f of z.fremd) console.log(`RNF-FUSS-FREMD ${z.thema} ${z.breite} ${z.pfad} ${JSON.stringify(f)}`);
    console.log(`RNF-KV-ERREURS ${zeilen.filter((z) => z.fehler).length} | non mesurés ${nichtGemessen.length}`);
    console.log(`RNF-KV-FREMD ${W.fremd.length} requêtes coupées par le banc : ${[...new Set(W.fremd.map((u) => u.split("/")[2]))].join(", ")}`);
    expect(kvAlle.length, "témoin : des tuiles KPI ont été vues").toBeGreaterThan(0);
    expect(W.fremd, "aucune requête hors de la machine").toEqual([]);   // en dernier : le géocodage connu (nominatim/photon) le rougit sans masquer le verdict .kv
    expect(unter.map((k) => `${k.thema} ${k.breite} ${k.pfad} «${k.text}» ${k.ratio}`), "chiffres .kv sous 4,5:1").toEqual([]);
  }, 1800000);
});
