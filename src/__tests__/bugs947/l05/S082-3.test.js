//  S082-3 (MEDIUM) — le Verlauf d'un dossier montrait les gestes d'un autre.
//
//  `refTrifft` rapprochait par `includes` : une ecriture visant « ln_fehlt:31 »
//  entrait dans le dossier de « ln_fehlt:3 », et sa chronique portait des
//  gestes que personne n'avait poses la. Le rapprochement reste large sur la
//  FORME de `ref` (chaine ou objet, selon le module qui ecrit) ; la valeur doit
//  etre l'identifiant ENTIER.
import { describe, it, expect } from "vitest";
import { dossierFuer } from "../../../lib/smart/dossier.js";

const FAKT = {
  id: "ln_fehlt:3", regel: "ln_fehlt", text: "Ein Nachweis fehlt",
  schwere: "warn", anzahl: 1, dimension: "kompass", objekte: [], ziel: "ln",
};
const AKTE = { id: "dos-x-1", version: 1, fakt: FAKT, verlauf: [] };

const VERLAUF = [
  { id: "v1", ts: "2026-10-16T08:00:00.000Z", aktion: "dossier_angelegt", ref: "ln_fehlt:3", akteur: "A" },
  { id: "v2", ts: "2026-10-16T09:00:00.000Z", aktion: "dossier_entschieden", ref: "ln_fehlt:31", akteur: "B" },
  { id: "v3", ts: "2026-10-16T10:00:00.000Z", aktion: "dossier_geoeffnet", ref: { entscheidung: "ln_fehlt:312" }, akteur: "C" },
  { id: "v4", ts: "2026-10-16T11:00:00.000Z", aktion: "dossier_aufgeschoben", ref: { entscheidung: "ln_fehlt:3" }, akteur: "D" },
];

const verlaufVon = (verlauf) => dossierFuer("ln_fehlt:3", { akte: AKTE, verlauf }).verlauf;

describe("S082-3 — « ln_fehlt:31 » n'est pas « ln_fehlt:3 »", () => {
  it("seules les ecritures de CE fait entrent dans la chronique", () => {
    const v = verlaufVon(VERLAUF);
    expect(v.gelesen).toBe(true);
    expect(v.eintraege.map((e) => e.id)).toEqual(["v1", "v4"]);
  });

  it("l'identifiant plus long n'entre pas, meme sous forme d'objet", () => {
    expect(verlaufVon([VERLAUF[1]]).eintraege).toEqual([]);
    expect(verlaufVon([VERLAUF[2]]).eintraege).toEqual([]);
  });

  it("une `ref` composee garde ses segments entiers", () => {
    const v = verlaufVon([
      { id: "c1", ts: "2026-10-16T08:00:00.000Z", aktion: "x", ref: "einsatz:12|ln_fehlt:3", akteur: "A" },
      { id: "c2", ts: "2026-10-16T08:30:00.000Z", aktion: "x", ref: "einsatz:12|ln_fehlt:30", akteur: "A" },
    ]);
    expect(v.eintraege.map((e) => e.id)).toEqual(["c1"]);
  });

  it("une chronique non lue reste non lue", () => {
    expect(dossierFuer("ln_fehlt:3", { akte: AKTE, verlauf: null }).verlauf.gelesen).toBe(false);
  });
});
