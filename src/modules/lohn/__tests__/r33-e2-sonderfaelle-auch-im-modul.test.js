// ============================================================
//  R3.3 · Etappe 2 · Befund 2 (27.10.2026) — die Sonderfall-Karte des
//  8-h-Planchers galt nur, wenn vorher der Legacy-Schirm Lohn-Monat (App.jsx)
//  offen war.
//
//  Nur dort lief useLohnSonderfaelle, das die Karte liest und den Modul-
//  Schalter setLohnSonderfaelle setzt. Das Modul Lohn (automatisch) —
//  Lohn-Monat, Verlauf, Büro, Abzüge, Nachweis und der DATEV-Export, der aus
//  dem Lohn-Monat des Moduls schreibt — rief berechneLohnMonat ohne Karte:
//  Schalter leer → kein Sonderfall → an einem Sonderfall-Tag wurde auf 8 h
//  aufgestockt und so ausgezahlt.
//
//  Ohne jsdom im Repo (siehe agenten-konf2-S08) : der Rechenweg wird an der
//  Pforte geprüft, die Verdrahtung an der Quelle.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { mindestJeTag, lohnSonderfallKey, setLohnSonderfaelle } from "../logic.js";

const TAG = "2026-11-03";
const ROWS = [{ date: TAG, L: { netMin: 300, rate: 15 } }];
const KARTE = { [lohnSonderfallKey("Zoe Zander", TAG)]: { grund: "Regen", von: "Lohnbüro" } };
const LB = readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
const BUERO = readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
const ABZ = readFileSync("src/modules/lohn/components/LohnabzuegeTab.jsx", "utf8");
const NW = readFileSync("src/modules/lohn/components/NachweisTab.jsx", "utf8");
const aufrufe = (t, fn) => t.split(fn + "(").slice(1).map((s) => s.slice(0, s.indexOf("})") + 2));

describe("R3.3 E2 · der Sonderfall gilt im Modul Lohn", () => {
  it("die Pforte: ohne Karte und mit leerem Schalter wird ein Sonderfall-Tag aufgestockt", () => {
    setLohnSonderfaelle(null);
    expect(mindestJeTag(ROWS, { name: "Zoe Zander" }).eur).toBe(45);                         // der Fehler
    expect(mindestJeTag(ROWS, { name: "Zoe Zander", sonderfaelle: KARTE })).toMatchObject({ eur: 0, sonder: 1 });
  });

  it("LohnBereich liest die Karte selbst und reicht sie an alle Reiter", () => {
    expect(LB).toContain("const sfall = useLohnSonderfaelle(); const sonderfaelle = sfall.karte ?? undefined;");
    expect(LB).toMatch(/const gemein = \{[^}]*\n[^}]*befund, sonderfaelle, /);
    expect(LB).toContain("<NachweisTab einsaetze={einsaetze} sd={sd} ist={ist} toast={toast} suche={suche} befund={befund} sonderfaelle={sonderfaelle}");   // P7-LOHN (23.12.2026) : `lohnRegeln` suit, la carte des Sonderfälle reste passée
    expect(LB).toMatch(/<LohnabzuegeTab[^>]*sonderfaelle=\{sonderfaelle\} \/>/);
  });

  it("jede Monatsrechnung des Moduls bekommt die Karte (Lohn-Monat, Vormonate, Büro, Abzüge, Verlauf)", () => {
    const alle = [...aufrufe(LB, "berechneLohnMonat"), ...aufrufe(BUERO, "berechneLohnMonat"), ...aufrufe(ABZ, "berechneLohnMonat")];
    expect(alle.length).toBe(5);
    for (const a of alle) expect(a, a).toMatch(/\bsonderfaelle\b/);
    const verlauf = aufrufe(LB, "maVerlauf");
    expect(verlauf.length).toBe(1);
    expect(verlauf[0]).toMatch(/\bsonderfaelle\b/);
  });

  it("der Nachweis rechnet neu, sobald die Karte geladen ist (er liest den Schalter)", () => {
    expect(NW).toMatch(/nurBuero, quellen, sonderfaelle\]\);/);
  });
});
