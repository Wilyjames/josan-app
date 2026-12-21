// ============================================================
//  22.11.2026 · M3.w9, LOT PAIE — lohn:gruppe_maid_1122, kategorienAusDaten PAR FICHE.
//  Deux homonymes (même nom, fiches a et b) : sous AN, chaque Antrag suit son maId ; sans maId et nom
//  partagé, il ne va à aucun des deux et il est signalé (kategorienOffeneAntraege). Le « travail l'emporte »
//  de l'Urlaub ne lit que les Einsätze de la fiche. AUS : comme aujourd'hui. Monde sans homonyme : AUS = AN.
//  DONNÉES INVENTÉES (noms « Erfunden … »). Aucun montant.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { createHash } from "node:crypto";

const schalter = { an: {} };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); import { lohnGruppeQuelleSetzen } from "../../modules/lohn/lohnGruppeQuelle.js"; lohnGruppeQuelleSetzen((d) => schalter.an[d] === true);   // n°1047 : lohnGruppeMaId.js lit le lecteur inscrit (plus backendFlag.js)

import { normSd } from "../../lib/lohn.js";
import { kategorienAusDaten } from "../../modules/lohn/nachweis.js"; import { kategorienOffeneAntraege } from "../../modules/lohn/lohnGruppeKategorien.js";

const KEY = "lohn:gruppe_maid_1122";
const H1 = { id: "erf-gl-1", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const H2 = { id: "erf-gl-2", name: "Erfunden Gleichname", vertrag: "vollzeit_168" };
const SOLO = { id: "erf-solo", name: "Erfunden Solo", vertrag: "vollzeit_168" };
const MONAT = "2026-11";
const HEUTE = "2026-11-30";
const setze = (an) => { schalter.an = an ? { [KEY]: true } : {}; };
afterEach(() => { schalter.an = {}; });
const md5 = (x) => createHash("md5").update(JSON.stringify(x)).digest("hex");

const ant = (o) => ({ status: "genehmigt", ...o });
const ANTRAEGE = [
  ant({ id: "a1", typ: "urlaub", name: H1.name, maId: H1.id, von: "2026-11-04", bis: "2026-11-04" }),
  ant({ id: "a2", typ: "krank", name: H2.name, maId: H2.id, von: "2026-11-10", bis: "2026-11-10" }),
  ant({ id: "a3", typ: "urlaub", name: H1.name, von: "2026-11-12", bis: "2026-11-12" }),   // sans maId : à personne
  ant({ id: "a4", typ: "urlaub", name: SOLO.name, von: "2026-11-13", bis: "2026-11-13" }),
];
// H2 travaille le 04.11 (sa fiche) : ce travail ne doit pas effacer l'Urlaub de H1 ce jour-là.
const EINSAETZE = [{ name: H2.name, maId: H2.id, monday: "2026-11-02T00:00:00.000Z", tag: 2, date: new Date("2026-11-04T00:00:00"), wirk: { zaehlt: true, lohn: true } }];

const sdHom = () => normSd({ mitarbeiter: [H1, H2, SOLO] });
const sdSolo = () => normSd({ mitarbeiter: [SOLO] });
const kats = (ma, sd, an, einsaetze = EINSAETZE) => { setze(an); return kategorienAusDaten({ monat: MONAT, ma, antraege: ANTRAEGE, einsaetze, sd, heute: HEUTE }); };
const tage = (l, k) => l.filter((x) => x.kuerzel === k).map((x) => x.datum);

describe("AN — deux homonymes", () => {
  it("H1 : son Urlaub du 04 (le travail de H2 ne l'efface pas), pas le Krank de H2, pas l'Urlaub sans maId", () => {
    const l = kats(H1, sdHom(), true);
    expect(tage(l, "Urlaub")).toEqual(["2026-11-04"]);
    expect(tage(l, "Krank")).toEqual([]);
  });
  it("H2 : son Krank du 10 seulement", () => {
    const l = kats(H2, sdHom(), true);
    expect(tage(l, "Krank")).toEqual(["2026-11-10"]);
    expect(tage(l, "Urlaub")).toEqual([]);
  });
  it("l'Antrag sans maId au nom partagé est signalé, pour chacun, jamais payé", () => {
    setze(true);
    for (const ma of [H1, H2]) expect(kategorienOffeneAntraege({ monat: MONAT, ma, antraege: ANTRAEGE, sd: sdHom() }).map((a) => a.id)).toEqual(["a3"]);
    expect(kategorienOffeneAntraege({ monat: MONAT, ma: SOLO, antraege: ANTRAEGE, sd: sdHom() })).toEqual([]);
  });
  it("SOLO (nom non partagé, Antrag sans maId) : inchangé, AUS = AN", () => {
    expect(md5(kats(SOLO, sdHom(), true))).toBe(md5(kats(SOLO, sdHom(), false)));
    expect(tage(kats(SOLO, sdHom(), true), "Urlaub")).toEqual(["2026-11-13"]);
  });
});

describe("AUS — le code d'aujourd'hui", () => {
  it("par nom : H1 reçoit les Anträge des deux homonymes, rien n'est signalé", () => {
    const l = kats(H1, sdHom(), false);
    expect(tage(l, "Krank")).toEqual(["2026-11-10"]);
    expect(tage(l, "Urlaub")).toEqual(["2026-11-12"]);   // le 04 effacé par le travail de H2 (par nom)
    expect(kategorienOffeneAntraege({ monat: MONAT, ma: H1, antraege: ANTRAEGE, sd: sdHom() })).toEqual([]);
  });
});

describe("monde sans homonyme : AUS = AN (md5)", () => {
  it("SOLO seul, ses Einsätze et Anträge", () => {
    const e = [{ name: SOLO.name, maId: SOLO.id, monday: "2026-11-09T00:00:00.000Z", tag: 3, date: new Date("2026-11-13T00:00:00"), wirk: { zaehlt: true, lohn: true } }];
    expect(md5(kats(SOLO, sdSolo(), true, e))).toBe(md5(kats(SOLO, sdSolo(), false, e)));
  });
});
