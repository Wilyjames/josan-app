// ============================================================
//  HOTFIX 14.11.2026 (ordre du propriétaire, M4 6dgg + bqh9 ; liste validée
//  par M6.CTRL v3st) — LA VOITURE ET LE TANKGELD SUIVENT « ABGERECHNET ALS ».
//
//  Règle du propriétaire : « tout est sur abgerechnet als, sauf la
//  Doppelschicht qui est sur gemeldet als ».
//  `weekEinsaetze` / `effektiveZelle` (lib/woche.js) NE CHANGENT PAS : chaque
//  Einsatz porte déjà `personQuelle` ; ce sont les LECTEURS de la Zuweisung de
//  voiture qui écartent une case dont le nom ne vient pas d'abgerechnet.
//   A1 fuhrpark/planBedarf.autoZeilen ; A2 wochenRueckblick ; B1 FahrtenTab
//   (source de fahrtenJeFahrzeug) ; C1 planVorschlaege ; C2
//   fahrgemeinschaftEmpfehlung ; C3 baustellenMitBedarf ; C4 planEintraegeAm ;
//   D FahrgemeinschaftBereich.tagEintraege ;
//   Tankgeld : unterkunft/tankgeld.planTageAufBaustelle, kraftstoff
//   gegenstandsloseAnfragen / rueckzahlungsFaelle.
//  Pour chacun : ① gemeldet seul → rien ; ② deux noms → abgerechnet.
//  TÉMOIN (condition de CTRL) : la Doppelschicht se juge sur gemeldet
//  (computeWeek().doppel) et ne bouge pas.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { autoZeilen } from "../../modules/fuhrpark/planBedarf.js";
import { planVorschlaege, fahrgemeinschaftEmpfehlung, baustellenMitBedarf, planEintraegeAm } from "../../modules/fahrgemeinschaft/logic.js";
import { planTageAufBaustelle } from "../../modules/unterkunft/tankgeld.js";
import { gegenstandsloseAnfragen, rueckzahlungsFaelle } from "../../modules/kraftstoff/logic.js";
import { computeWeek } from "../../lib/woche.js";

const MONTAG = "2026-11-16T00:00:00";
const TAG = "2026-11-16";
const BST = "Probe-Baustelle";
const NUR_GEMELDET = "Probe-Nur-Gemeldet";
const GEMELDET_ALS = "Probe-Gemeldet-Als";
const ABGERECHNET_ALS = "Probe-Abgerechnet-Als";
const ZWEITER = "Probe-Zweiter";

const zelle = (gemeldet, abgerechnet, auto = "X") => ({ funktion: "Helfer", gemeldet, abgerechnet, auto });
const LEER = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const reihe = (z) => ({ perDay: [z, LEER, LEER, LEER, LEER, LEER, LEER] });
const woche = (pers) => ({
  tag: "KW47", monday: MONTAG,
  blocks: [{
    titles: [BST, "", "", "", "", "", ""],
    days: Array.from({ length: 7 }, () => ({ status: "", uhrzeit: "07:00-16:00" })),
    addr: "Probestraße 1, 55232 Alzey",
    pers,
  }],
});
// rangée 0 : gemeldet seul ; rangée 1 : deux noms ; rangée 2 : abgerechnet = gemeldet
const W = woche([reihe(zelle(NUR_GEMELDET, "")), reihe(zelle(GEMELDET_ALS, ABGERECHNET_ALS)), reihe(zelle(ZWEITER, ZWEITER))]);
const WEEKS = [W];
const MA = [NUR_GEMELDET, GEMELDET_ALS, ABGERECHNET_ALS, ZWEITER].map((name, i) => ({ id: `ma-probe-${i}`, name, start: "Probeweg 2, 55232 Alzey", adresse: "Probeweg 2, 55232 Alzey" }));
const enthaelt = (x, n) => JSON.stringify(x).includes(n);
const src = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");

describe("HOTFIX 14.11 · Zuweisung voiture : abgerechnet seul, jamais gemeldet", () => {
  it("A1 autoZeilen (le plan demande la voiture) : ① gemeldet seul → aucun besoin ; ② deux noms → abgerechnet", () => {
    const n = autoZeilen({ weeks: WEEKS, stammdaten: {} }).map((z) => z.name);
    expect(n).not.toContain(NUR_GEMELDET);
    expect(n).not.toContain(GEMELDET_ALS);
    expect(n.sort()).toEqual([ABGERECHNET_ALS, ZWEITER].sort());
  });

  it("C4 planEintraegeAm : ① gemeldet seul n'est pas planifié ; ② deux noms → abgerechnet", () => {
    const n = planEintraegeAm(WEEKS, TAG).map((e) => e.name);
    expect(n).not.toContain(NUR_GEMELDET);
    expect(n).not.toContain(GEMELDET_ALS);
    expect(n.sort()).toEqual([ABGERECHNET_ALS, ZWEITER].sort());
  });

  it("C3 baustellenMitBedarf : seules les personnes abgerechnet comptent", () => {
    const nurEiner = [woche([reihe(zelle(NUR_GEMELDET, "")), reihe(zelle(ZWEITER, ZWEITER))])];
    expect(baustellenMitBedarf({ weeks: nurEiner, datumIso: TAG })).toEqual([]);
    expect(enthaelt(baustellenMitBedarf({ weeks: WEEKS, datumIso: TAG }), BST)).toBe(true);
  });

  it("C1 planVorschlaege / C2 fahrgemeinschaftEmpfehlung : le nom gemeldet n'y entre jamais", () => {
    const v = planVorschlaege({ weeks: WEEKS, datumIso: TAG, mitarbeiter: MA });
    const e = fahrgemeinschaftEmpfehlung({ weeks: WEEKS, datumIso: TAG, baustelle: BST, mitarbeiter: MA });
    for (const x of [v, e]) {
      expect(enthaelt(x, NUR_GEMELDET)).toBe(false);
      expect(enthaelt(x, GEMELDET_ALS)).toBe(false);
    }
    // ① un jour où seule une personne a un nom abgerechnet : aucun covoiturage proposé
    const nurEiner = [woche([reihe(zelle(NUR_GEMELDET, "")), reihe(zelle(ZWEITER, ZWEITER))])];
    expect(planVorschlaege({ weeks: nurEiner, datumIso: TAG, mitarbeiter: MA })).toEqual([]);
  });

  it("A2 / B1 / D : les lecteurs d'écran filtrent sur personQuelle === \"abgerechnet\"", () => {
    const pb = src("src/modules/fuhrpark/planBedarf.js");
    expect(pb).toMatch(/return alle\.filter\(\(e\) => e\.auto && e\.personQuelle === "abgerechnet"\)/);
    expect(pb).toMatch(/allEinsaetze\(data\)\.filter\(\(e\) => e\.auto && e\.personQuelle === "abgerechnet"\)\.map/);
    expect(src("src/modules/fuhrpark/components/FuhrparkBereich.jsx")).toMatch(/\.filter\(\(e\) => e\.auto && e\.personQuelle === "abgerechnet"\)/);
    expect(src("src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"))
      .toMatch(/if \(!d \|\| berlinTag\(d\) !== datum \|\| !String\(e\.name \|\| ""\)\.trim\(\) \|\| e\.personQuelle !== "abgerechnet"\) continue;/);
  });
});

describe("HOTFIX 14.11 · Tankgeld : abgerechnet seul, jamais gemeldet", () => {
  it("tankgeld.planTageAufBaustelle : ① gemeldet seul → aucun jour ; ② deux noms → abgerechnet", () => {
    expect(planTageAufBaustelle({ weeks: WEEKS, maName: NUR_GEMELDET, baustelle: BST }).tage).toEqual([]);
    expect(planTageAufBaustelle({ weeks: WEEKS, maName: GEMELDET_ALS, baustelle: BST }).tage).toEqual([]);
    expect(planTageAufBaustelle({ weeks: WEEKS, maName: ABGERECHNET_ALS, baustelle: BST }).tage).toEqual([TAG]);
  });

  const anfrage = (id, name, pi, status) => ({ id, name, schichtId: `KW47_0_0_${pi}`, status, betragFreigegeben: 10 });
  it("kraftstoff.gegenstandsloseAnfragen : une case gemeldet seul n'a plus de personne (nicht_erschienen)", () => {
    const g = gegenstandsloseAnfragen({ weeks: WEEKS, anfragen: [
      anfrage("a-gm", NUR_GEMELDET, 0, "eingereicht"),
      anfrage("a-ab", ABGERECHNET_ALS, 1, "eingereicht"),
    ] });
    expect(g.map((x) => [x.anfrage.id, x.grund])).toEqual([["a-gm", "nicht_erschienen"]]);
  });
  it("kraftstoff.rueckzahlungsFaelle : même lecture du nom", () => {
    const f = rueckzahlungsFaelle({ weeks: WEEKS, anfragen: [
      anfrage("r-gm", NUR_GEMELDET, 0, "angenommen"),
      anfrage("r-ab", ABGERECHNET_ALS, 1, "angenommen"),
    ] });
    expect(f.map((x) => [x.anfrage.id, x.grund])).toEqual([["r-gm", "nicht_erschienen"]]);
  });
});

describe("TÉMOIN · la Doppelschicht reste sur gemeldet als (woche.js intact)", () => {
  it("une même personne GEMELDET deux fois le même jour est une Doppelschicht, même si abgerechnet dit autre chose", () => {
    const dw = woche([reihe(zelle(GEMELDET_ALS, ABGERECHNET_ALS)), reihe(zelle(GEMELDET_ALS, ZWEITER))]);
    const d = computeWeek(dw).doppel;
    expect(d.length).toBe(1);
    expect(d[0].name).toBe(GEMELDET_ALS);
    expect(d[0].list.length).toBe(2);
  });
});

// Ajout propriétaire (M4 hnmj, 22:46Z) : quand les deux noms diffèrent, l'ID est celui d'abgerechnet
// (abMaId), jamais le maId de gemeldet ; abgerechnet sans abMaId → le nom d'abgerechnet, sans id.
describe("HOTFIX 14.11 · l'id suit abgerechnet (abMaId), jamais le maId de gemeldet", () => {
  const IW = [woche([
    reihe({ ...zelle(GEMELDET_ALS, ABGERECHNET_ALS), maId: "id-gemeldet", abMaId: "id-abgerechnet" }),
    reihe({ ...zelle(NUR_GEMELDET, ZWEITER), maId: "id-nur-gemeldet" }),           // abgerechnet sans abMaId
    reihe({ ...zelle(NUR_GEMELDET, ""), maId: "id-vide" }),                         // vide = personne
  ])];
  const paare = (l) => l.map((x) => [x.name, x.maId || ""]).sort();
  it("A1 autoZeilen : (abgerechnet, abMaId) ; sans abMaId → nom d'abgerechnet, sans id ; vide → rien", () => {
    expect(paare(autoZeilen({ weeks: IW, stammdaten: {} }))).toEqual([[ABGERECHNET_ALS, "id-abgerechnet"], [ZWEITER, ""]].sort());
  });
  it("C4 planEintraegeAm : même règle", () => {
    expect(paare(planEintraegeAm(IW, TAG))).toEqual([[ABGERECHNET_ALS, "id-abgerechnet"], [ZWEITER, ""]].sort());
  });
  it("aucun lecteur ne rend un maId de gemeldet", () => {
    const alles = JSON.stringify([autoZeilen({ weeks: IW, stammdaten: {} }), planEintraegeAm(IW, TAG)]);
    for (const id of ["id-gemeldet", "id-nur-gemeldet", "id-vide"]) expect(alles.includes(id), id).toBe(false);
  });
});
