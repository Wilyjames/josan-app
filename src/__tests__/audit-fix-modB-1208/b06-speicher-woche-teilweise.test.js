// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B06 — SPEICHER « Dateien freigeben » (JE
//  WOCHE) : EIN FEHLER MITTEN IN DER SCHLEIFE.
//  `freigebenWoche` löschte die Binärdateien nacheinander und markierte
//  ERST DANACH alle LN der Woche. Fiel die dritte Löschung, waren zwei
//  Dateien fort, aber KEIN LN markiert : beide zeigten weiter « hochgeladen »
//  auf eine Datei, die es nicht mehr gibt — derselbe Fehler, den
//  A3-app-T6-03 für « Alle empfangenen Uploads löschen » schon behoben hatte
//  (speicherAlle.js). Jetzt geht die Woche denselben Weg.
//  ROT auf c7856fce90 : `lnWocheFreigeben` fehlt, SpeicherView ruft die
//  Schleife selbst.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import * as S from "../../modules/dateien/speicherAlle.js";

const list = [
  { k: "2026-W49|0", rec: { fileId: "f1" } },
  { k: "2026-W49|1", rec: { fileId: "f2" } },
  { k: "2026-W49|2", rec: { fileId: "f3" } },
];
const garde = { entfernen: ["f1", "f2", "f3"], behalten: [] };

describe("B06 · die Woche markiert genau, was fort ist", () => {
  it("dritte Löschung scheitert → die zwei gelöschten LN werden markiert, der dritte nicht", async () => {
    const weg = [];
    const r = await S.lnWocheFreigeben({ garde, list, entfernen: async (id) => { if (id === "f3") throw new Error("Netz"); weg.push(id); } });
    expect(weg).toEqual(["f1", "f2"]);
    expect(r.lnFrei).toEqual(["2026-W49|0", "2026-W49|1"]);
    expect(r.fehler).toBeTruthy();
  });
  it("alles gut → alle markiert, kein Fehler", async () => {
    const r = await S.lnWocheFreigeben({ garde, list, entfernen: async () => {} });
    expect(r.lnFrei).toEqual(list.map((x) => x.k));
    expect(r.fehler).toBeNull();
  });
  it("SpeicherView geht über lnWocheFreigeben (keine eigene Schleife mehr)", () => {
    const s = readFileSync("src/modules/dateien/SpeicherView.jsx", "utf8");
    const woche = s.slice(s.indexOf("const freigebenWoche"), s.indexOf("const freigebenAU"));
    expect(woche).toContain("lnWocheFreigeben(");
    expect(woche).not.toMatch(/for\(const id of lnFreigabeDateien/);
  });
  it("B07 · « Größen messen » : ein Lesefehler wird gesagt (kein stilles Ende)", () => {
    const s = readFileSync("src/modules/dateien/SpeicherView.jsx", "utf8");
    const messen = s.slice(s.indexOf("const messen"), s.indexOf("const fmtB"));
    expect(messen).toMatch(/catch\(e\)\{toast\(/);
  });
});
