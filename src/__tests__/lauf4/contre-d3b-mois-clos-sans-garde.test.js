// ============================================================
//  LAUF 4 · D3 SECONDE FENÊTRE (contre-mesure) · `D-MOIS-CLOS-SANS-GARDE` :
//  LES TROIS PORTES DE MES DOMAINES PORTENT DÉJÀ LEUR GARDE.
//
//  CE QUE LA FILE AFFIRME. `BEFUNDE-M4-PART-D-APP.jsonl` (sur `origin/l4c-m4`)
//  porte trois lignes `defaut: "D-MOIS-CLOS-SANS-GARDE"`, un geste chacune,
//  toutes `chez: "(à attribuer)"` :
//    · `fahrgemeinschaftenRepository.aktualitaetPruefen` (fahrgemeinschaft/repository.js:1297)
//    · `zeitbefundRepository.kastenNachPlan` (zeitbefund/repository.js:878)
//    · `zeitbefundRepository.kastenNachPlanZuruecknehmen` (zeitbefund/repository.js:1008)
//
//  LA QUESTION QUI TRANCHE, celle de D1 : « RIEN NE PASSE, OU ÇA PASSE ? » —
//  jamais « y a-t-il un motif de refus ? ». Chaque porte est JOUÉE sur le
//  magasin en mémoire (MEM/DEMO), avec son TÉMOIN CONTRAIRE en mois ouvert :
//  un rouge sur un témoin qui devait être vert dirait que la MESURE est
//  fausse, pas le code.
//
//  LE VERDICT, MESURÉ LE 15.10.2026 : LES TROIS ENTRÉES SONT FAUSSES.
//  AUCUN GARDE N'EST À BÂTIR — et en bâtir un casserait un geste de masse,
//  qui par construction ne peut pas porter de motif par ligne.
//
//    ① `aktualitaetPruefen` SAUTE la pièce du mois payé (l.1309,
//       `if (await monatGeschlossen(fg.datum)) { neu.push(fg); continue; }`).
//       Mois ouvert : elle rend le constat et le statut passe à « Problem ».
//       Mois clos : elle rend `[]` et le magasin est INCHANGÉ. Le code écrit
//       lui-même pourquoi elle ne lève pas : « il passe sur toute une journée,
//       et une exception emporterait les autres Fahrten avec elle ».
//
//    ② `kastenNachPlan` ne peut JAMAIS écrire dans un mois clos, même pour un
//       rôle autorisé : elle appelle `abschlussKontext` avec `grund: ""`, donc
//       `korrekturPruefen` répond « Grund ist Pflicht », la ligne va dans
//       `uebersprungen` AVEC SON MOTIF, et `anzahl` vaut 0. C'est cohérent :
//       un geste de masse ne peut pas porter un motif par ligne.
//
//    ③ `kastenNachPlanZuruecknehmen` ÉCRIT dans un mois clos — et c'est la
//       DOCTRINE DE LA MAISON, pas un trou. `korrekturPruefen`
//       (durchfuehrung/abschluss.js:112) autorise la correction d'un mois clos
//       à quatre rôles (`einsatzleiter`, `master`, `chefin`, `teamleiter`) À
//       CONDITION d'un motif : « après Monatsabschluss = correction tardive ou
//       Nachtrag identifiée » (§9.3). Les deux refus sont mesurés ici : sans
//       motif elle LÈVE, et pour un rôle non autorisé elle saute avec
//       « dieses Profil darf eine abgeschlossene Schicht nicht ändern ». Le
//       garde fonctionne dans les trois sens.
//
//  CE BANC NE CORRIGE RIEN ET N'OUVRE AUCUN CHANTIER : il est la PREUVE du
//  verdict, et la sentinelle qui le tiendra. Si l'une de ces trois portes
//  perdait son garde, c'est ici qu'on le verrait.
//
//  UNE SEULE RÉSERVE, et je ne la transforme pas en défaut : le saut de
//  `aktualitaetPruefen` est MUET. Elle rend `[]`, indiscernable de « aucun
//  problème trouvé » — la même indiscernabilité que le `{entfernt: 0}` qui a
//  produit le faux vert de K2. Rien ne se perd (le statut reste « Bestätigt »,
//  donc le contrôle repassera), et nommer chaque saut d'un contrôle qui
//  tourne sur toute une journée ferait du bruit. À appliquer SI un lot ouvre
//  cette porte pour une autre raison, selon la règle que COORD a gardée.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { abschlussRepository, ABSCHLUSS_KEY } = await import("../../modules/abschluss/repository.js");
const FG = await import("../../modules/fahrgemeinschaft/repository.js");
const ZB = await import("../../modules/zeitbefund/repository.js");

const MONAT_ZU = "2026-11";
const TAG_ZU = "2026-11-20";
const TAG_AUF = "2026-12-05";

async function monatSchliessen(monat) {
  const v = (await S.sGet(ABSCHLUSS_KEY)) || {};
  await S.sSet(ABSCHLUSS_KEY, { ...v,
    [monat]: { monat, status: "geschlossen", von: "Wilfrid", ts: new Date().toISOString() } });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

/** Une Fahrgemeinschaft CONFIRMÉE dont le conducteur n'est plus planifié :
 *  `fgAktualitaet` y voit un `fahrer_ausgefallen`, donc le contrôle VOUDRAIT
 *  écrire. C'est ce vouloir que le mois clos doit arrêter. */
const fgSeed = async (datum) => S.sSet(FG.FAHRGN_KEY, { fahrgemeinschaften: [
  { id: "fg1", datum, status: "Bestätigt", baustelle: "B05",
    fahrer: { maId: "m03", name: "Hasan Yildiz" }, mitfahrer: [] }] });
const fgLire = async () => (((await S.sGet(FG.FAHRGN_KEY)) || {}).fahrgemeinschaften || [])[0] || {};

const eintrag = (tag) => ({ sid: "s1", tag, ort: { weekTag: 1, bi: 0, d: 0, pi: 0 },
  von: "07:00", bis: "16:00", person: { maId: "m03", name: "Hasan Yildiz" } });
const istLire = async () => (await S.sGet("state:ist", {})) || {};

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; });

// ------------------------------------------------------------
describe("① `fahrgemeinschaftenRepository.aktualitaetPruefen`", () => {
  it("TÉMOIN, mois ouvert : le contrôle écrit — le statut passe à « Problem »", async () => {
    await fgSeed(TAG_AUF);
    const r = await FG.fahrgemeinschaftenRepository.aktualitaetPruefen(
      { datum: TAG_AUF, eintraege: [], fahrzeuge: [] }, "Wilfrid");
    expect(r).toHaveLength(1);
    expect(r[0].probleme[0].typ).toBe("fahrer_ausgefallen");
    expect((await fgLire()).status).toBe("Problem");
  });

  it("MOIS CLOS : rien ne passe — elle rend `[]` et le statut ne bouge pas", async () => {
    await monatSchliessen(MONAT_ZU);
    await fgSeed(TAG_ZU);
    const r = await FG.fahrgemeinschaftenRepository.aktualitaetPruefen(
      { datum: TAG_ZU, eintraege: [], fahrzeuge: [] }, "Wilfrid");
    expect(r).toEqual([]);
    expect((await fgLire()).status).toBe("Bestätigt");
  });
});

// ------------------------------------------------------------
describe("② `zeitbefundRepository.kastenNachPlan`", () => {
  it("TÉMOIN, mois ouvert : elle pose les heures du plan", async () => {
    const r = await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_AUF)], akteur: "Wilfrid", rolle: "einsatzleiter" });
    expect(r.anzahl).toBe(1);
    expect(r.uebersprungen).toEqual([]);
    expect(Object.keys(await istLire())).toHaveLength(1);
  });

  it("MOIS CLOS : rien ne passe — `anzahl: 0`, la ligne NOMMÉE dans `uebersprungen`", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "einsatzleiter" });
    expect(r.anzahl).toBe(0);
    expect(r.gesetzt).toEqual([]);
    expect(r.uebersprungen).toHaveLength(1);
    expect(r.uebersprungen[0].name).toBe("Hasan Yildiz");
    expect(r.uebersprungen[0].grund).toMatch(/Grund ist Pflicht/);
    expect(await istLire()).toEqual({});
  });

  it("MÊME POUR UN RÔLE AUTORISÉ : la porte n'offre aucun motif, donc elle n'écrit jamais", async () => {
    await monatSchliessen(MONAT_ZU);
    const r = await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "master" });
    expect(r.anzahl).toBe(0);
    expect(r.uebersprungen[0].grund).toMatch(/Grund ist Pflicht/);
    expect(await istLire()).toEqual({});
  });
});

// ------------------------------------------------------------
describe("③ `zeitbefundRepository.kastenNachPlanZuruecknehmen`", () => {
  it("TÉMOIN, mois ouvert : le retrait passe", async () => {
    await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_AUF)], akteur: "Wilfrid", rolle: "einsatzleiter" });
    const r = await ZB.zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: [eintrag(TAG_AUF)], akteur: "Wilfrid", rolle: "einsatzleiter", grund: "Irrtum" });
    expect(r.anzahl).toBe(1);
    expect(await istLire()).toEqual({});
  });

  it("MOIS CLOS, rôle autorisé AVEC motif : ça passe — et c'est la correction tardive de §9.3", async () => {
    await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "einsatzleiter" });
    expect(Object.keys(await istLire())).toHaveLength(1);
    await monatSchliessen(MONAT_ZU);
    const r = await ZB.zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "einsatzleiter", grund: "Irrtum" });
    // `korrekturPruefen` (durchfuehrung/abschluss.js:132) nomme les quatre
    // rôles qui PEUVENT corriger un mois clos, à condition d'un motif. Ce
    // n'est donc pas un garde manquant : c'est le garde qui dit OUI.
    expect(r.anzahl).toBe(1);
    expect(r.uebersprungen).toEqual([]);
    expect(await istLire()).toEqual({});
  });

  it("MOIS CLOS, SANS motif : elle LÈVE et n'écrit rien", async () => {
    await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "einsatzleiter" });
    await monatSchliessen(MONAT_ZU);
    await expect(ZB.zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "einsatzleiter", grund: "" },
    )).rejects.toThrow(/braucht einen Grund/);
    expect(Object.keys(await istLire())).toHaveLength(1);
  });

  it("MOIS CLOS, motif mais RÔLE NON AUTORISÉ : elle saute, motif nommé, rien n'est écrit", async () => {
    await ZB.zeitbefundRepository.kastenNachPlan({ bestaetigt: true,
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "einsatzleiter" });
    await monatSchliessen(MONAT_ZU);
    const r = await ZB.zeitbefundRepository.kastenNachPlanZuruecknehmen({
      eintraege: [eintrag(TAG_ZU)], akteur: "Wilfrid", rolle: "lohn", grund: "Irrtum" });
    expect(r.anzahl).toBe(0);
    expect(r.zurueck).toEqual([]);
    expect(r.uebersprungen).toHaveLength(1);
    expect(r.uebersprungen[0].grund).toMatch(/darf eine abgeschlossene Schicht nicht ändern/);
    expect(Object.keys(await istLire())).toHaveLength(1);
  });
});
