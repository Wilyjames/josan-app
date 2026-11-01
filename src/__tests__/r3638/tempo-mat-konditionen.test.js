// ============================================================
//  r3638 · 01.11.2026 — K1-BAU-TEMPO-MAT : DIE KONDITIONEN WERDEN JE LESUNG
//  EINMAL NORMALISIERT, NICHT JE SERIE.
//
//  Prod r363.7.1 : master/Stammdaten kalt 8,8 s, warm 7,1 s, längste Task 3,8 s
//  bei wenig Netz. Deploy-Profil 01:29Z (Staging, CPU×4) : konditionen.js:291
//  (`istEchterTag`) 2,2 s und :176 (`normKondition`) 0,7 s.
//
//  Ursache : `sdAm` (über `setLohnSdAm` je Stammdaten-Stand und Tag — jeder
//  rateFor/Satz der Liste) und `satzAm` riefen `konditionSerien` und dann JE
//  SERIE `konditionAm`, und jede dieser Lesungen normalisierte die ganze Liste
//  neu : S Serien × n Versionen.
//
//  Fester Datensatz : 86 MA × (Grundlohn, 2 feste Sätze, 1 Zusatz) × 2
//  Versionen = 688 Versionen, 344 Serien, plus 2 Versionen « für alle ».
//   ① DURCHLÄUFE : ein `sdAm` liest das Feld `art` jeder Version höchstens
//     12× (Basis : ≈ 345 × je Version) ; ein `satzAm` ebenso ;
//   ② ZEIT : 86 × `sdAm` (je ein neuer Stammdaten-Stand, wie nach jeder
//     Änderung) + 86 × `satzAm` < 1200 ms CPU (Kopf ≈ 300 ms, Basis : Minuten) ;
//   ③ GLEICHHEIT : `loehneAm`, `funktionsZusaetzeAm`, `sdAm`, `satzAm` geben
//     dasselbe wie die Lesart von gestern, nachgebaut aus den unveränderten
//     `konditionSerien` und `konditionAm`.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  sdAm, satzAm, loehneAm, funktionsZusaetzeAm, konditionSerien, konditionAm, konditionSchluessel, konditionTag,
} from "../../modules/lohn/konditionen.js";
import { satzHerkunft } from "../../lib/lohn.js";
import { FUNKTIONEN } from "../../lib/funktionen.js";
import { cpuMs, zufall } from "./_tempo-mat-welt.js";
import { unterZeitbankSchloss } from "../_zeitbank-schloss.js";

const FN = FUNKTIONEN.slice(0, 6);
function liste({ ma = 86, samen = 11, wild = false } = {}) {
  const r = zufall(samen);
  const out = [];
  for (let i = 0; i < ma; i++) {
    const m = `ma-${i}`;
    for (const ab of ["2026-01-01", "2026-07-01"]) {
      out.push({ id: `${m}-g-${ab}`, mitarbeiterId: m, art: "grundlohn", wert: 14 + (i % 5), gueltigAb: ab });
      out.push({ id: `${m}-f1-${ab}`, mitarbeiterId: m, art: "fest", schluessel: FN[i % FN.length], wert: 18 + (i % 3), gueltigAb: ab });
      out.push({ id: `${m}-f2-${ab}`, mitarbeiterId: m, art: "fest", schluessel: FN[(i + 1) % FN.length], wert: 19, gueltigAb: ab });
      out.push({ id: `${m}-z-${ab}`, mitarbeiterId: m, art: "zusatz", schluessel: FN[(i + 2) % FN.length], wert: 1.5, gueltigAb: ab });
    }
  }
  out.push({ id: "alle-1", art: "zusatz_global", schluessel: FN[0], wert: 0.5, gueltigAb: "2026-01-01" });
  out.push({ id: "alle-2", art: "zusatz_global", schluessel: FN[0], wert: 0.75, gueltigAb: "2026-07-01" });
  if (wild) {   // was die Porte verwirft oder was gleichzieht
    out.push({ id: "", mitarbeiterId: "ma-1", art: "grundlohn", wert: 99, gueltigAb: "2026-07-01" });
    out.push({ mitarbeiterId: "ma-2", art: "fest", schluessel: "kein code", wert: 20, gueltigAb: "2026-03-01" });
    out.push({ mitarbeiterId: "ma-3", art: "grundlohn", wert: "abc", gueltigAb: "2026-03-01" });
    out.push({ mitarbeiterId: "ma-4", art: "grundlohn", wert: 30, gueltigAb: "2026-13-45" });
    out.push({ mitarbeiterId: "ma-5", art: "grundlohn", wert: 31, gueltigAb: "2026-02-01", zurueckgenommen: { am: "2026-02-02" } });
    out.push({ mitarbeiterId: "ma-6", art: "bogus", wert: 1, gueltigAb: "2026-01-01" });
    for (let i = 0; i < 40; i++) out.push({ id: `w-${i}`, mitarbeiterId: `ma-${Math.floor(r() * 86)}`, art: "fest", schluessel: FN[Math.floor(r() * FN.length)], wert: 20 + i, gueltigAb: `2026-0${1 + Math.floor(r() * 9)}-01` });
  }
  return out;
}
const SD = { loehne: { "ma-1": { std: 13 }, "ma-9": { std: 12, zusaetze: { x: 1 } } }, funktionsZusaetze: { a: 1 } };

/** Jede Version zählt, wie oft ihr Feld `art` gelesen wird. */
function zaehlendeListe(l) {
  const z = { n: 0 };
  return [l.map((k) => new Proxy(k, { get(t, p, r) { if (p === "art") z.n += 1; return Reflect.get(t, p, r); } })), z];
}

// Die Lesart von gestern, aus den unveränderten Bausteinen nachgebaut.
function loehneGestern(sd, k, datum) {
  const basis = sd && sd.loehne; const serien = konditionSerien(k);
  if (!serien.length) return basis; if (!konditionTag(datum)) return basis;
  let kopie = null;
  for (const s of serien) {
    if (s.art === "zusatz_global") continue;
    const v = konditionAm(k, s.schluessel, datum); if (!v) continue;
    if (!kopie) kopie = { ...(basis || {}) };
    const z = { ...(kopie[v.mitarbeiterId] || {}) };
    if (v.art === "grundlohn") z.std = v.wert; else if (v.art === "fest") z[v.schluessel] = v.wert; else z.zusaetze = { ...(z.zusaetze || {}), [v.schluessel]: v.wert };
    kopie[v.mitarbeiterId] = z;
  }
  return kopie || basis;
}
function zusaetzeGestern(sd, k, datum) {
  const basis = sd && sd.funktionsZusaetze; const serien = konditionSerien(k).filter((s) => s.art === "zusatz_global");
  if (!serien.length) return basis; if (!konditionTag(datum)) return basis;
  let kopie = null;
  for (const s of serien) { const v = konditionAm(k, s.schluessel, datum); if (!v) continue; if (!kopie) kopie = { ...(basis || {}) }; kopie[v.schluessel] = v.wert; }
  return kopie || basis;
}
function sdGestern(sd, k, datum) {
  if (!sd) return sd;
  const L = loehneGestern(sd, k, datum), Z = zusaetzeGestern(sd, k, datum); const a = {};
  if (L !== sd.loehne) a.loehne = L; if (Z !== sd.funktionsZusaetze) a.funktionsZusaetze = Z;
  return Object.keys(a).length ? { ...sd, ...a } : sd;
}
function satzGestern(sd, k, maId, fn, datum) {
  const h = satzHerkunft(sdGestern(sd, k, datum) || {}, maId, fn);
  const f = konditionAm(k, konditionSchluessel({ mitarbeiterId: maId, art: "fest", schluessel: fn }), datum);
  const g = konditionAm(k, konditionSchluessel({ mitarbeiterId: maId, art: "grundlohn" }), datum);
  const z = konditionAm(k, konditionSchluessel({ mitarbeiterId: maId, art: "zusatz", schluessel: fn }), datum);
  const gl = h.zusatzQuelle === "global" ? konditionAm(k, konditionSchluessel({ art: "zusatz_global", schluessel: fn }), datum) : null;
  const version = h.art === "fest" ? f : (g || z || gl);
  return { ...h, satz: h.art === "kein_satz" ? null : h.satz, quelle: h.art === "kein_satz" ? "kein_satz" : (version ? "kondition" : "stammdaten"),
    version: version || null, gueltigAb: version ? version.gueltigAb : "", tag: konditionTag(datum) };
}

describe("r3638 TEMPO-MAT · Konditionen (Stammdaten)", () => {
  it("① Durchläufe : sdAm und satzAm lesen jede Version höchstens 12×", () => {
    const [l, z] = zaehlendeListe(liste());
    sdAm(SD, l, "2026-08-01");
    const jeSd = z.n / l.length;
    z.n = 0;
    satzAm(SD, l, "ma-7", FN[1], "2026-08-01");
    const jeSatz = z.n / l.length;
    console.log(`[r3638 TEMPO-MAT ①] Lesungen von art je Version: sdAm ${jeSd.toFixed(1)}, satzAm ${jeSatz.toFixed(1)} (n = ${l.length})`);
    expect(jeSd).toBeLessThanOrEqual(12);
    expect(jeSatz).toBeLessThanOrEqual(12);
  }, 300000);

  it("② Zeit : 86 × sdAm (je neuer Stammdaten-Stand) + 86 × satzAm < 1200 ms CPU", async () => {
    const l = liste();
    const { wert } = await unterZeitbankSchloss(() => {
      sdAm(SD, liste({ ma: 3 }), "2026-08-01");   // Aufwärmen
      return cpuMs(() => {
        let n = 0;
        for (let i = 0; i < 86; i++) { sdAm({ ...SD }, l, i % 2 ? "2026-02-01" : "2026-09-15"); n += 1; }
        for (let i = 0; i < 86; i++) { satzAm(SD, l, `ma-${i}`, FN[i % FN.length], "2026-08-01"); n += 1; }
        return n;
      });
    });
    console.log(`[r3638 TEMPO-MAT ②] Konditionen: ${wert.wert} Lesungen in ${wert.ms.toFixed(0)} ms CPU`);
    expect(wert.ms).toBeLessThan(1200);
  }, 600000);

  it("③ Gleichheit : dieselben Antworten wie die Lesart von gestern", () => {
    const l = liste({ ma: 8, wild: true }).map((k) => (k.mitarbeiterId && /^ma-(\d+)$/.test(k.mitarbeiterId) && +k.mitarbeiterId.slice(3) >= 8 ? { ...k, mitarbeiterId: `ma-${+k.mitarbeiterId.slice(3) % 8}` } : k));
    for (const d of ["2025-06-01", "2026-01-01", "2026-03-01", "2026-07", "2026-12-31", "kaputt"]) {
      expect(loehneAm(SD, l, d)).toEqual(loehneGestern(SD, l, d));
      expect(funktionsZusaetzeAm(SD, l, d)).toEqual(zusaetzeGestern(SD, l, d));
      expect(sdAm(SD, l, d)).toEqual(sdGestern(SD, l, d));
      for (let i = 0; i < 8; i += 1) for (const fn of FN) expect(satzAm(SD, l, `ma-${i}`, fn, d)).toEqual(satzGestern(SD, l, `ma-${i}`, fn, d));
    }
    expect(sdAm(SD, [], "2026-08-01")).toBe(SD);
    expect(sdAm(null, l, "2026-08-01")).toBe(null);
    expect(loehneAm(SD, null, "2026-08-01")).toBe(SD.loehne);
  }, 300000);
});
