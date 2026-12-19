// C2-403-RELANCE-N2 (compte 2, lot I73 ③) puis I155c A13-CLE (19.12.2026) · le libellé du signal `lektion_revision`.
//  Concept 15.2 « la date de révision et le responsable métier » → « Revision » (comme l'id du type, `wann` « Am Revisionstag »
//  et propagation/signalEintraege.js). Décision C1 05:11Z : un texte affiché ne change QUE sous clé → concept:v2_lektion_revision_1219,
//  livrée AUS. Clé AUS = « Lektion zur Prüfung fällig », le texte d'hier À L'OCTET (prouvé contre la source de la tête 94624ae905).
import { describe, it, expect } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { LEKTION_SIGNAL, lektionenFaellig, lektionSignalName, lektionWort } from "../voreinstellung.js";
import { V2_LEKTION_REVISION, v2LektionRevisionAn, lektionSignalGeschaltet, lektionenFaelligGeschaltet } from "../lektionSchalter.js";
import { V2_SIGNAL_EINTRAEGE } from "../../propagation/signalEintraege.js";

const W = resolve(__dirname, "../../../../..");
const HIER = execFileSync("git", ["show", "94624ae905:src/modules/v2/gedaechtnis/voreinstellung.js"], { cwd: W, encoding: "utf8" });
const AN = () => true;
const L = [{ id: "L1", revisionAm: 1 }, { id: "L2", revisionAm: 2 }, { id: "L3", revisionAm: 9 }];

describe("lektion_revision · libellé sous concept:v2_lektion_revision_1219 (livrée AUS)", () => {
  it("la clé : nom exact ; défaut AUS strict (absente, aus, AN, true → « Prüfung ») ; seul « an » strict allume", () => {
    expect(V2_LEKTION_REVISION).toBe("concept:v2_lektion_revision_1219");
    for (const v of [false, undefined, null, "an", "aus", 1]) expect(lektionWort(() => v)).toBe("Prüfung");
    expect(lektionWort(() => { throw new Error("x"); })).toBe("Prüfung");
    expect(lektionWort(AN)).toBe("Revision");
    expect(lektionWort()).toBe("Prüfung");
    expect(v2LektionRevisionAn()).toBe(false);   // sans lecteur posé : carte vide → AUS
    expect(lektionSignalGeschaltet()).toBe(LEKTION_SIGNAL);   // AUS : même référence
    expect(lektionenFaelligGeschaltet(L, 2)).toEqual(lektionenFaellig(L, 2));
  });
  it("clé AUS = le texte d'hier À L'OCTET (source de la tête 94624ae905)", () => {
    expect(HIER).toContain('name: "Lektion zur Prüfung fällig"');
    // LEKTION_SIGNAL n'est pas touché : sa déclaration est celle d'hier, ligne pour ligne
    const decl = (t) => t.slice(t.indexOf("export const LEKTION_SIGNAL"), t.indexOf("});", t.indexOf("export const LEKTION_SIGNAL")));
    expect(decl(readFileSync(resolve(__dirname, "../voreinstellung.js"), "utf8"))).toBe(decl(HIER));
    expect(HIER).toContain('"Lektionen"} zur Prüfung fällig` }');
    expect(LEKTION_SIGNAL.name).toBe("Lektion zur Prüfung fällig");
    expect(lektionenFaellig(L, 2).text).toBe("2 Lektionen zur Prüfung fällig");
    expect(lektionenFaellig(L.slice(0, 1), 2).text).toBe("1 Lektion zur Prüfung fällig");
    expect(lektionenFaellig([], null).text).toBe("Zeitpunkt nicht gelesen");
    expect(JSON.parse(JSON.stringify(LEKTION_SIGNAL)).name).toBe("Lektion zur Prüfung fällig");
    expect(Object.keys(LEKTION_SIGNAL)).toEqual(["typ", "name", "an", "kanal", "wann", "frist", "quelle"]);
    expect(Object.isFrozen(LEKTION_SIGNAL)).toBe(true);
  });
  it("clé an : un seul libellé, celui de signalEintraege.js (« Lektion zur Revision fällig »)", () => {
    const e = V2_SIGNAL_EINTRAEGE.find((x) => x.typ === "lektion_revision");
    expect(e.name).toBe("Lektion zur Revision fällig");
    expect(lektionSignalName(AN)).toBe(e.name);
    expect(lektionSignalGeschaltet(AN)).toEqual({ ...LEKTION_SIGNAL, name: e.name });
    expect(lektionenFaelligGeschaltet(L, 2, AN).text).toBe("2 Lektionen zur Revision fällig");
    expect(LEKTION_SIGNAL.typ).toBe("lektion_revision");
    expect(lektionenFaellig(L, 2, AN).text).toBe("2 Lektionen zur Revision fällig");
    expect(lektionenFaellig(L.slice(0, 1), 2, AN).text).toBe("1 Lektion zur Revision fällig");
    expect(lektionenFaellig([], null, AN).text).toBe("Zeitpunkt nicht gelesen");
  });
  it("hors du libellé, rien ne change : mêmes listes « fällig » / « ohne Datum » AUS et an", () => {
    const a = lektionenFaellig([...L, { id: "L4", revisionAm: null }], 2), b = lektionenFaellig([...L, { id: "L4", revisionAm: null }], 2, AN);
    expect(b.faellig).toEqual(a.faellig); expect(b.ohneDatum).toEqual(a.ohneDatum);
  });
});
