// ============================================================
//  Wagon f · S2 client (M2 …t1lt, m2/zero-s2-client-1111) — le verlaufAkteur
//  d'un compte de BUREAU porte maId (account.mitarbeiter_id) : le serveur
//  compare les fiches, pas les noms. Même source que la session Mitarbeiter
//  (T-08, wagon d : maId = account.mitarbeiter_id).
//
//  T44 · 41 C8, second geste (verdict CTRL 21nn, message M6
//  20261116T164611Z-M6-M3_ma-b-7y87) : le champ passe DERRIÈRE
//  `verlauf:akteur_ma_id`, ÉTEINTE. Le premier geste l'avait posé sans clé, et
//  M6 l'avait d'abord accepté ; CTRL a tranché l'inverse, et c'est la règle du
//  44 qui l'emporte — une entrée de journal qui gagne un champ est un
//  changement de comportement, et il faut pouvoir l'éteindre sans redéployer.
//
//  Les deux cas d'origine valent clé ALLUMÉE : ils ne perdent pas une
//  assertion, ils disent sous quelle clé. Les deux témoins du bas disent
//  l'autre moitié : AUS = l'acteur d'avant, octet pour octet.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { akteurMaIdAn, akteurMaIdSetzen, AKTEUR_MA_ID } from "../../modules/verlauf/akteurMaIdSchalter.js";

const APP = readFileSync("src/legacy/App.jsx", "utf8");

//  La VRAIE ligne d'App.jsx, exécutée telle quelle : le banc ne réécrit pas le
//  geste, il l'exécute — et `akteurMaIdAn` lui est injectée, donc la garde du
//  fichier est bien celle que le banc bascule.
function akteur({ session, account, an }) {
  const i = APP.indexOf("    else setVerlaufAkteur({name:dispoVorname(");
  expect(i, "la branche bureau").toBeGreaterThan(0);
  const stmt = APP.slice(i, APP.indexOf("});", i) + 3).replace(/^\s*else /, "");
  let gesetzt = null;
  new Function("setVerlaufAkteur", "dispoVorname", "dispoName", "dispoProfiles", "account", "session", "droleList", "akteurMaIdAn", stmt)(
    (a) => { gesetzt = a; }, () => "Testa", () => "Testa Muster", [], account, session, ["einsatzleitung"], () => an);
  return gesetzt;
}

describe("S2 · le compte de bureau est reconnu par sa fiche, sous sa clé", () => {
  it("AN · avec mitarbeiter_id : maId porte la fiche", () => {
    const a = akteur({ session: { role: "dispo", drole: "einsatzleitung" }, account: { email: "x@josan.invalid", mitarbeiter_id: "ma-7" }, an: true });
    expect(a.maId).toBe("ma-7");
    expect(a.email).toBe("x@josan.invalid");
  });
  it("AN · sans fiche : maId vide, rien d'autre ne change", () => {
    const a = akteur({ session: { role: "dispo", drole: "einsatzleitung" }, account: { email: "x@josan.invalid" }, an: true });
    expect(a.maId).toBe("");
    expect(a).toMatchObject({ name: "Testa", rolle: "einsatzleitung", drole: "einsatzleitung", droles: ["einsatzleitung"] });
  });

  it("AUS · l'acteur d'avant, octet pour octet : AUCUN maId, même avec une fiche", () => {
    const a = akteur({ session: { role: "dispo", drole: "einsatzleitung" }, account: { email: "x@josan.invalid", mitarbeiter_id: "ma-7" }, an: false });
    expect("maId" in a, "le champ n'existe pas — il n'est pas vide, il est absent").toBe(false);
    expect(a).toMatchObject({ name: "Testa", rolle: "einsatzleitung", drole: "einsatzleitung", droles: ["einsatzleitung"], email: "x@josan.invalid" });
    expect(Object.keys(a).sort()).toEqual(["drole", "droles", "email", "name", "rolle"]);
  });

  it("AUS par défaut : sans clé posée, la garde est fermée", () => {
    akteurMaIdSetzen(null);
    expect(AKTEUR_MA_ID).toBe("verlauf:akteur_ma_id");
    expect(akteurMaIdAn()).toBe(false);
    akteurMaIdSetzen(true);
    expect(akteurMaIdAn()).toBe(true);
    akteurMaIdSetzen(null);
  });

  it("la ligne d'App.jsx est bien gardée par la clé", () => {
    expect(APP).toContain("...(akteurMaIdAn()?{maId:account?.mitarbeiter_id||\"\"}:{})");
    expect(APP).toContain("import { akteurMaIdAn } from \"../modules/verlauf/akteurMaIdSchalter.js\"");
  });
});
