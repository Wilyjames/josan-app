// ============================================================
//  T44 · K2 (17.11.2026, M6.DIAG) — DIAGNOSE MONTRE LES MAGASINS NON RELUS DU WERKSRESET.
//  TRAIN-42 P2 K2 : « DiagnoseView montre les magasins non relus (nichtGelesen)
//  du Werksreset ; commentaires périmés de sammler.js ».
//  Au gel : un magasin mixte non relu sûrement n'est pas réécrit et le retour
//  de werksReset le nomme (`nichtGelesen`, demo/global.js) ; DiagnoseView ne
//  le dit que dans un TOAST, qui disparaît. Rien ne reste à l'écran.
//  Clé diagnose:nicht_gelesen_magazine, livrée AUS.
//   ① la clé et son lecteur ;
//   ② AUS : pas de ligne (le gel : seulement le toast) ;
//   ③ AN : une ligne d'alerte qui reste, nomme les magasins en clair, et
//      disparaît au Werksreset suivant qui a tout relu ;
//   ④ DiagnoseView : l'état, le rendu sous le bouton, le toast inchangé ;
//   ⑤ sammler.js : les deux commentaires périmés (n-2, PREUVE-MINEURS-KL:23)
//      disent le code d'aujourd'hui (GESEHEN_KEY dans modern.js, Deckel 500
//      dans gesehenMerken, plus d'e-mail dans la marque).
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import * as K from "../../modules/diagnose/nichtGelesenMagazine.js";
import { werksResetNichtGelesenText } from "../../modules/demo/werksResetSicher.js";

afterEach(() => _readFromFuerBank(null));
const KLEF = "diagnose:nicht_gelesen_magazine";
const ROOT = new URL("../../../", import.meta.url).pathname;
const src = (p) => readFileSync(ROOT + p, "utf8");
const R = { backup: "backup:werksreset:latest", nichtGelesen: ["state:material", "state:fuhrpark"] };

describe("K2 ① la clé, livrée AUS", () => {
  it("le nom de la clé", () => expect(K.NICHT_GELESEN_MAGAZINE).toBe(KLEF));
  it("AUS : carte vide, absente, « ein », « aus » → faux ; « an » → vrai", () => {
    for (const k of [null, {}, { [KLEF]: "ein" }, { [KLEF]: "aus" }]) { _readFromFuerBank(k); expect(K.nichtGelesenMagazineAn()).toBe(false); }
    _readFromFuerBank({ [KLEF]: "an" }); expect(K.nichtGelesenMagazineAn()).toBe(true);
  });
});

describe("K2 ② AUS : pas de ligne", () => {
  it("même avec des magasins non relus", () => {
    _readFromFuerBank({});
    expect(K.nichtGelesenHinweis(R)).toBe(null);
  });
});

describe("K2 ③ AN : la ligne qui reste", () => {
  it("nomme les magasins, avec le texte de la maison (werksResetSicher.js)", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    const h = K.nichtGelesenHinweis(R);
    expect(h.magazine).toEqual(["state:material", "state:fuhrpark"]);
    expect(h.text).toBe(werksResetNichtGelesenText(R));
    expect(h.text).toMatch(/nicht zurückgesetzt/);
  });
  it("un Werksreset qui a tout relu efface la ligne", () => {
    _readFromFuerBank({ [KLEF]: "an" });
    expect(K.nichtGelesenHinweis({ backup: "x" })).toBe(null);
    expect(K.nichtGelesenHinweis({ nichtGelesen: [] })).toBe(null);
    expect(K.nichtGelesenHinweis(null)).toBe(null);
  });
});

describe("K2 ④ DiagnoseView", () => {
  const dv = src("src/modules/diagnose/components/DiagnoseView.jsx");
  it("garde le retour du Werksreset dans un état", () => {
    expect(dv).toMatch(/const \[h3Hinweis, setH3Hinweis\] = useState\(null\);/);
    expect(dv).toMatch(/setH3Hinweis\(nichtGelesenHinweis\(r\)\);/);
  });
  it("rend la ligne d'alerte sous le bouton Werksreset", () => {
    expect(dv).toMatch(/\{h3Hinweis && <div className="hint rot" role="alert" data-anker="diagnose\.werksreset\.nicht-gelesen">⚠ \{h3Hinweis\.text\}<\/div>\}/);
    expect(dv.indexOf('data-anker="diagnose.werksreset.nicht-gelesen"')).toBeGreaterThan(dv.indexOf('onClick={resetStarten}>{tt("Werksreset ausführen")}</button>'));
  });
  it("le toast d'aujourd'hui reste tel quel", () => {
    expect(dv).toContain('const h3Ng = werksResetNichtGelesenText(r); toast && toast(h3Ng ? zeile.text + " ⚠ " + h3Ng : zeile.text, h3Ng ? "err" : zeile.art);');
  });
});

describe("K2 ⑤ sammler.js : les commentaires disent le code d'aujourd'hui", () => {
  const s = src("src/modules/diagnose/sammler.js");
  it("GESEHEN_KEY vit dans modern.js, pas dans DispoTeamPanel.jsx", () => {
    expect(src("src/modules/dispoteam/modern.js")).toMatch(/export const GESEHEN_KEY = "josan\.dispoteam\.reaktionen\.gesehen";/);
    expect(s).not.toContain("DispoTeamPanel.jsx GESEHEN_KEY");
    expect(s).toContain("modules/dispoteam/modern.js GESEHEN_KEY");
  });
  it("le Deckel de 500 est dans gesehenMerken, et la marque ne porte plus d'e-mail", () => {
    expect(src("src/modules/dispoteam/modern.js")).toContain(".map(markeOhneKennung).slice(-500)");
    expect(s).not.toContain("Deckel DispoTeamPanel.jsx:589");
    expect(s).not.toContain("E-Mail des Kollegen");
    expect(s).toContain("Deckel modern.js gesehenMerken");
  });
});
