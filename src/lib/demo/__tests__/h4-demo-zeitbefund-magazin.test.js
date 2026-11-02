// ============================================================
//  08.10.2026 · WORTLAUT 473 et 517, LOT H4 : LA MESURE SEMÉE DE LA DÉMO
//  SURVIT À « PLANZEITEN ALS IST ÜBERNEHMEN ».
//
//  Recette U-ZE-04 de la Seitenabdeckung, démo locale : la ligne dont les
//  heures réelles étaient déjà saisies perdait ses heures à l'écran dès que
//  le Kasten reprenait les Planzeiten. Cause : le chargement de la démo ne
//  posait `ist`, `anwesen` et `psaq` que dans l'état React de l'hôte ; la
//  première écriture d'une porte du Zeitbefund créait un magasin qui ne
//  portait que la case écrite, et l'écran (qui relit le magasin, clause 311)
//  passait à cette copie. Ce banc joue la chaîne entière : semis de l'hôte,
//  versement au magasin, geste, lignes relues depuis le magasin.
//
//  DONNÉES INVENTÉES : noms de fantaisie, chantier « H4-PRÜFSTAND ».
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo, sGet, sSet, sSeriell } from "../../storage.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { setSchreibRechteAktuell } from "../../roles.js";
import { emptyBlock } from "../../woche.js";
import { eKey, zeitbefundAus } from "../../../modules/zeitbefund/adapter.js";
import { zeitbefundRepository } from "../../../modules/zeitbefund/repository.js";
import { zeilenAus, gruppieren, kastenNachPlanAuftrag } from "../../../modules/zeitbefund/zeiterfassung.js";
import { demoHostMagazineVersen, HOST_MAGAZINE } from "../hostMagazine.demodata.js";

const TAG = "21.09-27.09.26";
const MONTAG_ISO = "2026-09-21";
const BAUSTELLE = "H4-PRÜFSTAND Gleis 3";
const ALMA = "Alma Ferstrand";
const BENNO = "Benno Quaritz";
const EL = { akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" };

function woche() {
  const b = emptyBlock();
  b.titles[0] = BAUSTELLE;
  b.days[0] = { ...b.days[0], uhrzeit: "06:00-14:00", kunde: "Prüfkunde", anr: "A-0009" };
  b.pers = [ALMA, BENNO].map((nom) => ({
    perDay: Array(7).fill(null).map((_, d) => ({
      funktion: d === 0 ? "150 SA" : "", gemeldet: d === 0 ? nom : "", abgerechnet: "", auto: "" })),
  }));
  return { tag: TAG, monday: new Date(2026, 8, 21).toISOString(), blocks: [b] };
}
const W = woche();

/** Les `demoStates` de l'hôte : Alma a ses heures réelles, Benno n'en a pas. */
const SAAT = () => ({
  ist: { [eKey(TAG, 0, 0, 0)]: { von: "06:10", bis: "14:25", st: "ok", ts: "2026-09-21T14:30:00.000Z", plan: 480 } },
  anwesen: { [eKey(TAG, 0, 0, 0)]: { st: "anwesend", ts: "2026-09-21T06:05:00.000Z", name: ALMA } },
  psaq: {},
});

const portes = (demo = true) => ({ demo, sGet, sSet, sSeriell });

/** Les lignes TELLES QUE L'ÉCRAN LES VOIT quand le magasin a parlé. */
async function lignesAusMagazin() {
  return zeilenAus({
    zeitbefunde: zeitbefundAus({
      anwesen: await sGet("state:anwesen", {}), ist: await sGet("state:ist", {}),
      durchfuehrung: await sGet("state:durchfuehrung", {}), antraege: [], conf: {},
      week: W, zusatz: await sGet("state:zeitbefunde", {}),
    }),
    klaerungen: [], sicht: "durchfuehrung",
  });
}
/** La ligne de l'écran avant toute écriture : le magasin est vide, l'écran lit la copie de l'hôte. */
function lignesAusHost(S) {
  return zeilenAus({
    zeitbefunde: zeitbefundAus({ anwesen: S.anwesen, ist: S.ist, durchfuehrung: {}, antraege: [], conf: {}, week: W, zusatz: {} }),
    klaerungen: [], sicht: "durchfuehrung",
  });
}
const kastenVon = (liste) => gruppieren(liste)
  .find((g) => g.baustelle === BAUSTELLE).kaesten.find((k) => k.tag === MONTAG_ISO);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  setVerlaufAkteur(null); setSchreibRechteAktuell(null);
});
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("H4 · la mesure semée de la démo survit à la reprise des Planzeiten", () => {
  it("CAUSE, gardée : sans versement, la première écriture laisse un magasin sans la mesure", async () => {
    const S = SAAT();
    const { eintraege } = kastenNachPlanAuftrag(kastenVon(lignesAusHost(S)));
    expect(eintraege.map((e) => e.person.name)).toEqual([BENNO]);
    await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege, ...EL });
    const I = await sGet("state:ist", {});
    expect(Object.keys(I), "le magasin ne porte que la case écrite : c'est le défaut mesuré").toEqual([eKey(TAG, 0, 0, 1)]);
  });

  it("avec le versement du chargement, Alma garde 06:10 à 14:25 et Benno reçoit le plan", async () => {
    const S = SAAT();
    const ecrit = await demoHostMagazineVersen(S, portes());
    expect(ecrit).toEqual(["state:ist", "state:anwesen"]);
    const { eintraege, uebersprungen } = kastenNachPlanAuftrag(kastenVon(await lignesAusMagazin()));
    expect(uebersprungen.map((u) => u.name)).toEqual([ALMA]);
    const r = await zeitbefundRepository.kastenNachPlan({ bestaetigt: true, eintraege, ...EL });
    expect(r.anzahl).toBe(1);
    const nach = await lignesAusMagazin();
    const alma = nach.find((z) => z.person.name === ALMA);
    const benno = nach.find((z) => z.person.name === BENNO);
    expect(alma.ist).toMatchObject({ von: "06:10", bis: "14:25" });
    expect(benno.ist).toMatchObject({ von: "06:00", bis: "14:00" });
    expect(alma.praesenz.status, "la présence semée reste lisible elle aussi").toBe("anwesend");
  });

  it("une écriture déjà posée au magasin l'emporte sur le semis, case par case", async () => {
    await sSet("state:ist", { [eKey(TAG, 0, 0, 0)]: { von: "07:00", bis: "15:00", ts: "2026-09-21T15:01:00.000Z" } });
    await demoHostMagazineVersen(SAAT(), portes());
    const I = await sGet("state:ist", {});
    expect(I[eKey(TAG, 0, 0, 0)]).toMatchObject({ von: "07:00", bis: "15:00" });
  });

  it("hors de la démo, rien n'est écrit ; une carte vide n'est pas versée", async () => {
    expect(await demoHostMagazineVersen(SAAT(), portes(false))).toEqual([]);
    expect(await sGet("state:ist", null)).toBe(null);
    expect(HOST_MAGAZINE).toEqual(["ist", "anwesen", "psaq"]);
  });

  it("le chargement de la démo dans App.jsx appelle le versement, juste après les cartes de l'hôte", () => {
    const src = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
    const i = src.indexOf("setIstS(S.ist||{})");
    // Lot H5 : l'appel a été regroupé avec celui des Stammdaten sous le même
    // import dynamique, les portes passant par `p`. On garde ce qui compte,
    // l'appel ET les portes qu'il reçoit, chacun cherché pour lui-même.
    const j = src.indexOf("m.demoHostMagazineVersen(S,p)");
    const portes = src.indexOf("const p={demo:DEMO,sGet,sSet,sSeriell}");
    expect(i).toBeGreaterThan(0);
    expect(portes, "les portes du versement").toBeGreaterThan(0);
    expect(j - i, "le versement suit la pose des cartes de l'hôte").toBeGreaterThan(0);
    // 728 caractères mesurés : la mémoire de maison posée au-dessus de l'appel
    // compte dans l'écart. Le fichier en fait un million, donc 900 prouve
    // toujours le VOISINAGE, pas un appel égaré quelque part.
    expect(j - i).toBeLessThan(900);
  });
});
