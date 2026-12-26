// ============================================================
//  AUDIT 10.11.2026 · LOHN M1 — le Nachweis et l'AZK comptaient les Schichten
//  que le Lohn-Monat ne paie pas. Mesuré : Dorian, Lohn-Monat 5 Einsätze
//  42:27 h ; Nachweis 9 lignes 72,45 h ; AZK-Entscheid « Ist 72,45 h ».
//  Le Nachweis promet : « nicht bestätigt: erscheint hier nie ».
//  Même porte que le Lohn-Monat (`zaehltMit`). ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { lohnZaehltMarkiert, lohnMonatKonfig } from "../lohnMonatQuelle.js";

const NAME = "P-A1011-NACHWEIS";
const MONTAG = new Date("2026-11-09T00:00:00");
const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }], loehne: { m1: { std: 18 } } });
const schicht = (tag, id) => ({ id, name: NAME, monday: MONTAG, tag, date: new Date(2026, 10, 9 + tag), funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "BS", uhrzeit: "07:00-15:00", wirk: statusWirkung(""), status: "" });
// 09.11 confirmée ; 10.11 non confirmée ; 12.11 confirmée mais À VENIR (aujourd'hui : 10.11)
const E = [schicht(0, "e0"), schicht(1, "e1"), schicht(3, "e3")];
const statusMap = new Map([["e0", { st: "bestaetigt" }], ["e1", { st: "offen" }], ["e3", { st: "bestaetigt" }]]);
const K = lohnMonatKonfig({ nurBestaetigt: true }, "2026-11-10");

describe("Lohn M1 · le Stundenzettel et l'AZK lisent la porte du Lohn-Monat", () => {
  it("① la marque : seule la Schicht payée par le Lohn-Monat reste comptée", () => {
    const m = lohnZaehltMarkiert(E, K, statusMap);
    expect(m.map((e) => !!e.lohnZaehltNicht)).toEqual([false, true, true]);
    expect(m.length, "rien n'est retiré de la liste").toBe(3);
  });
  it("② le Nachweis n'imprime ni la non confirmée ni la future — 7,5 h, pas 22,5 h", () => {
    const n = nachweisMonat({ monat: "2026-11", name: NAME, sd: SD, einsaetze: lohnZaehltMarkiert(E, K, statusMap) });
    expect(n.zeilen.filter((z) => z.datum || z.tag).length).toBe(1);
    const ist = n.zeilen.reduce((s, z) => s + (+z.std || 0), 0);
    expect(ist).toBe(7.5);
  });
  it("③ sans Konfig (lecture en cours) : la liste passe telle quelle", () => {
    expect(lohnZaehltMarkiert(E, null, statusMap)).toBe(E);
  });
  it("④ les écrans (Lohn-Bereich, sous-vue de l'App) donnent la liste marquée à Nachweis, AZK et Lohn-Monat", () => {
    const LB = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(LB).toMatch(/const einsaetze = useMemo\(\(\) => \(kf\.laedt \? einsaetzeRoh : lohnZaehltMarkiert\(einsaetzeRoh, kfg, statusMap\)\)/);
    const Q = readFileSync(new URL("../lohnMonatQuelle.js", import.meta.url), "utf8");
    expect(Q).toMatch(/const einsaetzeRoh = useMemo\(\(\) => lohnEinsaetzeAus\(data, durch\), \[data, durch\]\);/);   // 26.12 (JUMEAU-2) : + le constat de Durchführung, sinon le mois ouvert restait sur l ancien
    expect(Q).toMatch(/const einsaetze = useMemo\(\(\) => \(kf\.laedt \? einsaetzeRoh : lohnZaehltMarkiert\(einsaetzeRoh, konfig, statusMap\)\)/);
  });
});
