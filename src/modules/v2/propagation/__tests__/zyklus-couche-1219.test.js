// V2 · correctif C2-COUCHES-LOOKBEHIND (compte 2, 19.12.2026) — règle de couche 16.1 §1b ④⑤ : propagation/zyklus.js
// n'importe plus ausfuehrung/. NIVEAUX, NIVEAU_TEXT, aktionUndErgebnis vivent dans kern/vertrag.js ; wirkung.js les
// ré-exporte (via dossier/aktionNiveau.js). Banc « même sortie » : valeurs relevées sur wirkung.js AVANT le déplacement
// (tête 88ae62f970), comparées à wirkung.js, kern/vertrag.js et kern/index.js APRÈS.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import * as wirkung from "../../ausfuehrung/wirkung.js";
import * as vertrag from "../../kern/vertrag.js";
import * as kern from "../../kern/index.js";
import * as bruecke from "../../dossier/aktionNiveau.js";

const V2 = resolve(__dirname, "../..");
const G = (n, t, g = null) => ({ niveau: n, text: t, gewinn: g });
const KA = G("keine_ausfuehrung", "Keine Ausführung belegt");
const FAELLE = [
  [null, undefined, KA],
  [{ antworten: [] }, {}, KA],
  [{ antworten: [{ status: "offen" }], status: "bestaetigt" }, { antwort: true, ergebnis: true }, KA],
  [{ antworten: [{ status: "gesendet" }], status: "offen" }, {}, G("angefragt", "Angefragt")],
  [{ antworten: [{ status: "bestaetigt" }], status: "bestaetigt" }, {}, G("attestiert", "Vom Modul bestätigt")],
  [{ antworten: [{ status: "gesendet" }], status: "bestaetigt" }, { antwort: true }, G("antwort", "Antwort erhalten")],
  [{ antworten: [{ status: "gesendet" }], status: "bestaetigt" }, { antwort: true, ergebnis: false }, G("antwort", "Antwort erhalten")],
  [{ antworten: [{ status: "gesendet" }], status: "bestaetigt" }, { antwort: true, ergebnis: true }, G("ergebnis_geprueft", "Ergebnis geprüft")],
  [{ antworten: [{ status: "gesendet" }], status: "bestaetigt" }, { antwort: true, ergebnis: true, gewinn: 3 }, G("ergebnis_geprueft", "Ergebnis geprüft", 3)],
];
const NIVEAUX = ["keine_ausfuehrung", "angefragt", "attestiert", "antwort", "ergebnis_geprueft"];
const NIVEAU_TEXT = { keine_ausfuehrung: "Keine Ausführung belegt", angefragt: "Angefragt", attestiert: "Vom Modul bestätigt", antwort: "Antwort erhalten", ergebnis_geprueft: "Ergebnis geprüft" };

describe("zyklus-couche-1219 · même sortie avant/après le déplacement vers kern", () => {
  it("① wirkung.js exporte les mêmes noms qu'avant", () => {
    expect(Object.keys(wirkung).sort()).toEqual(["NIVEAUX", "NIVEAU_TEXT", "aktionUndErgebnis", "fgStand", "tauschStand", "verfolgung"]);
  });
  it("② mêmes valeurs, mêmes objets (wirkung = passerelle = kern)", () => {
    for (const m of [wirkung, vertrag, kern, bruecke]) {
      expect(m.NIVEAUX).toEqual(NIVEAUX); expect(m.NIVEAU_TEXT).toEqual(NIVEAU_TEXT);
      expect(Object.isFrozen(m.NIVEAUX) && Object.isFrozen(m.NIVEAU_TEXT)).toBe(true);
    }
    expect(wirkung.NIVEAUX).toBe(vertrag.NIVEAUX);
    expect(wirkung.aktionUndErgebnis).toBe(vertrag.aktionUndErgebnis);
  });
  it("③ aktionUndErgebnis rend la même chose, cas par cas", () => {
    for (const [op, r, soll] of FAELLE) expect(wirkung.aktionUndErgebnis(op, r)).toEqual(soll);
  });
  it("④ verfolgung (qui appelle aktionUndErgebnis) rend la même chose", () => {
    const e = [{ dossier: "a", op: FAELLE[7][0], relesen: { ...FAELLE[7][1], geschlossen: true } }, { dossier: "b", op: FAELLE[3][0] }, { dossier: "a", op: FAELLE[4][0] }];
    expect(wirkung.verfolgung(e)).toEqual({ dossiers: 2, angefragt: 2, attestiert: 1, mitAntwort: 1, geschlossenMitBeleg: 1, versuche: 2 });
  });
  it("⑤ zyklus.js n'importe plus ausfuehrung/ ; wirkung.js n'importe pas kern/ directement", () => {
    const z = readFileSync(resolve(V2, "propagation/zyklus.js"), "utf8");
    expect(z).not.toMatch(/from\s*["'][^"']*ausfuehrung\//);
    expect(z).toMatch(/from "\.\.\/kern\/vertrag\.js"/);
    expect(readFileSync(resolve(V2, "ausfuehrung/wirkung.js"), "utf8")).not.toMatch(/from\s*["'][^"']*kern\//);
  });
});
