// ============================================================
//  audit2 métier (10.11.2026) · D3 — LE LOHNBUCH : « MONAT FÜR MONAT »
//  MONTRE LE BRUTTO, ET LES HEURES DE CATÉGORIE SONT DES HEURES.
//
//  ① Le tableau annuel « Monat für Monat » recevait un Brutto DÉJÀ formaté
//     (« 1.350,00 € ») dans une colonne de type « euro » : le formateur
//     n'y lisait plus un nombre et écrivait « — ». Chaque mois de chaque
//     personne sortait donc sans Brutto ni Abzüge.
//  ② `A.katStunden` (Urlaub, Krank, Feiertag, UP) est en HEURES
//     (lohn/logic.js : « heures PAYÉES (h) ») ; le livre le passait à
//     `fmtH`, qui attend des MINUTES : 24 h d'Urlaub se lisaient « 0:24 h ».
//  Données inventées et anonymes.
// ============================================================
import { describe, it, expect } from "vitest";
import { lohnbuch } from "../buecher/lohn.js";

const zeile = (monat, o) => ({ name: "Mia Muster", mitarbeiterId: "m1", count: 10, netMin: 4800, rows: [],
  grund: 1200, zuschlagSum: 150, zuschlaege: {}, abzugPositionen: [], ...o, monat });
const welt = { monate: {
  "2026-10": { rows: [zeile("2026-10", { brutto: 1350, katStunden: 24, katBetrag: 360, abzugPositionen: [{ betrag: 50 }] })] },
  "2026-11": { rows: [zeile("2026-11", { brutto: 1702.5, katStunden: 7.5, katBetrag: 112.5 })] },
}, freigaben: {}, klaerung: [], abschluss: {}, bueroAbschluss: {}, buero: [], mitarbeiter: [{ id: "m1", name: "Mia Muster" }] };
const JAHR = { art: "jahr", von: "2026-01-01", bis: "2026-12-31" };
const NOV = { art: "monat", von: "2026-11-01", bis: "2026-11-30" };
const JETZT = new Date("2026-11-10T10:00:00");
const mia = (buch) => buch.objekte.find((o) => o.art === "mitarbeiter" && o.titel === "Mia Muster");

describe("audit2 D3 — Lohnbuch", () => {
  it("① « Monat für Monat » : Brutto et Abzüge de chaque mois, au centime", () => {
    const { buch } = lohnbuch(welt, { spanne: JAHR, jetzt: JETZT });
    const t = mia(buch).bloecke.find((b) => b.titel === "Monat für Monat");
    const sp = (n) => t.kopf.indexOf(n);
    expect(t.zeilen.map((z) => [z[sp("Monat")], z[sp("Brutto")], z[sp("Abzüge")]])).toEqual([
      ["Oktober 2026", "1.350,00 €", "50,00 €"],
      ["November 2026", "1.702,50 €", "0,00 €"],
    ]);
    expect(buch.warnungen.filter((w) => /Brutto|Abzüge/.test(w)), "plus de colonne d'argent vide").toEqual([]);
    // et la somme des lignes est la Kennzahl du livre
    const k = Object.fromEntries(buch.kennzahlen.map((x) => [x.label, x.wert]));
    expect(k["Brutto"]).toBe("3.052,50 €");
  });

  it("② les heures de catégorie se lisent en heures : 24 h et 7,5 h — plus « 0:24 »", () => {
    const { buch } = lohnbuch(welt, { spanne: JAHR, jetzt: JETZT });
    const t = mia(buch).bloecke.find((b) => b.titel === "Monat für Monat");
    expect(t.zeilen.map((z) => z[t.kopf.indexOf("Kategorien")])).toEqual(["24 h", "7,5 h"]);
    const monat = lohnbuch(welt, { spanne: NOV, jetzt: JETZT }).buch;
    const posten = mia(monat).bloecke.find((b) => /^November 2026 — /.test(b.titel));
    const wert = Object.fromEntries(posten.zeilen);
    expect(wert["Kategorien (Urlaub, Krank, Feiertag, UP)"]).toBe("7,5 h");
    expect(wert["Stunden (Einsätze)"], "les minutes restent des minutes").toBe("80:00 h");
  });

  it("③ sans droit aux montants, aucune colonne d'argent n'apparaît (inchangé)", () => {
    const { buch } = lohnbuch(welt, { spanne: JAHR, jetzt: JETZT, mitBetraegen: false });
    const t = mia(buch).bloecke.find((b) => b.titel === "Monat für Monat");
    expect(t.kopf).not.toContain("Brutto");
    expect(JSON.stringify(mia(buch))).not.toMatch(/\d,\d{2}\s?€/);
  });
});
