// ============================================================
//  22.11.2026 · M3.w12b (ajout) — lohn:gruppe_maid_1122 × lohn:doppelzeile_einmal_1117 : `berechneLohnMonat` passe
//  les Stammdaten complètes à `doppelzeilenVon` (logic.js, appel `doppel = doppelzeilenVon(...)`). Une cellule SANS
//  maId et UNE seule fiche homonyme avec maId dans le même Kasten : sans `sd`, le Kasten ne voit qu'un maId, le nom
//  passe pour non partagé et la cellule de h1 devient la Zweitzeile de la cellule anonyme — h1 non payé. Avec `sd`
//  (deux fiches) : la cellule anonyme est mise de côté, h1 garde sa présence. AUS : inchangé. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { DOPPELZEILE_SCHALTER } from "../../modules/lohn/doppelzeile.js";
import { lohnEntscheidSetzen } from "../../lib/lohnEntscheide1111.js";

const KEY = "lohn:gruppe_maid_1122";
const NAME = "Erfunden Gleichname";
const TAG = "16.11-22.11.26";
const sd = { mitarbeiter: [{ id: "h1", name: NAME }, { id: "h2", name: NAME }], loehne: { h1: { std: 20 }, h2: { std: 20 } } };
const zelle = (pi, maId) => ({ id: `${TAG}_0_0_${pi}`, name: NAME, ...(maId ? { maId } : {}), date: "2026-11-16T07:00:00", von: "07:00", bis: "15:00", funktion: "100 SI", status: "bestaetigt", tag: 0, block: 0, weekTag: TAG });
const setze = (gruppe) => { schalter.an = gruppe ? { [KEY]: true } : {}; lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, true); };
afterEach(() => { schalter.an = {}; lohnEntscheidSetzen(DOPPELZEILE_SCHALTER, null); });
const paie = () => berechneLohnMonat({ einsaetze: [zelle(0, null), zelle(1, "h1")], sd, konfig: { nurBestaetigt: false }, ist: {}, monat: "2026-11" });
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");

describe("AN — cellule sans maId + une fiche homonyme avec maId, même Kasten", () => {
  it("la cellule de h1 n'est pas Zweitzeile : h1 a sa présence", () => {
    setze(true);
    const h1 = paie().rows.find((r) => r.maId === "h1");
    expect(h1 && h1.count).toBe(1);   // ROUGE sur f659a61a61 : h1 Zweitzeile de la cellule anonyme
  });
});
describe("AUS — inchangé", () => {
  it("empreinte de la base", () => { setze(false); expect(md5(paie())).toBe(BASE_AUS); });
});

// relevé sur f659a61a61, AUS (doppelzeile_einmal AN, gruppe_maid AUS)
const BASE_AUS = "c19e01b3a981c6b8457e55511afcb340";
