// ============================================================
//  17.11.2026 (M6, DIAG) — DEUX CLÉS QUI NE POUVAIENT JAMAIS S'ALLUMER.
//  src/legacy/App.jsx lisait `kastenKarte(HEUTE_KARTE_SCHALTER)==="an"` et `kastenKarte(STARTPUNKT_SCHALTER)==="an"`.
//  `kastenKarte` est l'alias de `readFromKarte` (data/backendFlag.js), qui ne prend AUCUN argument et rend la carte
//  entière : un objet n'est jamais "an". ma:heute_karte et ma:startpunkt_meldung restaient éteintes, même posées.
//  Correctif sur la même ligne (App.jsx ne gagne aucune ligne) : `(kastenKarte()||{})[CLÉ]==="an"`, la forme des
//  autres lectures du fichier. Clés AUS par défaut, inchangées.
//  Le banc évalue l'EXPRESSION TELLE QU'ELLE EST ÉCRITE dans App.jsx, avec le vrai readFromKarte :
//   ① les deux lectures ont la forme corrigée, l'ancienne a disparu, App.jsx garde son nombre de lignes ;
//   ② clé posée "an" → vrai ; absente, "aus", "ein", true → faux (AUS inchangé) ;
//   ③ TÉMOIN : l'ancienne expression, avec la clé posée "an", rendait faux.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs";
import { _readFromFuerBank, readFromKarte } from "../../data/backendFlag.js";
import { HEUTE_KARTE_SCHALTER } from "../../modules/einsatzsteuerung/maHeuteKarte.js";
import { STARTPUNKT_SCHALTER } from "../../modules/notifications/startpunktMeldung.js";

const APP = fs.readFileSync("src/legacy/App.jsx", "utf8");
const FAELLE = [["HEUTE_KARTE_SCHALTER", HEUTE_KARTE_SCHALTER, "ma:heute_karte"], ["STARTPUNKT_SCHALTER", STARTPUNKT_SCHALTER, "ma:startpunkt_meldung"]];
// L'expression exacte, prise dans App.jsx, rendue exécutable avec le vrai lecteur.
const ausdruck = (name) => { const m = APP.match(new RegExp(`\\(kastenKarte\\(\\)\\|\\|\\{\\}\\)\\[${name}\\]==="an"`)); return m && m[0]; };
const auswerten = (expr, name, wert) => new Function("kastenKarte", name, `return ${expr};`)(readFromKarte, wert);
afterEach(() => _readFromFuerBank({}));

describe("ma:heute_karte et ma:startpunkt_meldung s'allument enfin", () => {
  it("① App.jsx : forme corrigée pour les deux, ancienne forme absente, 22 520 lignes", () => {
    for (const [name] of FAELLE) {
      expect(ausdruck(name), name).toBeTruthy();
      expect(APP).not.toContain(`kastenKarte(${name})`);
    }
    expect(APP.split("\n").length - 1).toBe(22520);
  });
  it.each(FAELLE)("② %s : \"an\" → allumée ; absente / aus / ein / true → éteinte", (name, cle, attendu) => {
    expect(cle).toBe(attendu);
    const expr = ausdruck(name);
    _readFromFuerBank({ [cle]: "an" }); expect(auswerten(expr, name, cle)).toBe(true);
    for (const autre of [{}, { [cle]: "aus" }, { [cle]: "ein" }, { [cle]: true }]) { _readFromFuerBank(autre); expect(auswerten(expr, name, cle), JSON.stringify(autre)).toBe(false); }
  });
  it.each(FAELLE)("③ TÉMOIN %s : l'ancienne lecture, clé posée \"an\", restait éteinte", (name, cle) => {
    _readFromFuerBank({ [cle]: "an" });
    expect(auswerten(`kastenKarte(${name})==="an"`, name, cle)).toBe(false);
  });
});
