// ============================================================
//  AUDIT 3 (M1.a3-lib, groupe g4) — dispoImport.js, la fusion d'un réimport.
//
//  Geste : la Disposition importe le classeur de la Dispo (Wochenplan →
//  Excel-Import → aperçu « Dispo-Import » → Übernehmen). App.jsx `dispoSchreiben`
//  appelle `dispoZusammenfuehren(semaineMaison, semaineImportée)` puis
//  `unpackWeek(packWeek(...))` — exactement la chaîne rejouée ici.
//
//  L'aperçu promet : « Kein Doppel gefunden — erneutes Einlesen vervielfacht
//  nichts. » Ces bancs décrivent l'ATTENDU : une personne n'est qu'une fois
//  par Kasten et par jour après un réimport. ROUGES aujourd'hui.
//
//  Monde inventé : aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import { dispoLesen, dispoZusammenfuehren } from "../../../lib/dispoImport.js";
import { emptyBlock, packWeek, unpackWeek, weekEinsaetze } from "../../../lib/woche.js";

function zelle(col, r) { let s = "", n = col; while (n > 0) { const x = (n - 1) % 26; s = String.fromCharCode(65 + x) + s; n = Math.floor((n - 1) / 26); } return s + r; }
const BLATT = "21.09.26-27.09.26";
const FENSTER = { von: "2026-09-21", bis: "2026-09-27" };
/** Un classeur de la Dispo : ligne 1 = dates, ligne 3 = la même Baustelle lundi et mardi. */
function klasseur(inhalt) {
  const ws = {};
  [1, 7, 13, 19, 25, 31, 37].forEach((b, d) => {
    ws[zelle(b, 1)] = { v: new Date(2026, 8, 21 + d), t: "d" };
    ws[zelle(b + 4, 1)] = { v: "Gemeldet als" };
    ws[zelle(b + 5, 1)] = { v: "Abgerechnet als" };
  });
  const titel = { A3: "Baustelle Nord", B3: "LN", C3: "LO", D3: "RE", E3: "07:00 - 16:00", F3: "Kunde A123456",
    G3: "Baustelle Nord", H3: "LN", I3: "LO", J3: "RE", K3: "07:00 - 16:00", L3: "Kunde A123456" };
  for (const [k, v] of Object.entries({ ...titel, ...inhalt })) ws[k] = { v };
  ws["!ref"] = "A1:AP30";
  return { SheetNames: [BLATT], Sheets: { [BLATT]: ws } };
}
const lesen = (inhalt) => dispoLesen(klasseur(inhalt), FENSTER).wochen[0].week;
/** Ce que fait `dispoSchreiben` (App.jsx) : fusion, puis aller-retour du stockage. */
const schreiben = (haus, importiert) => unpackWeek(packWeek(dispoZusammenfuehren(haus, importiert)));
/** Combien de fois `name` est planifié dans le Kasten 0 le jour `d`. */
const wieOft = (week, name, d) => week.blocks[0].pers.filter((p) => {
  const x = p.perDay[d] || {};
  return x.gemeldet === name || x.abgerechnet === name;
}).length;

// Lundi (A..F) et mardi (G..L) : deux SA.
const V1 = {
  A4: "SA", E4: "Alfa Testkraft", F4: "Alfa Testkraft", A5: "SA", E5: "Beta Testkraft", F5: "Beta Testkraft",
  G4: "SA", K4: "Alfa Testkraft", L4: "Alfa Testkraft", G5: "SA", K5: "Beta Testkraft", L5: "Beta Testkraft",
};
// La Dispo ajoute UN SIPO en tête du mardi, et ne change rien d'autre.
const V2 = {
  A4: "SA", E4: "Alfa Testkraft", F4: "Alfa Testkraft", A5: "SA", E5: "Beta Testkraft", F5: "Beta Testkraft",
  G4: "SIPO", K4: "Gamma Testkraft", L4: "Gamma Testkraft",
  G5: "SA", K5: "Alfa Testkraft", L5: "Alfa Testkraft", G6: "SA", K6: "Beta Testkraft", L6: "Beta Testkraft",
};

describe("g4 · dispoImport — un réimport ne double personne", () => {
  it("① la Dispo ajoute une personne le mardi : lundi et mardi gardent chacun UNE fois Alfa et Beta", () => {
    const haus = schreiben(null, lesen(V1));
    expect(wieOft(haus, "Alfa Testkraft", 0)).toBe(1);           // contrôle : premier import juste
    const nach = schreiben(haus, lesen(V2));
    expect(wieOft(nach, "Gamma Testkraft", 1)).toBe(1);            // la nouveauté entre
    expect(wieOft(nach, "Alfa Testkraft", 0), "Alfa lundi").toBe(1);
    expect(wieOft(nach, "Beta Testkraft", 0), "Beta lundi").toBe(1);
    expect(wieOft(nach, "Alfa Testkraft", 1), "Alfa mardi").toBe(1);
    expect(wieOft(nach, "Beta Testkraft", 1), "Beta mardi").toBe(1);
  });

  it("② la paie : les Einsätze d'Alfa restent deux (lundi + mardi), pas quatre", () => {
    const haus = schreiben(null, lesen(V1));
    const nach = schreiben(haus, lesen(V2));
    const anton = (w) => weekEinsaetze(w).filter((e) => e.name === "Alfa Testkraft").length;
    expect(anton(haus)).toBe(2);
    expect(anton(nach)).toBe(2);
  });

  it("③ une correction humaine (mardi : Alfa → Delta) n'est pas défaite par le réimport du même classeur", () => {
    const V = { A4: "SA", E4: "Alfa Testkraft", F4: "Alfa Testkraft", G4: "SA", K4: "Alfa Testkraft", L4: "Alfa Testkraft" };
    const haus = schreiben(null, lesen(V));
    Object.assign(haus.blocks[0].pers[0].perDay[1], { gemeldet: "Delta Testkraft", abgerechnet: "Delta Testkraft" });
    const nach = schreiben(haus, lesen(V));
    expect(wieOft(nach, "Delta Testkraft", 1)).toBe(1);
    expect(wieOft(nach, "Alfa Testkraft", 1), "Alfa revient le mardi").toBe(0);
    expect(wieOft(nach, "Alfa Testkraft", 0), "Alfa lundi doublé").toBe(1);
  });

  it("④ un doublon que l'aperçu signale (« Doppelt ») n'est pas écrit deux fois", () => {
    const V = { A4: "SA", E4: "Alfa Testkraft", F4: "Alfa Testkraft", A6: "SA", E6: "Alfa Testkraft", F6: "Alfa Testkraft" };
    const r = dispoLesen(klasseur(V), FENSTER);
    expect(r.statistik.duplikate).toBeGreaterThan(0);          // l'aperçu le dit
    const nach = schreiben(null, r.wochen[0].week);
    expect(wieOft(nach, "Alfa Testkraft", 0)).toBe(1);
  });
  it("⑤ (relecture s-lib37 ①) une personne importée SANS fonction n'est pas absorbée par une place sans fonction de la maison", () => {
    const woche = (name) => {
      const b = emptyBlock();
      for (let d = 0; d < 7; d++) b.titles[d] = "Baustelle Nord";
      b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: "", gemeldet: d === 0 ? name : "", abgerechnet: "", auto: "" })) }];
      return { tag: "21.09-27.09.26", monday: new Date("2026-09-21T00:00:00.000Z").toISOString(), blocks: [b] };
    };
    const nach = dispoZusammenfuehren(woche("Alfa Testkraft"), woche("Beta Testkraft"));
    expect(wieOft(nach, "Alfa Testkraft", 0)).toBe(1);
    expect(wieOft(nach, "Beta Testkraft", 0), "Beta entre").toBe(1);
  });
});
