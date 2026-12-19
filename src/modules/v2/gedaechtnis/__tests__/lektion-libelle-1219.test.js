// C2-403-RELANCE-N2 (compte 2, lot I73 ③, 19.12.2026) · UN seul libellé pour le signal `lektion_revision`.
//  Source voulue par le concept : 15.2 « la date de révision et le responsable métier » → « Revision » (comme l'id du type,
//  `wann` « Am Revisionstag » et l'entrée de propagation/signalEintraege.js que le patch 01 recopie dans signalPlan.js).
//  « Prüfung » est exclu : « In Prüfung » est déjà un STATUT du registre (gedaechtnis/kette.js, compte 1), autre sens.
//  Avant ce lot : voreinstellung.js disait « Lektion zur Prüfung fällig », signalEintraege.js « Lektion zur Revision fällig ».
import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { resolve, join } from "node:path";
import { LEKTION_SIGNAL, lektionenFaellig } from "../voreinstellung.js";
import { V2_SIGNAL_EINTRAEGE } from "../../propagation/signalEintraege.js";

const W = resolve(__dirname, "../../../../..");
const LIBELLE = "Lektion zur Revision fällig";

describe("lektion_revision · un seul libellé (concept 15.2 « date de révision »)", () => {
  it("voreinstellung.js et signalEintraege.js disent la même chose", () => {
    const e = V2_SIGNAL_EINTRAEGE.find((x) => x.typ === "lektion_revision");
    expect(e.name).toBe(LIBELLE);
    expect(LEKTION_SIGNAL.typ).toBe("lektion_revision");
    expect(LEKTION_SIGNAL.name).toBe(e.name);
  });
  it("le texte des leçons dues reprend le même mot", () => {
    const r = lektionenFaellig([{ id: "L1", revisionAm: 1 }], 2);
    if (r.faellig.length === 1) expect(r.text).toBe("1 Lektion zur Revision fällig");
    expect(r.text).not.toMatch(/Pr\u00fcfung/);
  });
  it("plus aucun « Lektion(en) zur Prüfung » dans src/modules/v2 ni dans les fiches", () => {
    const alle = (d) => readdirSync(d).flatMap((n) => { const f = join(d, n); return statSync(f).isDirectory() ? (n === "__tests__" ? [] : alle(f)) : /\.(m?jsx?|md)$/.test(n) ? [f] : []; });
    const treffer = [...alle(resolve(W, "src/modules/v2")), ...alle(resolve(W, "docs/schalter")).filter((f) => !/\/lohn-/.test(f))]
      .filter((f) => /Lektion(en)? zur Pr\u00fcfung/.test(readFileSync(f, "utf8"))).map((f) => f.slice(W.length + 1));
    expect(treffer).toEqual([]);
  });
});
