// ============================================================
//  22.11.2026 · M3.w10b, LOT PAIE (ARGENT) — lohn:gruppe_maid_1122 × lohn:doppelzeile_einmal_1117.
//  `doppelzeilenVon` (doppelzeile.js) range les lignes par « nom|Kasten » AVANT le regroupement par fiche : deux
//  homonymes (deux fiches) sur deux lignes du même Kasten le même jour → le 2e passe pour une Zweitzeile du 1er,
//  NON PAYÉ. Sous AN et nom partagé : la clé suit la fiche (maId de la cellule) ; une cellule sans maId au nom
//  partagé n'est jamais la Zweitzeile d'un autre (ni sa première ligne) : elle est signalée. AUS : aujourd'hui.
//  DONNÉES INVENTÉES. Aucun montant réel.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { DOPPELZEILE_SCHALTER, doppelzeilenVon, doppelzeilenUngeklaert } from "../../modules/lohn/doppelzeile.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const KEY = "lohn:gruppe_maid_1122";
const NAME = "Erfunden Gleichname", SOLO = "Erfunden Solo";
const TAG = "16.11-22.11.26";
const sd = { mitarbeiter: [{ id: "h1", name: NAME }, { id: "h2", name: NAME }, { id: "s1", name: SOLO }], loehne: { h1: { std: 20 }, h2: { std: 20 }, s1: { std: 20 } } };
const zelle = (pi, name, maId) => ({ id: `${TAG}_0_0_${pi}`, name, maId, date: "2026-11-16T07:00:00", von: "07:00", bis: "15:00", funktion: "100 SI", status: "bestaetigt", tag: 0, block: 0, weekTag: TAG });
const setze = (gruppe) => { schalter.an = gruppe ? { [KEY]: true } : {}; lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true); };
afterEach(() => { schalter.an = {}; lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, null); });
const paie = (liste) => berechneLohnMonat({ einsaetze: liste, sd, konfig: { nurBestaetigt: false }, ist: {}, monat: "2026-11" });

describe("AN — deux homonymes dans le même Kasten, le même jour", () => {
  it("aucun n'est la Zweitzeile de l'autre ; chacun est payé", () => {
    setze(true);
    const liste = [zelle(0, NAME, "h1"), zelle(1, NAME, "h2")];
    expect([...doppelzeilenVon(liste)]).toEqual([]);
    const res = paie(liste);
    expect(res.rows.filter((r) => r.name === NAME).map((r) => r.count).sort()).toEqual([1, 1]);
  });
  it("la même fiche deux fois reste UNE présence (C2 tient)", () => {
    setze(true);
    expect([...doppelzeilenVon([zelle(0, NAME, "h2"), zelle(1, NAME, "h1"), zelle(2, NAME, "h2")])]).toEqual([[`${TAG}_0_0_2`, `${TAG}_0_0_0`]]);
  });
  it("cellule sans maId au nom partagé : jamais classée Zweitzeile (ni première ligne), signalée", () => {
    setze(true);
    const liste = [zelle(0, NAME, "h1"), zelle(1, NAME, null), zelle(2, NAME, "h2")];
    expect([...doppelzeilenVon(liste)]).toEqual([]);
    const sansId = [zelle(0, NAME, null), zelle(1, NAME, "h1")];
    expect([...doppelzeilenVon(sansId, null, sd)]).toEqual([]);   // sans `sd`, une seule fiche visible dans le Kasten : indécidable ici (voir le test suivant)
    expect(doppelzeilenUngeklaert(liste)).toEqual([`${TAG}_0_0_1`]);
  });
  it("nom partagé connu par les Stammdaten (sd) : la cellule sans maId est signalée même seule avec une fiche", () => {
    setze(true);
    const liste = [zelle(0, NAME, "h1"), zelle(1, NAME, null)];
    expect([...doppelzeilenVon(liste, null, sd)]).toEqual([]);
    expect(doppelzeilenUngeklaert(liste, null, sd)).toEqual([`${TAG}_0_0_1`]);
  });
});

describe("AUS et monde sans homonyme — aujourd'hui", () => {
  it("AUS (gruppe_maid) : le 2e homonyme reste Zweitzeile, comme aujourd'hui ; rien de signalé", () => {
    setze(false);
    const liste = [zelle(0, NAME, "h1"), zelle(1, NAME, "h2"), zelle(2, NAME, null)];
    expect([...doppelzeilenVon(liste)]).toEqual([[`${TAG}_0_0_1`, `${TAG}_0_0_0`], [`${TAG}_0_0_2`, `${TAG}_0_0_0`]]);
    expect(doppelzeilenUngeklaert(liste, null, sd)).toEqual([]);
  });
  it("AN, une seule fiche par nom : AN = AUS (même Map, même ordre)", () => {
    const listen = [[zelle(1, SOLO, "s1"), zelle(0, SOLO, "s1"), zelle(2, SOLO, null)], [zelle(0, SOLO, null), zelle(1, SOLO, null)]];
    for (const l of listen) {
      setze(false); const aus = JSON.stringify([...doppelzeilenVon(l, null, sd)]);
      setze(true); const an = JSON.stringify([...doppelzeilenVon(l, null, sd)]);
      expect(an).toBe(aus); expect(aus).not.toBe("[]");
    }
  });
});
