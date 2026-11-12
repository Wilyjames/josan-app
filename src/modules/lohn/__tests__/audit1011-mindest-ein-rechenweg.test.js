// ============================================================
//  AUDIT 10.11.2026 · LOHN B1 (BLOQUANT) — LE PLANCHER 8 H, UN SEUL CALCUL.
//  Mesuré (audit t3.mjs, p31.cjs) : un jour ≥ 09.11 de 4 h en Büro 999, en
//  Ausfall bezahlt ou en Minijob → Lohn-Monat 0 € d'Aufstockung, mais
//  Mitarbeiter-Verlauf / Monats-Detail / PDF legacy +80 € (ou +60 €).
//  Cause : ces surfaces passaient `{ date, L }` (sans statut ni fonction) et
//  oubliaient `sd`. Ce banc est ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, netMinutes, lohnVoll } from "../../../lib/lohn.js";
import { karteOder } from "../../zeitbefund/leser.js";
import { berechneLohnMonat, maMonatDetail, maVerlauf, mindestJeTag, mindestZeile, mindestZeileIstAusfall } from "../logic.js";

const sd = normSd({ mitarbeiter: [{ id: "a", name: "Anna Voll", vertrag: "vollzeit_168" }, { id: "b", name: "Bert Mini", vertrag: "geringfuegig_36" }],
  loehne: { a: { std: 20 }, b: { std: 15 } } });
let n = 0;
const E = (name, iso, von, bis, funktion = "100 SI", extra = {}) => { const d = new Date(iso + "T00:00:00");
  return { id: "e" + (n++), name, date: d, von, bis, uhrzeit: von + "-" + bis, net: netMinutes(von, bis, d, von + "-" + bis), funktion, status: "", baustelle: "B1", ...extra }; };
const K = { nurBestaetigt: false, rundung: "none" };
const monat = "2026-11";
const drei = (name, es, ist = {}) => {
  const lm = (berechneLohnMonat({ einsaetze: es, sd, konfig: K, monat, ist }).rows[0] || {}).mindest || 0;
  const ver = (maVerlauf({ einsaetze: es, sd, konfig: K, ist, name, periode: "monat" }).rows || []).reduce((s, r) => s + (+r.mindest || 0), 0);
  const det = mindestJeTag(maMonatDetail({ einsaetze: es, sd, konfig: K, ist, name, monat }), { name, sd }).eur;
  const bef = karteOder(null, { ist });   // comme l'App : `bef.istFuer(e)`
  const pdf = mindestJeTag(es.map((e) => mindestZeile(e, lohnVoll(sd, e, e.date, bef.istFuer(e)), bef.istFuer(e))), { name, sd }).eur;
  return { lm, ver, det, pdf };
};

describe("Lohn B1 · Verlauf, Monats-Detail et Lohnabrechnung disent le plancher du Lohn-Monat", () => {
  it("① Büro 999, 4 h le 11.11 : aucun plancher, nulle part", () => {
    expect(drei("Anna Voll", [E("Anna Voll", "2026-11-11", "08:00", "12:00", "999 Büro")])).toEqual({ lm: 0, ver: 0, det: 0, pdf: 0 });
  });
  it("② Ausfall bezahlt, 4 h : aucun plancher, nulle part", () => {
    expect(drei("Anna Voll", [E("Anna Voll", "2026-11-11", "08:00", "12:00", "100 SI", { status: "Ausfallschicht bezahlt" })])).toEqual({ lm: 0, ver: 0, det: 0, pdf: 0 });
  });
  it("③ Minijob (T47 d) : chantier 4 h → le MÊME plancher partout (60 €) ; Büro 999 4 h → aucun plancher, nulle part", () => {
    expect(drei("Bert Mini", [E("Bert Mini", "2026-11-11", "08:00", "12:00")])).toEqual({ lm: 60, ver: 60, det: 60, pdf: 60 });
    expect(drei("Bert Mini", [E("Bert Mini", "2026-11-11", "08:00", "12:00", "999 Büro")])).toEqual({ lm: 0, ver: 0, det: 0, pdf: 0 });
  });
  it("④ décompte du Lohn-Manager (rmh0 L2) : la valeur est finale partout", () => {
    const e = E("Anna Voll", "2026-11-11", "08:00", "12:00");
    const ist = { [e.id]: { abrechnung: { minuten: 240, kategorie: "gearbeitet", text: "x", ts: "2026-11-11T20:00:00Z" } } };
    const r = drei("Anna Voll", [e], ist);
    expect(r.ver).toBe(r.lm); expect(r.det).toBe(r.lm); expect(r.pdf).toBe(r.lm);
  });
  it("⑤ la référence : Baustelle 4 h → le MÊME plancher partout (80 €)", () => {
    const r = drei("Anna Voll", [E("Anna Voll", "2026-11-11", "08:00", "12:00")]);
    expect(r.lm).toBeGreaterThan(0);
    expect(r).toEqual({ lm: r.lm, ver: r.lm, det: r.lm, pdf: r.lm });
  });
  it("⑥ `L.ausfallBezahlt` (lohnEinsatz) suffit à dire Ausfall", () => {
    expect(mindestZeileIstAusfall({ date: "2026-11-11", L: { ausfallBezahlt: true, netMin: 240 } })).toBe(true);
  });
  it("⑦ les surfaces legacy passent la ligne entière et `sd`", () => {
    const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    expect(APP).not.toMatch(/mindestJeTag\([^)]*\(\{date:e\.date,L/);
    expect(APP.match(/mindestJeTag\(/g).length).toBe((APP.match(/mindestJeTag\([\s\S]{0,200}?sd\}\)/g) || []).length);
    const LB = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(LB).not.toMatch(/mindestJeTag\(detail\.map/);
  });
});
