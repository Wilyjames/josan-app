// V2 · C2-ZYKLUS-PUR (lot I32, 19.12.2026) — propagation/wirkungRegeln.js = ausfuehrung/wirkung.js, MÊME SORTIE À L'OCTET.
// ausfuehrung/wirkung.js (moteur aktiviert) n'est PAS modifié : on compare les deux sorties (JSON.stringify) sur les cas du
// tableau 14.7 et sur 2 000 opérations tirées au hasard (graine fixe), plus NIVEAUX et NIVEAU_TEXT. Et zyklus.js n'importe
// plus que ce voisin (règle 1b.4 « calculer n'exécute pas »). Le voisin est pur (reinheit). UTC ET Europe/Berlin.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as original from "../../ausfuehrung/wirkung.js";
import * as kopie from "../wirkungRegeln.js";
import { markenAusSpuren } from "../zyklus.js";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { dossierBereit } from "../../ausfuehrung/__tests__/_bank.js";
import { antwortEmpfangen } from "../../dossier/entscheidung.js";

const json = (x) => JSON.stringify(x);
function zufall(seed) { let x = seed >>> 0; return () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; }; }
const wahl = (r, l) => l[Math.floor(r() * l.length)];
const STATUS = ["gesendet", "bestaetigt", "abgelehnt", "offen", undefined, null, ""];

function zufallsFall(r) {
  const op = r() < 0.08 ? wahl(r, [null, undefined, {}, { antworten: [] }]) : {
    status: wahl(r, STATUS),
    antworten: r() < 0.05 ? undefined : Array.from({ length: Math.floor(r() * 4) }, () => ({ status: wahl(r, STATUS) })),
  };
  const relesen = r() < 0.1 ? undefined : {
    antwort: wahl(r, [true, false, undefined, 1, 0, "ja"]),
    ergebnis: wahl(r, [true, false, null, undefined, "true", 1]),
    gewinn: wahl(r, [undefined, null, 0, 12.5, 300, "x"]),
    zeit: wahl(r, [undefined, "2026-12-19T15:40:00Z"]),
  };
  return [op, relesen];
}

describe("concept 12.3 · 14.7 · wirkungRegeln.js = ausfuehrung/wirkung.js (même sortie)", () => {
  it("NIVEAUX et NIVEAU_TEXT identiques à l'octet, figés", () => {
    expect(json(kopie.NIVEAUX)).toBe(json(original.NIVEAUX));
    expect(json(kopie.NIVEAU_TEXT)).toBe(json(original.NIVEAU_TEXT));
    expect(Object.isFrozen(kopie.NIVEAUX) && Object.isFrozen(kopie.NIVEAU_TEXT)).toBe(true);
  });

  it("cas réels du tableau 14.7 : les cinq niveaux, gain seulement au résultat vérifié", () => {
    const g = { status: "bestaetigt", antworten: [{ status: "gesendet" }] };
    const faelle = [
      [null, {}], [{ antworten: [] }, {}], [{ status: "offen", antworten: [{ status: "gesendet" }] }, {}],
      [g, {}], [g, { antwort: true }], [g, { antwort: true, ergebnis: false }], [g, { antwort: true, ergebnis: null }],
      [g, { antwort: true, ergebnis: true, gewinn: 300 }], [g, { antwort: true, ergebnis: true }],
      [{ status: "bestaetigt", antworten: [{ status: "bestaetigt" }] }, { antwort: true, ergebnis: true, gewinn: 0 }],
    ];
    const niveaux = faelle.map(([op, rl]) => {
      const a = original.aktionUndErgebnis(op, rl), b = kopie.aktionUndErgebnis(op, rl);
      expect(json(b)).toBe(json(a));
      return b.niveau;
    });
    expect(new Set(niveaux)).toEqual(new Set(original.NIVEAUX));
    // sans second argument (défaut relesen = {})
    expect(json(kopie.aktionUndErgebnis(g))).toBe(json(original.aktionUndErgebnis(g)));
  });

  it("opérations réelles d'un dossier (banc d'ausfuehrung _bank.js), avant et après chaque réponse : même sortie", () => {
    const RELESEN = [undefined, {}, { antwort: true }, { antwort: true, ergebnis: false }, { antwort: true, ergebnis: true, gewinn: 480 }];
    let d = dossierBereit();
    let n = 0;
    const vergleichen = () => { for (const o of d.operationen) for (const rl of RELESEN) { expect(json(kopie.aktionUndErgebnis(o, rl))).toBe(json(original.aktionUndErgebnis(o, rl))); n++; } };
    vergleichen();
    for (const o of d.operationen) {
      for (const status of ["gesendet", "bestaetigt"]) {
        d = antwortEmpfangen(d, { schluessel: o.schluessel, status, antwortId: `${o.schluessel}:${status}` }).dossier;
        vergleichen();
      }
    }
    expect(n).toBeGreaterThan(0);
  });

  it("2 000 opérations tirées au hasard (graines 1219, 42, 7) : même sortie, même exception le cas échéant", () => {
    for (const seed of [1219, 42, 7]) {
      const r = zufall(seed);
      for (let i = 0; i < 2000; i++) {
        const [op, rl] = zufallsFall(r);
        let a, b;
        try { a = json(original.aktionUndErgebnis(op, rl)); } catch (e) { a = `THROW:${e.constructor.name}`; }
        try { b = json(kopie.aktionUndErgebnis(op, rl)); } catch (e) { b = `THROW:${e.constructor.name}`; }
        expect(b).toBe(a);
      }
    }
  });

  it("zyklus.markenAusSpuren rend la même chose qu'avec l'échelle d'ausfuehrung (rang identique)", () => {
    const g = { status: "bestaetigt", antworten: [{ status: "gesendet" }] };
    const dossiers = [{ id: "d1", reagieren: ["disposition"] }, { id: "d2", reagieren: ["bauleitung"] }, { id: "d3", reagieren: ["buero"], geld: true }];
    const spuren = [{ dossierId: "d1", op: g, relesen: { antwort: true, ergebnis: true } }, { dossierId: "d2", op: g }, { dossierId: "d3", op: g }];
    const r = markenAusSpuren({ "d2|bauleitung": { gelesen: true } }, dossiers, spuren);
    expect(r.abgeleitet).toEqual([
      { schluessel: "d1|disposition", art: "ausgefuehrt", niveau: "ergebnis_geprueft" },
      { schluessel: "d1|disposition", art: "ergebnisGeprueft", niveau: "ergebnis_geprueft" },
      { schluessel: "d2|bauleitung", art: "ausgefuehrt", niveau: "attestiert" },
    ]);
    for (const n of original.NIVEAUX) expect(kopie.NIVEAUX.indexOf(n)).toBe(original.NIVEAUX.indexOf(n));
  });

  it("règle 1b.4 : zyklus.js n'importe que le voisin, le voisin n'importe rien et reste pur", () => {
    const ZYK = readFileSync(resolve(__dirname, "../zyklus.js"), "utf8");
    const imp = [...ZYK.matchAll(/from\s*["']([^"']+)["']/g)].map((m) => m[1]);
    expect(imp).toEqual(["./wirkungRegeln.js"]);
    const VOI = readFileSync(resolve(__dirname, "../wirkungRegeln.js"), "utf8");
    expect(/\bimport\b|\bfetch\s*\(|supabase|localStorage|sessionStorage|indexedDB/.test(VOI.replace(/^\s*\/\/.*$/gm, ""))).toBe(false);
    const rz = reinheit(resolve(__dirname, "../zyklus.js"));
    expect(rz.verboten).toEqual([]);
    expect(rz.dateien.some((d) => /\/ausfuehrung\//.test(d))).toBe(false);
  });
});
