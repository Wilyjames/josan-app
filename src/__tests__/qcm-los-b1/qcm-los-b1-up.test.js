// ============================================================
//  QCM B3 + W1I.5 (Inhaber, 30.10.2026) — ausgelagert aus LOS-B1.
//   B3  « un mitarbeiter qui va au schulung est payer que s il est vollzeit »
//       → Standard der Grille Absenzen × Lohn : UP nur Vollzeit (einstellbar).
//   W1I.5  Schulungstage ins AZK nur, wenn bezahlt.
//  ROUGE AVANT (feat/qcm-los-b1 @ ed7a3cc1f) : UP für alle bezahlt und im AZK.
//  B-05 (K1E-16, 31.10.2026) : die Regel gilt ab dem Stichtag `sd.upRegelAb`
//  (Standard 01.11.2026) — die Fälle mit Datum spielen darum im November ;
//  vor dem Stichtag : b05-up-regel-stichtag.test.js.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { absenzBezahlt } from "../../lib/vertrag.js";
import { kategorienLohn } from "../../lib/lohn.js";
import { nachweisMonat } from "../../modules/lohn/nachweis.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");
const SD = (vertrag) => ({
  mitarbeiter: [{ id: "m1", name: "Anna Muster", vertrag }],
  loehne: { m1: 20 }, grundlohn: { m1: 20 },
});

describe("QCM B3 · Schulung (UP) nur bei Vollzeit bezahlt — Standard, einstellbar", () => {
  it("Standard: Vollzeit bezahlt, Teilzeit/Minijob nicht", () => {
    expect(absenzBezahlt({}, { vertrag: "vollzeit_168" }, "up")).toBe(true);
    expect(absenzBezahlt({}, { vertrag: "teilzeit_80" }, "up")).toBe(false);
    expect(absenzBezahlt({}, { vertrag: "geringfuegig_36" }, "up")).toBe(false);
  });
  it("die Grille bleibt einstellbar: eine gesetzte Zelle gewinnt", () => {
    const sd = { absenzRegeln: { teilzeit_80: { up: true }, vollzeit_168: { up: false } } };
    expect(absenzBezahlt(sd, { vertrag: "teilzeit_80" }, "up")).toBe(true);
    expect(absenzBezahlt(sd, { vertrag: "vollzeit_168" }, "up")).toBe(false);
  });
  it("Lohn: 8 h UP bringen bei Teilzeit 0 €, bei Vollzeit Geld", () => {
    const k = [{ kuerzel: "UP", stunden: 8, datum: "2026-11-05" }];
    const tz = kategorienLohn(SD("teilzeit_80"), { id: "m1", name: "Anna Muster", vertrag: "teilzeit_80" }, k);
    const vz = kategorienLohn(SD("vollzeit_168"), { id: "m1", name: "Anna Muster", vertrag: "vollzeit_168" }, k);
    expect(tz.betrag).toBe(0);
    expect(tz.je.up.bezahlt).toBe(false);
    expect(vz.je.up.bezahlt).toBe(true);
  });
  it("der Hinweis der Grille nennt die neue Regel", () => {
    expect(lies("src/modules/lohn/components/LohnBereich.jsx"))
      .toContain("Krank und UP (Schulung) werden NUR bei Vollzeit bezahlt; Urlaub, Feiertag und Büro immer.");
  });
});

describe("QCM W1I.5 · Schulungstage ins AZK nur, wenn bezahlt", () => {
  const nw = (vertrag) => nachweisMonat({ monat: "2026-11", name: "Anna Muster", sd: SD(vertrag),
    kategorien: [{ kuerzel: "UP", stunden: 8, datum: "2026-11-05" }, { kuerzel: "Krank", stunden: 8, datum: "2026-11-06" }] });
  it("Teilzeit: UP nicht im AZK-Ist, Krank (unbezahlt, dokumentiert) bleibt wie bisher", () => {
    expect(nw("teilzeit_80").azk.ist).toBe(8);
  });
  it("Vollzeit: UP bezahlt, also gutgeschrieben", () => {
    expect(nw("vollzeit_168").azk.ist).toBe(16);
  });
});

