// Wagon f · S2 client (M2 …t1lt, m2/zero-s2-client-1111) — le verlaufAkteur d'un compte de BUREAU porte
// maId (account.mitarbeiter_id) : le serveur compare les fiches, pas les noms. Même source que la session
// Mitarbeiter (T-08, wagon d : maId = account.mitarbeiter_id).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync("src/legacy/App.jsx", "utf8");

function akteur({ session, account }) {
  const i = APP.indexOf("    else setVerlaufAkteur({name:dispoVorname(");
  expect(i, "la branche bureau").toBeGreaterThan(0);
  const stmt = APP.slice(i, APP.indexOf("});", i) + 3).replace(/^\s*else /, "");
  let gesetzt = null;
  new Function("setVerlaufAkteur", "dispoVorname", "dispoName", "dispoProfiles", "account", "session", "droleList", stmt)(
    (a) => { gesetzt = a; }, () => "Testa", () => "Testa Muster", [], account, session, ["einsatzleitung"]);
  return gesetzt;
}

describe("S2 · le compte de bureau est reconnu par sa fiche", () => {
  it("avec mitarbeiter_id : maId porte la fiche", () => {
    const a = akteur({ session: { role: "dispo", drole: "einsatzleitung" }, account: { email: "x@josan.invalid", mitarbeiter_id: "ma-7" } });
    expect(a.maId).toBe("ma-7");
    expect(a.email).toBe("x@josan.invalid");
  });
  it("sans fiche : maId vide, rien d'autre ne change", () => {
    const a = akteur({ session: { role: "dispo", drole: "einsatzleitung" }, account: { email: "x@josan.invalid" } });
    expect(a.maId).toBe("");
    expect(a).toMatchObject({ name: "Testa", rolle: "einsatzleitung", drole: "einsatzleitung", droles: ["einsatzleitung"] });
  });
});
