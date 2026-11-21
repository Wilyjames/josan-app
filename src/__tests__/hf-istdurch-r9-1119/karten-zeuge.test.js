// ============================================================
//  NUIT 21.11.2026 (M8.lohn, n°184) — TÉMOIN DES CARTES de `lohn:ist_durchfuehrung_schreiben_1118`.
//  La clé existe déjà en prod (255e49abfb) ; ce lot ne la renomme pas et ne l'allume pas.
//  Seule la valeur "an" de app_config.read_from l'allume (lohnEntscheidAn → schalterAn, `=== true` dans un try/catch) ;
//  absente, "", "aus", "ein", true, "AN" → AUS = la prod. Aucun navigateur, aucun réseau.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { _readFromFuerBank } from "../../data/backendFlag.js";   // inscrit schalterAn comme source de lohnEntscheidAn
import { lohnEntscheidAn, lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const KEY = "lohn:ist_durchfuehrung_schreiben_1118";
afterEach(() => { _readFromFuerBank(null); lohnEntscheidSetzen(KEY, null); });

describe("n°184 · témoin des cartes de lohn:ist_durchfuehrung_schreiben_1118", () => {
  it("absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteinte ; seule \"an\" allume", () => {
    lohnEntscheidSetzen(KEY, null);
    for (const karte of [null, {}, { [KEY]: "" }, { [KEY]: "aus" }, { [KEY]: "ein" }, { [KEY]: true }, { [KEY]: "AN" }]) {
      _readFromFuerBank(karte);
      expect(lohnEntscheidAn(KEY), JSON.stringify(karte)).toBe(false);
    }
    _readFromFuerBank({ [KEY]: "an" });
    expect(lohnEntscheidAn(KEY)).toBe(true);
  });
});
