// ============================================================
//  22.11.2026 · M3.w12b, LOT PAIE — lohn:gruppe_maid_1122 : LES RETENUES SUIVENT LA FICHE.
//  `abzuegeJeMitarbeiter` somme par NOM et `mitAbzuegen` pose la somme sur la 1re ligne atteinte : deux
//  homonymes (fiches H1, H2) — la retenue de H2 tombait sur la ligne de H1. Sous AN et nom partagé
//  (Stammdaten complètes) : chaque retenue (Vorschuss, Kraftstoff, Fuhrpark) va à la ligne de SA fiche (maId) ;
//  sans maId, à aucune ligne, signalée (`res.abzuegeOffen`), jamais devinée. AUS : octets de la base
//  (83797095b5, md5). DONNÉES INVENTÉES (noms « Erfunden … »), montants inventés.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { abzuegeJeMitarbeiter, mitAbzuegen } from "../../modules/lohn/logic.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const M = "2026-11";
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");

const sdHom = () => normSd({ mitarbeiter: [H1, H2, SOLO] });
const sdSolo = () => normSd({ mitarbeiter: [SOLO] });
const zeile = (ma) => ({ name: ma.name, maId: ma.id, brutto: 1000, vma: 0, count: 1 });
const RES_HOM = () => ({ monat: M, rundung: "none", rows: [zeile(H1), zeile(H2), zeile(SOLO)], summe: { brutto: 3000, mitarbeiter: 3 } });
const RES_SOLO = () => ({ monat: M, rundung: "none", rows: [zeile(SOLO)], summe: { brutto: 1000, mitarbeiter: 1 } });
const QUELLEN = {
  antraege: [{ typ: "vorschuss", name: H2.name, mitarbeiterId: H2.id, status: "abgezogen", abzugMonat: M, betrag: 100 }],
  kraftstoff: [{ status: "bestaetigt", monat: M, maName: H1.name, maId: H1.id, betrag: 10, grund: "Beleg" },
    { status: "bestaetigt", monat: M, maName: SOLO.name, maId: SOLO.id, betrag: 5 }],
  fuhrpark: [{ status: "bestaetigt", monat: M, maName: H2.name, maId: H2.id, betrag: 30, grund: "Bußgeld" },
    { status: "bestaetigt", monat: M, maName: H1.name, betrag: 7 }],   // sans maId, nom partagé
};
const lauf = (sd, an, res = RES_HOM(), q = QUELLEN) => { setze(an); return mitAbzuegen(res, abzuegeJeMitarbeiter({ ...q, monat: M, sd })); };
const von = (r, id) => r.rows.find((A) => A.maId === id);

describe("AN — deux homonymes, retenues par fiche", () => {
  it("H1 : sa retenue Kraftstoff seulement (10) ; H2 : son Vorschuss et son Fuhrpark (130)", () => {
    const r = lauf(sdHom(), true);
    expect(von(r, H1.id).abzuege).toBe(10);   // ROUGE sur la base : 147 (tout le nom)
    expect(von(r, H2.id).abzuege).toBe(130);  // ROUGE sur la base : 0
    expect(von(r, H2.id).auszahlung).toBe(870);
    expect(von(r, SOLO.id).abzuege).toBe(5);
  });
  it("la retenue sans maId au nom partagé : à aucune ligne, signalée, jamais devinée", () => {
    const r = lauf(sdHom(), true);
    expect(r.rows.filter((A) => A.name === H1.name)).toHaveLength(2);   // pas de ligne fantôme
    expect((r.abzuegeOffen || []).map((x) => x.betrag)).toEqual([7]);
    expect(r.summe.abzuege).toBe(145);
  });
  it("les positions (motifs) suivent la fiche", () => {
    const r = lauf(sdHom(), true);
    expect(von(r, H1.id).abzugPositionen.map((p) => p.bezeichnung)).toEqual(["Kraftstoff · Beleg"]);
    expect(von(r, H2.id).abzugPositionen.map((p) => p.betrag)).toEqual([100, 30]);
  });
});

describe("AUS — octets de la base", () => {
  it("homonymes : md5 de la base", () => { expect(md5(lauf(sdHom(), false))).toBe(BASE_MD5_HOM); });
  it("sans sd, AN : le chemin d'aujourd'hui", () => { expect(md5(lauf(undefined, true))).toBe(BASE_MD5_HOM); });
  it("monde sans homonyme : AUS = AN = base", () => {
    const q = { kraftstoff: [QUELLEN.kraftstoff[1]] };
    expect(md5(lauf(sdSolo(), true, RES_SOLO(), q))).toBe(md5(lauf(sdSolo(), false, RES_SOLO(), q)));
    expect(md5(lauf(sdSolo(), false, RES_SOLO(), q))).toBe(BASE_MD5_SOLO);
  });
});

// relevé sur la base 83797095b5 (AUS : H1 porte 147 = toutes les retenues du nom, H2 0)
const BASE_MD5_HOM = "fa99c4c990a5de4f732d50e54d4771ce";
const BASE_MD5_SOLO = "2cfbd41f0310576da474e7dcef075dd7";

// ── M3.w12e (NON de M8.p6 sur 07322d527a) : une retenue au maId d'une fiche SANS ligne ce mois ne crée pas de ligne
//    « nom #id » (maId null) : elle va dans res.abzuegeOffen (maId, motif « keine Lohnzeile im Monat »), rien n'est retenu.
describe("AN — retenue d'une fiche sans ligne de paie ce mois", () => {
  const RES_OHNE_H2 = () => ({ monat: M, rundung: "none", rows: [zeile(H1), zeile(SOLO)], summe: { brutto: 2000, mitarbeiter: 2 } });
  it("aucune ligne neuve, rien de « #id » à l'écran ; signalée avec maId et motif", () => {
    const r = lauf(sdHom(), true, RES_OHNE_H2());
    expect(r.rows).toHaveLength(2);   // ROUGE sur 07322d527a : 3 (ligne « Erfunden Gleichname #erf-gl-2 »)
    expect(r.rows.some((A) => String(A.name).includes("#"))).toBe(false);
    expect(von(r, H1.id).abzuege).toBe(10);
    const o = (r.abzuegeOffen || []).filter((x) => x.maId === H2.id);
    expect(o.map((x) => x.betrag)).toEqual([100, 30]);
    expect(o.every((x) => x.grund === "keine Lohnzeile im Monat")).toBe(true);
    expect(r.summe.abzuege).toBe(15);
    expect(r.summe.mitarbeiter).toBe(2);
  });
});
