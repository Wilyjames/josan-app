import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  VT-LNS · STATISTIK ② — LES GESTES DU STATISTIKER, LES DEUX SENS
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md, Proprietaire, 05.09.2026) :
//   §16 — Kosten-Zuordnung (Vorschlag übernehmen · manuell · ablehnen →
//         pauschal · alle annehmen · Auswahl ablehnen · reset), Simulation,
//         Wirtschafts-Regeln, Export PDF/Excel/CSV/DATEV ;
//   §17 — LE TEST TRANSVERSAL PRINCIPAL : le Lohn de NW01 change de +100 €
//         sur une Schicht de B01 → B01 change de +100,00 € dans Statistik,
//         les autres chantiers ne bougent pas ;
//   §18 — LE TEST INVERSE : le Statistiker déplace le carburant de B01 vers
//         B02 (475,00 € depuis LNS-009 : l'avance était de 500,00 €, le
//         Tankbeleg contrôlé en a rendu 25,00 à la caisse) → Kosten, Ergebnis
//         et Marge changent ; heures, Grundlohn, Nachweis et Auszahlung de
//         NW01 sont IDENTIQUES, octet pour octet ;
//   §20 — les neuf critères PASS, un `it` chacun.
//
//  À BLANC : MEM, portes, `verlaufListe`. Aucune sonde, aucun navigateur.
//
//  CHAQUE GESTE EST RÉVERSIBLE ET SE RANGE : un test qui modifie le monde le
//  remet dans l'état où il l'a trouvé, et le vérifie. C'est ce que le cahier
//  appelle le « Rückweg ».
//
//  LA SEULE ÉCRITURE DIRECTE, ET POURQUOI : `state:ist` (le constat d'heures
//  réelles) n'a PAS de repository dans la maison — seul l'écran l'écrit
//  (`legacy/App.jsx#setIst`), et `welt/kalender.js` la nomme déjà comme telle.
//  Le §17 la pousse par la même porte que l'écran, puis la remet.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { vi } from "vitest";
import { readFileSync } from "node:fs";
import { sGet, sSet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normFin, buildGeld, registerNummern } from "../../../lib/geld.js";
import { netMinutes, rateFor } from "../../../lib/lohn.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter,
  datevZeilen } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten, nachweisMonat, azkMerkKey } from "../../../modules/lohn/nachweis.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { rentabilitaetJeBaustelle, rentabilitaetCsv, kostenZuordnungListe,
  offeneVorschlaege, effektiveZuordnung, kostenmodell, expandRecurring,
  inPeriode, ct } from "../../../modules/statistik/logic.js";
import { simulation, baustellenStatus, wirtschaftRegelnMitStandard,
  WIRTSCHAFT_REGELN_STANDARD } from "../../../modules/statistik/wirtschaft.js";
import { wirtschaftRegelnRepository, WIRTSCHAFT_REGELN_KEY } from "../../../modules/statistik/entscheidungen.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { buchungsstapelSaetze, datevBuchungenCsv } from "../../../lib/export/datev.js";
import { neuesDokument, tabelleBlock, kpiBlock, dokumentZeilen } from "../../../lib/export/dokument.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { weltBauen, stammdatenLesenNorm, alsAkteur, AKTEURE, DATENSATZ,
  baustelleName } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));
const MONATE = ["2026-09", "2026-10"];
const ANKER = new Date(2026, 9, 15);
const E2 = (x) => Math.round((+x || 0) * 100) / 100;
const KEYS = ["NW-B01", "NW-B02", "NW-B03"];
const IST_KEY = "state:ist";

let W = null;

async function kostenPositionenLesen() {
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  W.uebersichtV = u;
  W.stat = stat;
  W.schulungen = u.schulungen || [];
  W.kostenPositionen = [
    ...abgeleiteteKosten({
      material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u,
      fuhrpark: await sGet("state:fuhrpark", {}),
      unterkunft: await sGet("state:unterkunft", {}),
      mitarbeiter: W.sd.mitarbeiter,
    }),
    ...(u.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
  return W.kostenPositionen;
}

const rentabilitaet = ({ decisions, geld, extra = [] } = {}) => rentabilitaetJeBaustelle({
  einsaetze: (geld || W.geld).all, lohnBy: (geld || W.geld).lohnBy, fuelBy: {},
  erloes: (geld || W.geld).erloes, lohnTeile: (geld || W.geld).lohnTeileBy,
  kostenPositionen: [...W.kostenPositionen, ...extra],
  decisions: decisions || W.stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
  einstellungen: W.stat.einstellungen,
});
const zeile = (res, key) => res.zeilen.find((z) => z.baustelle === baustelleName(key));

/** Le tableau du Statistiker tel qu'il est APRÈS avoir relu ses décisions. */
async function rentabilitaetFrisch(geld = null) {
  W.stat = await statistikRepository.uebersicht();
  return rentabilitaet({ geld });
}

async function lohnMonat(monat, ist = null) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: ist || W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

/** Le Nachweis CHANTIER d'un homme sur les deux mois, sa chaîne AZK fermée. */
function nachweisKette(maId, ist = null) {
  const ma = W.sd.mitarbeiter.find((x) => x.id === maId);
  let vormonat = ((W.merk[azkMerkKey(maId, "2026-09")] || {}).azkVormonat) || 0;
  const out = {};
  for (const monat of MONATE) {
    const kategorien = kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage });
    const nw = nachweisMonat({ monat, name: ma.name, sd: W.sd, einsaetze: W.einsaetze,
      kategorien, azkVormonat: vormonat, ist: ist || W.ist });
    out[monat] = nw;
    vormonat = nw.azk.neu;
  }
  return out;
}

/** Les dates et catégories que l'écran passe aux gestes de masse (elles sont
 *  sous ses yeux ; les portes s'en servent pour la serrure du mois clos). */
const meta = () => ({
  ids: W.kostenPositionen.map((k) => k.id),
  daten: Object.fromEntries(W.kostenPositionen.map((k) => [k.id, k.datum])),
  kategorien: Object.fromEntries(W.kostenPositionen.map((k) => [k.id, k.kategorie])),
});

/** Remettre la file de Zuordnung dans l'état neuf : plus aucune décision. */
async function zuordnungenLeeren(grund) {
  const m = meta();
  const S = await statistikRepository.uebersicht();
  const offen = m.ids.filter((id) => S.zuordnungen[id]);
  if (!offen.length) return;
  await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenZuruecksetzen({
    kostenIds: offen, akteur: AKTEURE.statistiker.name, drole: "statistiker",
    grund, daten: m.daten, kategorien: m.kategorien }));
  W.stat = await statistikRepository.uebersicht();
}

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen("2026-10-31");
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  W = {
    weeks, sd, data, einsaetze,
    ist: await sGet(IST_KEY, {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(W.data, W.fin, { ist: W.ist, fuelwk: {} });
  await kostenPositionenLesen();
  W.monat = { "2026-09": await lohnMonat("2026-09"), "2026-10": await lohnMonat("2026-10") };
  W.rent = rentabilitaet();
}, 90000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ⑤ §16 — LA KOSTEN-ZUORDNUNG : SEPT GESTES, SEPT RETOURS
// ============================================================
describe("§16 · Kosten-Zuordnung — chaque geste, son effet et son Rückweg", () => {
  /** La position témoin : le Material de B01, 300,00 €, direct. */
  const temoin = () => W.kostenPositionen.find((k) => k.kategorie === "material"
    && k.baustelle === baustelleName("NW-B01"));

  afterAll(async () => {
    await zuordnungenLeeren("§16 beendet — der Rückweg");
    W.rent = await rentabilitaetFrisch();
  });

  // RESSERRÉ le 06.09.2026 — DÉCISION 33 (« le coût corrigé va au mois du
  // contrôle ; la position du mois clos garde l'avance, la différence contrôlée
  // se date du jour de la Prüfung »). Les deux Anfragen dont le Tankbeleg a été
  // contrôlé portent désormais un SECOND mouvement chacune : treize positions
  // deviennent quinze, sans qu'un seul euro change de camp — les totaux, eux,
  // sont vérifiés inchangés aux assertions d'argent de ce même fichier.
  // R3.4 S3 (28.10.2026) : les sept positions Kraftstoff portent leur Baustelle
  // à la source (l'Anfrage) — « automatisch zugeordnet », plus une proposition
  // ouverte. Quinze positions, huit Vorschläge ouverts ; l'argent ne bouge pas.
  it("au départ : quinze positions, huit Vorschläge ouverts + sept automatisch, tous « direkt », rien de pauschal", () => {
    const liste = kostenZuordnungListe({ kostenPositionen: W.kostenPositionen,
      decisions: W.stat.zuordnungen, einstellungen: W.stat.einstellungen,
      baustellen: W.rent.zeilen.map((z) => ({ baustelle: z.baustelle, anr: z.anr })) });
    expect(liste).toHaveLength(15);
    expect([...new Set(liste.map((x) => x.status))].sort()).toEqual(["automatisch", "vorschlag"]);
    expect(liste.filter((x) => x.status === "automatisch").every((x) => x.kategorie === "kraftstoff")).toBe(true);
    expect(liste.filter((x) => x.status === "vorschlag")).toHaveLength(8);
    expect([...new Set(liste.map((x) => x.wirkung))]).toEqual(["direkt"]);
    expect(liste.every((x) => x.zielBaustelle && !x.pauschal)).toBe(true);
    expect(offeneVorschlaege(W.kostenPositionen, W.stat.zuordnungen)).toBe(8);
  });

  it("① Vorschlag übernehmen — l'argent ne bouge pas, l'état devient « bestätigt »", async () => {
    const kp = temoin();
    const z = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: kp.id, status: "bestaetigt", akteur: AKTEURE.statistiker.name,
      drole: "statistiker", datum: kp.datum, kategorie: kp.kategorie }));
    expect(z.status).toBe("bestaetigt");
    expect(z.zugeordnetVon, "un geste porte toujours un nom (n°159)").toBe(AKTEURE.statistiker.name);
    const r = await rentabilitaetFrisch();
    for (const key of KEYS)
      expect(E2(zeile(r, key).kosten), key).toBe(ORAKEL.statistik[key].kosten);
    // Une décision prise sur quinze — décision 33, deux mouvements par Anfrage
    // contrôlée ; le nombre change, pas l'euro (vérifié juste au-dessus).
    expect(offeneVorschlaege(W.kostenPositionen, W.stat.zuordnungen)).toBe(7);
  });

  it("② manuell zuordnen — 300,00 € quittent B01 pour B02, et B03 ne bouge pas", async () => {
    const kp = temoin();
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: kp.id, status: "manuell", baustelle: baustelleName("NW-B02"),
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
      datum: kp.datum, kategorie: kp.kategorie }));
    const r = await rentabilitaetFrisch();
    // 8.975 − 300 : le Kosten de B01 est celui de l'oracle depuis la réparation
    // de LNS-009 (le Tankbeleg contrôlé au lieu de l'avance, −25,00 € ici).
    expect(E2(zeile(r, "NW-B01").kosten)).toBe(8675);
    expect(E2(zeile(r, "NW-B01").material), "la colonne Material de B01 se vide").toBe(0);
    expect(E2(zeile(r, "NW-B02").kosten)).toBe(8500);
    expect(E2(zeile(r, "NW-B02").material), "300 + 500").toBe(800);
    expect(E2(zeile(r, "NW-B03").kosten), "B03 est spectateur").toBe(6860);
    expect(E2(r.summe.kosten), "la masse ne change pas — elle change de place").toBe(24035);
    // La porte refuse une réaffectation sans cible.
    await expect(statistikRepository.zuordnungSetzen({ kostenId: kp.id, status: "manuell",
      baustelle: "", akteur: AKTEURE.statistiker.name, drole: "statistiker" }))
      .rejects.toThrow(/Baustelle/);
  });

  it("③ ablehnen → pauschal — 300,00 € se répartissent sur les trois, au centime", async () => {
    const kp = temoin();
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: kp.id, status: "abgelehnt", akteur: AKTEURE.statistiker.name,
      drole: "statistiker", datum: kp.datum, kategorie: kp.kategorie }));
    const r = await rentabilitaetFrisch();
    expect(E2(r.pauschal.gesamt)).toBe(300);
    expect(E2(r.pauschal.verteilt), "rien ne reste en route").toBe(300);
    expect(r.pauschal.items.map((x) => x.schluessel)).toEqual(["pro_kopf_tag"]);
    expect(r.pauschal.anzahlBaustellen).toBe(3);
    expect(E2(r.zeilen.reduce((s, z) => s + z.pauschalUmlage, 0))).toBe(300);
    // …au prorata des Einsatztage, jamais en parts égales (n°86).
    const tage = Object.fromEntries(r.zeilen.map((z) => [z.baustelle, z.tage]));
    const gesamtTage = Object.values(tage).reduce((s, t) => s + t, 0);
    for (const z of r.zeilen)
      expect(Math.abs(z.pauschalUmlage - 300 * (z.tage / gesamtTage)), z.baustelle).toBeLessThan(0.02);
    expect(E2(r.summe.kosten), "la masse reste 24.035 € (24.100 du cahier − 65,00 rendus)").toBe(24035);
    // La position refusée n'a plus de chantier.
    const eff = effektiveZuordnung(kp, W.stat.zuordnungen[kp.id],
      kostenmodell(W.stat.einstellungen), []);
    expect(eff).toMatchObject({ baustelle: null, pauschal: true, status: "abgelehnt" });
  });

  it("④ reset — la position retourne dans la file, et l'argent revient exactement", async () => {
    const kp = temoin();
    const m = meta();
    const r = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: [kp.id], akteur: AKTEURE.statistiker.name, drole: "statistiker",
      grund: "Zuordnung war falsch — zurück in die Prüfliste",
      daten: m.daten, kategorien: m.kategorien }));
    expect(r.zurueck).toHaveLength(1);
    expect(r.gesperrt).toEqual([]);
    const res = await rentabilitaetFrisch();
    for (const key of KEYS)
      expect(E2(zeile(res, key).kosten), key).toBe(ORAKEL.statistik[key].kosten);
    expect(res.pauschal.gesamt).toBe(0);
    expect(offeneVorschlaege(W.kostenPositionen, W.stat.zuordnungen)).toBe(8);
    // Le motif est OBLIGATOIRE : défaire une décision d'argent en est une.
    await expect(statistikRepository.zuordnungenZuruecksetzen({ kostenIds: [kp.id],
      akteur: AKTEURE.statistiker.name, drole: "statistiker", grund: "" }))
      .rejects.toThrow(/Grund/);
  });

  it("⑤ alle annehmen — quinze d'un geste, et pas un euro ne bouge", async () => {
    const m = meta();
    const r = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenEntscheiden({
      kostenIds: m.ids, status: "bestaetigt", akteur: AKTEURE.statistiker.name,
      drole: "statistiker", daten: m.daten, kategorien: m.kategorien }));
    expect(r.entschieden).toHaveLength(15);
    expect(r.gesperrt, "aucun mois n'est clos dans ce monde").toEqual([]);
    const res = await rentabilitaetFrisch();
    expect(offeneVorschlaege(W.kostenPositionen, W.stat.zuordnungen)).toBe(0);
    for (const key of KEYS)
      expect(E2(zeile(res, key).kosten), key).toBe(ORAKEL.statistik[key].kosten);
    // Repousser le même geste ne fabrique aucune ligne : rien n'a changé.
    const encore = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenEntscheiden({
      kostenIds: m.ids, status: "bestaetigt", akteur: AKTEURE.statistiker.name,
      drole: "statistiker", daten: m.daten, kategorien: m.kategorien }));
    expect(encore.entschieden).toEqual([]);
    expect(encore.unveraendert).toHaveLength(15);
  });

  it("⑥ Auswahl ablehnen — les 1.000 € de Fremdleistung partent en Pauschal-Umlage", async () => {
    const m = meta();
    const auswahl = W.kostenPositionen.filter((k) => k.kategorie === "fremdleistung").map((k) => k.id);
    expect(auswahl).toHaveLength(3);
    // Refuser exige un motif : l'argent quitte un chantier nommé.
    await expect(statistikRepository.zuordnungenEntscheiden({ kostenIds: auswahl,
      status: "abgelehnt", akteur: AKTEURE.statistiker.name, drole: "statistiker", grund: "" }))
      .rejects.toThrow(/Grund/);
    const r = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenEntscheiden({
      kostenIds: auswahl, status: "abgelehnt", akteur: AKTEURE.statistiker.name,
      drole: "statistiker", grund: "Fremdleistungen dienen allen Baustellen",
      daten: m.daten, kategorien: m.kategorien }));
    expect(r.entschieden).toHaveLength(3);
    const res = await rentabilitaetFrisch();
    expect(E2(res.pauschal.gesamt)).toBe(1000);
    expect(E2(res.summe.kosten), "la masse ne change pas").toBe(24035);
    // Les colonnes « Sonstige » sont vides ; le logement a SA colonne (R3.4 S2).
    expect(E2(zeile(res, "NW-B01").sonstige)).toBe(0);
    expect(E2(zeile(res, "NW-B02").sonstige)).toBe(0);
    expect(E2(zeile(res, "NW-B03").sonstige)).toBe(0);
    expect(E2(zeile(res, "NW-B02").unterkunft)).toBe(700);
    expect(E2(zeile(res, "NW-B03").unterkunft)).toBe(1000);
  });

  it("⑦ le Rückweg d'ensemble — tout se défait, et le journal dit qui, quoi, pourquoi", async () => {
    const m = meta();
    const r = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungenZuruecksetzen({
      kostenIds: m.ids, akteur: AKTEURE.statistiker.name, drole: "statistiker",
      grund: "Prüfung wiederholen", daten: m.daten, kategorien: m.kategorien }));
    expect(r.zurueck).toHaveLength(15);
    const res = await rentabilitaetFrisch();
    expect(Object.keys(W.stat.zuordnungen)).toHaveLength(0);
    for (const key of KEYS)
      expect(E2(zeile(res, key).kosten), key).toBe(ORAKEL.statistik[key].kosten);
    expect(res.pauschal.gesamt).toBe(0);
    const v = await verlaufListe("statistik");
    const sammel = (v || []).find((x) => x.aktion === "kosten_zuordnungen_zurueckgesetzt"
      && x.grund === "Prüfung wiederholen");
    expect(sammel, "le geste d'ensemble a sa propre ligne").toBeTruthy();
    expect(sammel.akteur).toBe(AKTEURE.statistiker.name);
    expect(sammel.nachher).toContain("15");
    // …et chaque position garde SA ligne.
    expect((v || []).filter((x) => x.aktion === "kosten_zuordnung"
      && x.grund === "Prüfung wiederholen")).toHaveLength(15);
  });

  it("la porte reste fermée à qui n'a pas le droit d'écrire les Kosten", async () => {
    await expect(statistikRepository.zuordnungSetzen({ kostenId: temoin().id,
      status: "bestaetigt", akteur: AKTEURE.lohn.name, drole: "lohn" }))
      .rejects.toThrow(/Schreibrechte/);
    expect(Object.keys((await statistikRepository.uebersicht()).zuordnungen)).toHaveLength(0);
  });
});

// ============================================================
//  ⑥ §16 — LA SIMULATION NE TOUCHE À RIEN
// ============================================================
describe("§16 · Simulation — « que se passe-t-il si… », et les données réelles ne bougent pas", () => {
  it("−1.500 € de Fremdleistung, +2.000 € d'Erlös : le résultat simulé change", () => {
    const b03 = zeile(W.rent, "NW-B03");
    // On part du cas déficitaire du cahier : B03 avec les 3.000 € en plus.
    const sim = simulation({ erloes: b03.erloes, kosten: E2(b03.kosten + 3000),
      massnahmen: [
        { label: "Fremdleistung −1.500 €", kostenDelta: -1500 },
        { label: "Erlös +2.000 €", erloesDelta: 2000 },
      ] });
    // Le cahier §16 écrit −900,00 € (−10,00 %). Deux Befunde réparés le 05.09
    // au soir déplacent ce départ, et chacun se lit séparément : LNS-001 a
    // refermé les 7 centimes de l'Erlös de B03, LNS-009 lui a rendu les 40,00 €
    // de carburant jamais dépensés. −899,93 + 0,07 + 40,00 = −860,00 €.
    expect(E2(sim.vorher.ergebnis), "avant : le déficit du §16, aux 40,00 € rendus près").toBe(-860);
    expect(E2(sim.vorher.ergebnis - 40), "…et le −900,00 € du cahier est à 40,00 € de là").toBe(-900);
    expect(sim.vorher.marge).toBe(-9.56);
    expect(E2(sim.nachher.kosten)).toBe(8360);
    expect(E2(sim.nachher.erloes)).toBe(E2(b03.erloes + 2000));
    expect(E2(sim.nachher.ergebnis)).toBe(E2(sim.nachher.erloes - 8360));
    expect(sim.nachher.marge).toBe(24);
    expect(sim.nachher.status).toBe("gruen");
    // Chaque mesure est chiffrée SÉPARÉMENT : la première ne suffit pas.
    expect(sim.schritte).toHaveLength(2);
    expect(sim.schritte[0].status).toBe("orange");
    expect(sim.schritte[1].status).toBe("gruen");
  });

  it("…et le monde relu après la simulation est EXACTEMENT celui d'avant", async () => {
    const nach = await rentabilitaetFrisch();
    for (const key of KEYS) {
      const o = ORAKEL.statistik[key];
      const z = zeile(nach, key);
      expect(E2(z.kosten), `${key} kosten`).toBe(o.kosten);
      expect(E2(z.erloes), `${key} erloes`).toBe(o.erloes);
      expect(E2(z.gewinn), `${key} gewinn`).toBe(o.gewinn);
    }
    expect(nach.summe.defizitaer, "aucune Baustelle en déficit dans le monde réel").toBe(0);
    // La simulation n'a rien écrit : ni position, ni décision, ni corbeille.
    const S = await statistikRepository.uebersicht();
    expect(S.eigeneKosten.filter((k) => k.betrag === 3000)).toHaveLength(0);
    expect(Object.keys(S.zuordnungen)).toHaveLength(0);
  });
});

// ============================================================
//  ⑦ §16 — LES WIRTSCHAFTS-REGELN REVIENNENT AU STANDARD
// ============================================================
describe("§16 · Wirtschafts-Regeln — le seuil se règle, puis « Standard herstellen »", () => {
  it("au standard, les trois chantiers sont verts", async () => {
    const regeln = await wirtschaftRegelnRepository.lesen();
    expect(regeln).toEqual(WIRTSCHAFT_REGELN_STANDARD);
    for (const z of W.rent.zeilen)
      expect(baustellenStatus({ marge: z.marge, regeln }).stufe, z.baustelle).toBe("gruen");
  });

  it("un seuil poussé à 35/25 repeint B03 en rouge — et « Standard herstellen » rend l'état d'avant", async () => {
    const vorher = await wirtschaftRegelnRepository.lesen();
    const neu = await alsAkteur(AKTEURE.statistiker, () => wirtschaftRegelnRepository.setzen(
      { margeGruen: 35, margeOrange: 25 }, AKTEURE.statistiker.name));
    expect(neu.margeGruen).toBe(35);
    expect(neu.margeOrange).toBe(25);
    const stufe = (key) => baustellenStatus({ marge: zeile(W.rent, key).marge, regeln: neu }).stufe;
    expect(stufe("NW-B03"), "23,3 % passe sous le seuil orange").toBe("rot");
    expect(stufe("NW-B02")).toBe("gruen");
    expect(stufe("NW-B01")).toBe("gruen");
    // L'échelle ne peut pas s'inverser en douce.
    await expect(wirtschaftRegelnRepository.setzen({ margeOrange: 40 }, AKTEURE.statistiker.name))
      .rejects.toThrow(/Orange/);
    // Le retour au standard exige un MOTIF — les seuils décident des couleurs.
    await expect(wirtschaftRegelnRepository.zuruecksetzen({ akteur: AKTEURE.statistiker.name, grund: "" }))
      .rejects.toThrow(/Grund/);
    const zurueck = await alsAkteur(AKTEURE.statistiker, () => wirtschaftRegelnRepository.zuruecksetzen(
      { akteur: AKTEURE.statistiker.name, grund: "Test beendet — Haus-Standard" }));
    expect(zurueck).toEqual(vorher);
    expect(await wirtschaftRegelnRepository.lesen()).toEqual(WIRTSCHAFT_REGELN_STANDARD);
    // …et la clef est VIDÉE, pas recopiée : le jour où la maison change son
    // standard, les réglages « revenus au standard » suivent.
    expect(await sGet(WIRTSCHAFT_REGELN_KEY, null)).toEqual({});
    expect(wirtschaftRegelnMitStandard(await sGet(WIRTSCHAFT_REGELN_KEY, null)))
      .toEqual(WIRTSCHAFT_REGELN_STANDARD);
    for (const z of W.rent.zeilen)
      expect(baustellenStatus({ marge: z.marge, regeln: zurueck }).stufe, z.baustelle).toBe("gruen");
    const v = await verlaufListe("statistik");
    expect((v || []).some((x) => x.aktion === "wirtschaftregeln_zurueckgesetzt")).toBe(true);
  });
});

// ============================================================
//  ⑧ §16 — LES EXPORTS, AU NIVEAU DES DONNÉES PRODUITES
// ============================================================
describe("§16 · Export — les totaux du fichier sont ceux de l'écran", () => {
  it("CSV : douze colonnes (R3.4 S2 : + Unterkunft), trois lignes et une Summe qui vaut le pied du tableau", () => {
    const txt = rentabilitaetCsv(W.rent);
    const lignes = txt.trim().split("\r\n");
    expect(lignes[0].split(";")).toEqual(["Baustelle", "Kunde", "Erloes", "Lohn", "Kraftstoff",
      "Material", "Unterkunft", "Sonstige", "Pauschal-Umlage", "Kosten", "Gewinn mit Plan", "Marge%"]);
    expect(lignes).toHaveLength(5);
    const nombre = (s) => E2(+String(s).replace(/\./g, "").replace(",", "."));
    for (const key of KEYS) {
      const c = lignes.find((l) => l.startsWith(baustelleName(key))).split(";");
      const z = zeile(W.rent, key);
      expect(nombre(c[2]), `${key} Erlös`).toBe(E2(z.erloes));
      expect(nombre(c[3]), `${key} Lohn`).toBe(E2(z.lohn));
      expect(nombre(c[5]), `${key} Material`).toBe(E2(z.material));
      expect(nombre(c[6]), `${key} Unterkunft`).toBe(E2(z.unterkunft));
      expect(nombre(c[9]), `${key} Kosten`).toBe(E2(z.kosten));
      expect(nombre(c[10]), `${key} Gewinn`).toBe(E2(z.gewinn));
    }
    const s = lignes[4].split(";");
    expect(s[0]).toBe("Summe");
    expect(nombre(s[3]), "Lohn").toBe(18000);
    expect(nombre(s[9]), "Kosten Gesamt (24.100 du cahier §14 − 65,00 rendus, LNS-009)").toBe(24035);
    expect(nombre(s[10]), "Gewinn").toBe(E2(W.rent.summe.gewinn));
    // La ligne Summe du fichier EST celle de l'écran, colonne par colonne.
    expect([2, 3, 4, 5, 6, 7, 8, 9, 10].map((i) => nombre(s[i])))
      .toEqual([W.rent.summe.erloes, W.rent.summe.lohn, W.rent.summe.kraftstoff,
        W.rent.summe.material, W.rent.summe.unterkunft, W.rent.summe.sonstige, W.rent.summe.pauschalUmlage,
        W.rent.summe.kosten, W.rent.summe.gewinn].map(E2));
  });

  // RESSERRÉ le 06.09.2026 — DÉCISION 33 : deux mouvements par Anfrage
  // contrôlée, donc deux écritures. Le TOTAL des charges, lui, ne change pas
  // (6.035,00 €) — c'est ce que ce banc tient depuis LNS-009.
  it("DATEV Buchungen : trois recettes et quinze charges, chacune datée et référencée", () => {
    const inP = (d) => !!d && inPeriode(d, "jahr", ANKER);
    const positionen = expandRecurring(W.kostenPositionen).filter((k) => k && inP(k.datum));
    const manuelle = (W.fin.rechnungen || []).filter((r) => inP(r.datum));
    const saetze = buchungsstapelSaetze({ regRows: [], manuelle,
      usedNr: registerNummern([]), ausgaben: (W.fin.ausgaben || []).filter((a) => inP(a.datum)),
      positionen });
    expect(saetze).toHaveLength(18);
    const erloes = saetze.filter((s) => /manuell erfasst/.test(s.buchungstext));
    expect(erloes).toHaveLength(3);
    expect(E2(erloes.reduce((s, x) => s + x.betrag, 0)), "les trois Rechnungen").toBe(41000);
    const kosten = saetze.filter((s) => !/manuell erfasst/.test(s.buchungstext));
    expect(kosten).toHaveLength(15);
    expect(E2(kosten.reduce((s, x) => s + x.betrag, 0)),
      "les 6.100 € du cahier §14, moins les 65,00 € que le Beleg contrôlé a rendus (LNS-009)")
      .toBe(6035);
    // Chaque écriture porte son chantier et sa date, et rien n'est à zéro.
    // RESSERRÉ le 06.09.2026 — DÉCISION 33. Une Belegdifferenz NÉGATIVE est un
    // avoir : l'argent revient. La règle du fichier est déjà tranchée (Q50,
    // Proprietaire) — « un montant négatif sort au DATEV en "H" avec sa valeur
    // absolue » — et c'est `datevBuchungenCsv` qui l'applique, sur la ligne
    // écrite ; l'écriture intermédiaire, elle, garde son signe. Ce banc tient
    // donc les deux : jamais un zéro, et le FICHIER porte le bon sens.
    for (const s of saetze) {
      expect(s.sollHaben).toBe("S");
      expect(s.datum, s.buchungstext).toBeTruthy();
      expect(s.betrag, s.buchungstext).not.toBe(0);
      if (s.betrag < 0) expect(s.buchungstext, "seule une correction est un avoir")
        .toMatch(/Belegdifferenz/);
    }
    const negativ = saetze.filter((s) => s.betrag < 0);
    expect(negativ, "les deux Belegdifferenzen de NW01 et NW03").toHaveLength(2);
    const csv = datevBuchungenCsv(saetze, { bezeichnung: "Josan 2026" });
    const lignes = csv.split("\r\n").filter(Boolean);
    expect(lignes[0]).toMatch(/^"EXTF";700;21;"Buchungsstapel"/);
    expect(lignes[1], "la ligne des noms de colonnes").toMatch(/^"Umsatz \(ohne Soll\/Haben-Kz\)"/);
    expect(lignes.length - 2, "une ligne par écriture, pas une de plus").toBe(saetze.length);
    // Q50 : dans le FICHIER, l'avoir porte sa valeur absolue et le « H ».
    const avoirs = lignes.slice(2).filter((l) => l.split(";")[1] === '"H"');
    expect(avoirs, "deux avoirs, ceux des Belegdifferenzen").toHaveLength(2);
    for (const l of avoirs) expect(l.split(";")[0], l).not.toMatch(/^-/);
  });

  it("…et le fichier comptable et l'écran disent enfin le même Erlös : LNS-001 refermé", () => {
    // RESSERRÉ (BEFUND LNS-001, réparé le 05.09 au soir). Ce banc gardait
    // l'écart mesuré : 41.000,07 € au tableau contre 41.000,00 € facturés —
    // sept centimes nés de la répartition, et deux exports du même écran qui ne
    // disaient pas le même total. Il garde maintenant la promesse qui l'a
    // remplacé, et il la vérifie ligne par ligne : la somme des parts EST le
    // montant facturé, chantier par chantier et au pied.
    const facture = E2((W.fin.rechnungen || []).reduce((s, r) => s + (+r.betrag || 0), 0));
    expect(facture, "ce que les trois Rechnungen portent").toBe(41000);
    expect(E2(W.rent.summe.erloes), "ce que le tableau rend").toBe(41000);
    expect(E2(W.rent.summe.erloes - facture), "plus un centime né de la répartition").toBe(0);
    for (const key of KEYS)
      expect(E2(zeile(W.rent, key).erloes), key).toBe(ORAKEL.erloes_soll[key]);
  });

  it("PDF et Excel : le modèle de document porte les mêmes chiffres que le tableau", () => {
    // Le gabarit commun de la maison (`lib/export/dokument.js`) — celui que le
    // moteur PDF rend et que l'Excel premium reprend.
    const dok = neuesDokument({
      titel: "Rentabilität je Baustelle", untertitel: "Jahr — 2026",
      meta: [["Zeitraum", W.rent.ankerKey], ["Baustellen", String(W.rent.zeilen.length)]],
      querformat: true,
      bloecke: [
        kpiBlock([{ label: "Erlös", wert: W.rent.summe.erloes },
          { label: "Kosten", wert: W.rent.summe.kosten },
          { label: "Gewinn", wert: W.rent.summe.gewinn },
          { label: "Baustellen im Minus", wert: String(W.rent.summe.defizitaer) }]),
        tabelleBlock({
          titel: "RENTABILITÄT JE BAUSTELLE",
          kopf: ["Baustelle", "Kunde", "Erlös", "Lohn", "Kraftstoff", "Material",
            "Sonstige", "Pauschal-Umlage", "Kosten", "Gewinn mit Plan", "Marge %"],
          zeilen: W.rent.zeilen.map((r) => [r.baustelle, r.kunde, r.erloes, r.lohn,
            r.kraftstoff, r.material, r.sonstige, r.pauschalUmlage, r.kosten, r.gewinn, r.marge]),
          summe: ["Summe", "", W.rent.summe.erloes, W.rent.summe.lohn, W.rent.summe.kraftstoff,
            W.rent.summe.material, W.rent.summe.sonstige, W.rent.summe.pauschalUmlage,
            W.rent.summe.kosten, W.rent.summe.gewinn, W.rent.summe.marge],
        }),
      ],
    });
    expect(dokumentZeilen(dok)).toBe(3);
    const t = dok.bloecke.find((b) => b.typ === "tabelle");
    expect(t.zeilen.every((z) => z.length === t.kopf.length), "chaque ligne a ses colonnes").toBe(true);
    expect(t.summe, "…et le pied aussi").toHaveLength(t.kopf.length);
    expect(t.summe[8]).toBe("24035");
    expect(t.summe[3]).toBe("18000");
    expect(dok.marke, "l'en-tête de marque est là").toBeTruthy();
  });
});

// ============================================================
//  ⑨ §17 — LE TEST TRANSVERSAL PRINCIPAL : LOHN → STATISTIK
// ============================================================
describe("§17 · +100 € sur une Schicht de B01 → B01 change de +100,00 € dans Statistik", () => {
  /** La Schicht témoin : NW01, code 100 SI (taux nu, aucun Zuschlag),
   *  06:00–16:00 sur B01, un jour ouvré, sans Ist déjà tranché. */
  const opfer = () => W.einsaetze
    .filter((e) => e.name.startsWith("NW01") && e.baustelle === baustelleName("NW-B01")
      && e.funktion === "100 SI" && e.net === 540 && !W.ist[e.id])
    .sort((a, b) => a.date - b.date)[0];
  /** L'heure de fin qui rend EXACTEMENT `netto` minutes payées, Pausenregel
   *  de la maison appliquée. C'est le net qui paie, jamais le brut. */
  const bisFuerNetto = (von, netto) => {
    for (let brut = netto; brut <= netto + 180; brut++) {
      const t = 6 * 60 + brut;
      const bis = `${String(Math.floor(t / 60) % 24).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`;
      if (netMinutes(von, bis) === netto) return bis;
    }
    throw new Error("keine Brutto-Zeit ergibt " + netto + " Netto-Minuten");
  };

  let vorher = null;
  let nachher = null;

  it("le geste : l'Ist de la Schicht s'allonge de 5,00 h au taux de 20,00 €", async () => {
    const e = opfer();
    expect(e, "il faut une Schicht témoin").toBeTruthy();
    const satz = rateFor(W.sd, "nw01", "100 SI");
    expect(satz, "100 SI : Grundlohn nu, aucun Funktionszusatz").toBe(20);
    const bis = bisFuerNetto("06:00", e.net + 300);
    expect(bis, "06:00 → 21:00, 15 h brutes − 60 min de pause").toBe("21:00");
    expect(netMinutes("06:00", bis) - e.net, "300 minutes de plus").toBe(300);
    expect(E2((300 / 60) * satz), "…soit exactement 100,00 €").toBe(100);

    vorher = { rent: rentabilitaet(), lohn: await lohnMonat("2026-09") };
    await sSet(IST_KEY, { ...W.ist,
      [e.id]: { st: "ok", von: "06:00", bis, wer: AKTEURE.einsatzleiter.name,
        ts: "2026-09-14T20:00:00.000Z" } });
    const istNeu = await sGet(IST_KEY, {});
    expect(istNeu[e.id].bis, "le constat est bien dans le magasin").toBe("21:00");
    const geldNeu = buildGeld(W.data, W.fin, { ist: istNeu, fuelwk: {} });
    nachher = { rent: rentabilitaet({ geld: geldNeu }), lohn: await lohnMonat("2026-09", istNeu) };
  });

  it("la paie de NW01 monte de 100,00 € — Grundlohn, pas Zuschlag", () => {
    const a = vorher.lohn.rows.find((x) => x.maId === "nw01");
    const b = nachher.lohn.rows.find((x) => x.maId === "nw01");
    expect(E2(b.grund - a.grund)).toBe(100);
    expect(E2(b.zuschlagSum - a.zuschlagSum), "aucune majoration : jour ouvré, avant 22 h").toBe(0);
    expect(E2(b.brutto - a.brutto)).toBe(100);
    expect(b.netMin - a.netMin, "300 minutes de plus au compteur d'heures").toBe(300);
    // Les deux autres n'ont pas bougé.
    for (const id of ["nw02", "nw03"])
      expect(nachher.lohn.rows.find((x) => x.maId === id).brutto)
        .toBe(vorher.lohn.rows.find((x) => x.maId === id).brutto);
  });

  it("B01 change de +100,00 € — et B02 et B03 ne bougent pas d'un centime", () => {
    expect(E2(zeile(nachher.rent, "NW-B01").lohn - zeile(vorher.rent, "NW-B01").lohn)).toBe(100);
    expect(E2(zeile(nachher.rent, "NW-B01").lohn)).toBe(8100);
    expect(E2(zeile(nachher.rent, "NW-B01").kosten - zeile(vorher.rent, "NW-B01").kosten)).toBe(100);
    for (const key of ["NW-B02", "NW-B03"]) {
      expect(E2(zeile(nachher.rent, key).lohn - zeile(vorher.rent, key).lohn), `${key} lohn`).toBe(0);
      expect(E2(zeile(nachher.rent, key).kosten - zeile(vorher.rent, key).kosten), `${key} kosten`).toBe(0);
    }
    // L'Erlös ne bouge pas non plus : ce n'est pas lui qu'on a touché.
    expect(E2(nachher.rent.summe.erloes)).toBe(E2(vorher.rent.summe.erloes));
    expect(E2(nachher.rent.summe.lohn - vorher.rent.summe.lohn)).toBe(100);
    // …et le même euro des deux côtés : la paie et le chantier restent collés.
    expect(E2(nachher.rent.summe.lohn)).toBe(18100);
  });

  it("le Rückweg : l'Ist retiré, le monde revient exactement à 8.000 / 6.000 / 4.000", async () => {
    await sSet(IST_KEY, W.ist);
    const istZurueck = await sGet(IST_KEY, {});
    expect(Object.keys(istZurueck)).toHaveLength(Object.keys(W.ist).length);
    W.geld = buildGeld(W.data, W.fin, { ist: istZurueck, fuelwk: {} });
    W.rent = rentabilitaet();
    for (const key of KEYS)
      expect(E2(zeile(W.rent, key).lohn), key).toBe(ORAKEL.lohn_chantier_je_baustelle[key]);
    W.monat = { "2026-09": await lohnMonat("2026-09"), "2026-10": await lohnMonat("2026-10") };
    expect(W.monat["2026-09"].rows.find((x) => x.maId === "nw01").brutto)
      .toBe(ORAKEL.lohn_brut_je_mitarbeiter.NW01["2026-09"]);
  });
});

// ============================================================
//  ⑩ §18 — LE TEST INVERSE : STATISTIK NE TOUCHE JAMAIS LE LOHN
// ============================================================
describe("§18 · le Statistiker déplace le carburant de B01 vers B02 — la paie ne bouge pas", () => {
  let avant = null;

  /** Les positions de carburant de B01 : 400 € (§14, avance non contrôlée)
   *  + 100 € (l'avance du §9) − 25 € (la Belegdifferenz du Tankbeleg CONTRÔLÉ,
   *  rendue par la Lohnart 2000, BEFUND LNS-009). Ensemble, exactement
   *  475,00 €. RESSERRÉ le 06.09.2026 — DÉCISION 33 : l'avance et sa correction
   *  sont DEUX mouvements datés chacun de son jour, plus un seul chiffre
   *  rétrodaté. Le montant à déplacer, lui, ne change pas d'un centime. */
  const fuelB01 = () => W.kostenPositionen.filter((k) => k.kategorie === "kraftstoff"
    && k.baustelle === baustelleName("NW-B01"));

  it("l'empreinte de la paie AVANT le geste", async () => {
    const kp = fuelB01();
    expect(kp).toHaveLength(3);
    expect(E2(kp.reduce((s, k) => s + (+k.betrag || 0), 0)), "475,00 € à déplacer").toBe(475);
    expect(E2(kp.reduce((s, k) => s + (+k.vorschuss || 0), 0)), "…pour 500,00 € d'avance libérée").toBe(500);
    avant = {
      lohn: JSON.stringify(MONATE.map((m) => W.monat[m].rows.find((x) => x.maId === "nw01"))),
      nachweis: JSON.stringify(nachweisKette("nw01")),
      datev: JSON.stringify(MONATE.map((m) => datevZeilen(W.monat[m], W.sd)
        .filter((z) => z.name.startsWith("NW01")))),
      rent: W.rent,
    };
    expect(avant.lohn.length).toBeGreaterThan(100);
  });

  it("Kosten, Ergebnis et Marge changent des deux côtés", async () => {
    for (const kp of fuelB01())
      await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
        kostenId: kp.id, status: "manuell", baustelle: baustelleName("NW-B02"),
        akteur: AKTEURE.statistiker.name, drole: "statistiker",
        datum: kp.datum, kategorie: kp.kategorie }));
    const nach = await rentabilitaetFrisch();
    const b01 = zeile(nach, "NW-B01"), b02 = zeile(nach, "NW-B02"), b03 = zeile(nach, "NW-B03");
    expect(E2(b01.kosten), "8.975 − 475").toBe(8500);
    expect(E2(b01.kraftstoff), "la colonne Kraftstoff de B01 se vide").toBe(0);
    expect(E2(b01.gewinn)).toBe(E2(zeile(avant.rent, "NW-B01").gewinn + 475));
    expect(b01.marge, "50,1 % → 52,8 %").toBe(52.8);
    expect(E2(b02.kosten), "8.200 + 475").toBe(8675);
    expect(E2(b02.kraftstoff), "700 + 475").toBe(1175);
    expect(E2(b02.gewinn)).toBe(E2(zeile(avant.rent, "NW-B02").gewinn - 475));
    expect(b02.marge, "41,4 % → 38,0 %").toBe(38);
    expect(E2(b03.kosten), "B03 n'est pas concerné").toBe(6860);
    expect(E2(nach.summe.kosten), "la masse ne change pas — elle change de chantier").toBe(24035);
    expect(E2(nach.summe.lohn), "et le Lohn ne bouge évidemment pas").toBe(18000);
  });

  it("heures, Grundlohn, Nachweis et Auszahlung de NW01 : IDENTIQUES, octet pour octet", async () => {
    const lohn = { "2026-09": await lohnMonat("2026-09"), "2026-10": await lohnMonat("2026-10") };
    expect(JSON.stringify(MONATE.map((m) => lohn[m].rows.find((x) => x.maId === "nw01"))))
      .toBe(avant.lohn);
    expect(JSON.stringify(nachweisKette("nw01")), "le Stundenzettel ne bouge pas d'un caractère")
      .toBe(avant.nachweis);
    expect(JSON.stringify(MONATE.map((m) => datevZeilen(lohn[m], W.sd)
      .filter((z) => z.name.startsWith("NW01"))))).toBe(avant.datev);
    // …et les nombres qui comptent, nommés un par un.
    const a = lohn["2026-09"].rows.find((x) => x.maId === "nw01");
    expect(a.netMin, "les heures").toBe(W.monat["2026-09"].rows.find((x) => x.maId === "nw01").netMin);
    expect(a.grund, "le Grundlohn").toBe(3223.2);
    expect(a.auszahlung, "l'Auszahlung").toBe(ORAKEL.auszahlung.NW01["2026-09"]);
    expect(E2(nachweisKette("nw01")["2026-09"].lohnkosten.stdUndZulagen))
      .toBe(ORAKEL.nachweis_stdUndZulagen.NW01["2026-09"]);
  });

  it("le Rückweg : la Zuordnung revient, et les Kosten avec elle", async () => {
    await zuordnungenLeeren("§18 beendet — Zuordnung zurück auf B01");
    W.rent = await rentabilitaetFrisch();
    for (const key of KEYS)
      expect(E2(zeile(W.rent, key).kosten), key).toBe(ORAKEL.statistik[key].kosten);
    expect(E2(zeile(W.rent, "NW-B01").kraftstoff)).toBe(475);
    expect(zeile(W.rent, "NW-B01").marge).toBe(50.1);
  });
});

// ============================================================
//  ⑪ §20 — LES NEUF CRITÈRES PASS, UN `it` CHACUN
// ============================================================
describe("§20 · les neuf critères PASS du cahier", () => {
  it("① Lohn → Nachweis : identique — les six documents le sont (LNS-002, LNS-004 réparés)", () => {
    // 22.10.2026, ordre de Proprietaire : depuis le Stichtag le Brutto porte AUSSI
    // le plancher de 8 h (Lohnart 1006), et le document le NOMME
    // (`lohnkosten.mindest`) — le critère ① s'étend, il ne se tait pas.
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE) {
        const lk = kette[monat].lohnkosten;
        expect(E2(lk.stdUndZulagen + (lk.mindest || 0)), `${m.name} ${monat}`)
          .toBe(W.monat[monat].rows.find((x) => x.maId === m.id).brutto);
      }
    }
  });

  it("② Lohnkosten → Statistik : identiques", () => {
    const parBaustelle = W.rent.zeilen.reduce((s, z) => s + ct(z.lohn), 0);
    const parMann = MONATE.reduce((s, monat) => s + W.monat[monat].rows
      .reduce((t, A) => t + ct(A.grund) + ct(A.zuschlagSum), 0), 0);
    expect(parBaustelle).toBe(parMann);
    expect(parBaustelle).toBe(1800000);
  });

  it("③ Kostenquellen → Statistik : aucune perte, aucune duplication", () => {
    const ids = W.kostenPositionen.map((k) => k.id);
    expect(new Set(ids).size).toBe(ids.length);
    // 6.100 € au cahier §14 ; 6.035 € depuis LNS-009 — les 65,00 € de l'avance
    // non dépensée sont rentrés en caisse par la Lohnart 2000, et les porter au
    // chantier les compterait deux fois. Ce que ce critère garde, c'est que les
    // DEUX côtés disent le même nombre : aucune perte, aucune duplication.
    expect(E2(W.kostenPositionen.reduce((s, k) => s + (+k.betrag || 0), 0))).toBe(6035);
    expect(E2(W.rent.summe.kosten - W.rent.summe.lohn)).toBe(6035);
    // RESSERRÉ le 06.09.2026 — DÉCISION 33. L'avance libérée se lit sur les
    // positions d'AVANCE ; les corrections (`kraftstoff_belegdifferenz`) sont
    // l'autre moitié du fait et ne sont pas des avances — les additionner ici
    // rendrait le montant CONTRÔLÉ, pas ce que la maison avait libéré.
    expect(E2(W.kostenPositionen
      .filter((k) => k.quelle !== "kraftstoff_belegdifferenz")
      .reduce((s, k) => s + (+k.vorschuss || +k.betrag || 0), 0)),
    "et l'avance libérée, elle, vaut toujours les 6.100 € du cahier").toBe(6100);
    expect(W.rent.pauschal.nichtUmgelegt + W.rent.pauschal.nichtZugeordnet).toBe(0);
  });

  it("④ Erlös → Baustelle : correct — les trois portent leur facture au centime (LNS-001 réparé)", () => {
    for (const key of KEYS)
      expect(E2(zeile(W.rent, key).erloes), key).toBe(ORAKEL.erloes_soll[key]);
  });

  it("⑤ Statistik → Ergebnis / Marge : correct", () => {
    for (const key of KEYS) {
      const z = zeile(W.rent, key);
      expect(E2(z.gewinn), `${key} gewinn`).toBe(E2(z.erloes - z.kosten));
      expect(z.marge, `${key} marge`).toBe(Math.round((z.gewinn / z.erloes) * 1000) / 10);
    }
    expect(E2(W.rent.summe.gewinn)).toBe(E2(W.rent.summe.erloes - W.rent.summe.kosten));
  });

  it("⑥ modification Lohn → Statistik se met à jour", async () => {
    const e = W.einsaetze
      .filter((x) => x.name.startsWith("NW01") && x.baustelle === baustelleName("NW-B01")
        && x.funktion === "100 SI" && x.net === 540 && !W.ist[x.id])
      .sort((a, b) => a.date - b.date)[0];
    const avant = E2(zeile(W.rent, "NW-B01").lohn);
    await sSet(IST_KEY, { ...W.ist, [e.id]: { st: "ok", von: "06:00", bis: "21:00",
      wer: AKTEURE.einsatzleiter.name, ts: "2026-09-14T20:00:00.000Z" } });
    const geld = buildGeld(W.data, W.fin, { ist: await sGet(IST_KEY, {}), fuelwk: {} });
    expect(E2(zeile(rentabilitaet({ geld }), "NW-B01").lohn - avant)).toBe(100);
    await sSet(IST_KEY, W.ist);
    W.geld = buildGeld(W.data, W.fin, { ist: await sGet(IST_KEY, {}), fuelwk: {} });
    W.rent = rentabilitaet();
    expect(E2(zeile(W.rent, "NW-B01").lohn)).toBe(avant);
  });

  it("⑦ modification Statistik → ne touche jamais Lohn ni Nachweis", async () => {
    const empreinte = JSON.stringify({
      lohn: MONATE.map((m) => W.monat[m].rows),
      nachweis: DATENSATZ.mitarbeiter.map((m) => nachweisKette(m.id)),
    });
    const kp = W.kostenPositionen.find((k) => k.kategorie === "kraftstoff"
      && k.baustelle === baustelleName("NW-B01"));
    await alsAkteur(AKTEURE.statistiker, () => statistikRepository.zuordnungSetzen({
      kostenId: kp.id, status: "manuell", baustelle: baustelleName("NW-B03"),
      akteur: AKTEURE.statistiker.name, drole: "statistiker",
      datum: kp.datum, kategorie: kp.kategorie }));
    const nach = await rentabilitaetFrisch();
    expect(E2(zeile(nach, "NW-B03").kosten), "le Statistiker a bien bougé de l'argent")
      .not.toBe(ORAKEL.statistik["NW-B03"].kosten);
    const lohn = { "2026-09": await lohnMonat("2026-09"), "2026-10": await lohnMonat("2026-10") };
    expect(JSON.stringify({ lohn: MONATE.map((m) => lohn[m].rows),
      nachweis: DATENSATZ.mitarbeiter.map((m) => nachweisKette(m.id)) })).toBe(empreinte);
    await zuordnungenLeeren("§20 ⑦ beendet");
    W.rent = await rentabilitaetFrisch();
    expect(E2(zeile(W.rent, "NW-B03").kosten)).toBe(ORAKEL.statistik["NW-B03"].kosten);
  });

  it("⑧ Nachweis rempli au maximum", () => {
    const codes = new Set();
    for (const m of DATENSATZ.mitarbeiter) {
      const kette = nachweisKette(m.id);
      for (const monat of MONATE) {
        const nw = kette[monat];
        expect(nw.kontrollen.zeilenGleichZaehler, `${m.name} ${monat}`).toBe(true);
        for (const [code, std] of Object.entries(nw.zaehler.funktionen)) if (std > 0) codes.add(code);
      }
    }
    expect(codes.size, "les treize codes de fonction sont vivants").toBe(13);
    const sept = nachweisKette("nw01")["2026-09"];
    for (const kat of ["krank", "urlaub", "up"]) expect(sept.zaehler.kategorien[kat], kat).toBe(8);
    expect(sept.lohnkosten.vma).toBe(ORAKEL.vma["2026-09"].NW01);
    expect(sept.azk).toMatchObject(ORAKEL.azk.NW01["2026-09"]);
    const okt = nachweisKette("nw01")["2026-10"];
    const z = okt.zeilen.find((x) => x.datum === "2026-10-03");
    expect(z.nz, "NZ").toBeGreaterThan(0);
    expect(z.fz, "FZ").toBeGreaterThan(0);
    expect(z.sz, "SZ").toBeGreaterThan(0);
  });

  it("⑨ B03 est détecté comme déficit après l'ajout de la Fremdleistung", async () => {
    const pos = await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenSpeichern({
      kategorie: "fremdleistung", bezeichnung: DATENSATZ.fremdleistung_test.bezeichnung,
      betrag: 3000, datum: "2026-10-31", baustelle: baustelleName("NW-B03"),
      wirkung: "direkt", rhythmus: "einmalig",
      akteur: AKTEURE.statistiker.name, drole: "statistiker" }));
    try {
      await kostenPositionenLesen();
      const r = rentabilitaet();
      expect(zeile(r, "NW-B03").defizit).toBe(true);
      // Cahier §16 : 9.900 € et −10 %. LNS-009 a rendu 40,00 € à la caisse.
      expect(E2(zeile(r, "NW-B03").kosten)).toBe(9860);
      expect(zeile(r, "NW-B03").marge).toBe(-9.6);
      expect(r.summe.defizitaer).toBe(1);
      expect(zeile(r, "NW-B01").defizit).toBe(false);
      expect(zeile(r, "NW-B02").defizit).toBe(false);
    } finally {
      await alsAkteur(AKTEURE.statistiker, () => statistikRepository.eigeneKostenLoeschen(
        pos.id, AKTEURE.statistiker.name, { drole: "statistiker", grund: "§20 ⑨ beendet" }));
      await kostenPositionenLesen();
      W.rent = rentabilitaet();
    }
  });
});

// ============================================================
//  LE BEFUNDE DE CE BANC
// ============================================================
describe("BEFUNDE — ce que les exports ont mis au jour", () => {
  /** Le corps de `RentabilitaetTab` — c'est lui qui compose le PDF et l'Excel.
   *  Sans DOM dans ce module, la donnée produite se lit à sa source. */
  const tab = () => {
    const src = readFileSync(new URL(
      "../../../modules/statistik/components/StatistikBereich.jsx", import.meta.url), "utf8");
    const i = src.indexOf("export function RentabilitaetTab");
    expect(i, "RentabilitaetTab doit exister").toBeGreaterThan(0);
    //  16.10.2026 : la fenetre etait de 9000 octets et le composant a grandi
    //  (BUGS-947) — le pied `summe:` est sorti de la fenetre et le banc a
    //  compte ZERO pied au lieu de deux. Une fenetre fixe est une dette
    //  (loi de L13) : la borne se DERIVE — du debut du composant au composant
    //  suivant, quel que soit son poids.
    const fin = src.indexOf("export function", i + 1);
    return src.slice(i, fin === -1 ? src.length : fin);
  };
  /** Le nombre d'éléments de premier niveau d'un littéral de tableau. */
  const felder = (src, start) => {
    expect(start, "l'ancre doit être trouvée").toBeGreaterThanOrEqual(0);
    let d = 0, n = 0, q = null, gesehen = false;
    for (let i = start; i < src.length; i++) {
      const c = src[i];
      if (q) { if (c === "\\") { i++; continue; } if (c === q) q = null; continue; }
      if (c === '"' || c === "'" || c === "`") { q = c; gesehen = true; continue; }
      if (c === "[" || c === "(" || c === "{") { d++; if (d === 1) { n = 0; gesehen = false; } continue; }
      if (c === "]" || c === ")" || c === "}") { d--; if (d === 0) return gesehen || n ? n + 1 : 0; continue; }
      if (c === "," && d === 1) { n++; continue; }
      if (d === 1 && !/\s/.test(c)) gesehen = true;
    }
    return -1;
  };

  it("BEFUND LNS-008 — la ligne Summe du PDF et de l'Excel a une colonne de moins que l'en-tête", () => {
    // Le n°77 avait déjà remis Material dans ce tableau (« un tableau de coûts
    // dont les colonnes ne font pas le total ne se vérifie pas ») — il l'a
    // remis dans l'EN-TÊTE et dans les LIGNES, pas dans le pied. Les deux
    // exports premium composaient donc onze colonnes et un total de dix : à
    // partir de Material, chaque montant du pied s'affichait sous l'en-tête de
    // son voisin de gauche, et « Marge % » restait vide. RÉPARÉ le 05.09 au
    // soir ; l'assertion de l'attendu n'a pas bougé d'un caractère.
    // Attendu : le pied a autant de cellules que l'en-tête.
    const seg = tab();
    const kopf = felder(seg, seg.indexOf("const kopf = ["));
    let p = -1;
    const summen = [];
    while ((p = seg.indexOf('summe: [tt("Summe")', p + 1)) !== -1) summen.push(felder(seg, p));
    expect(summen, "un pied par export premium — PDF et Excel").toHaveLength(2);
    for (const s of summen) expect(s).toBe(kopf);
  });

  it("…et les cinq listes comptent enfin DOUZE (R3.4 S2) : en-tête, lignes, pied, alignement, format, largeurs", () => {
    // RESSERRÉ (BEFUND LNS-008, réparé le 05.09 au soir). Ce banc gardait la
    // mesure d'avant — en-tête 11, lignes 11, pied 10, sur les DEUX exports —
    // et les trois voisines du même oubli : `ausrichtung` (PDF), `format` et
    // `breiten` (Excel) comptaient elles aussi dix colonnes pour onze. Il garde
    // maintenant ce qui les a remplacées, et il les compte TOUTES : le n°77
    // avait remis Material dans l'en-tête et dans les lignes et l'avait oublié
    // partout ailleurs — c'est en comptant une seule des listes qu'on laisse le
    // trou se rouvrir.
    const seg = tab();
    const kopf = felder(seg, seg.indexOf("const kopf = ["));
    expect(kopf, "Baustelle · Kunde · Erlös · Lohn · Kraftstoff · Material · Unterkunft (R3.4 S2) "
      + "· Sonstige · Pauschal · Kosten · Gewinn · Marge %").toBe(12);
    const pdfZeilen = seg.indexOf("zeilen: res.zeilen.map((r) => [");
    expect(felder(seg, pdfZeilen + "zeilen: res.zeilen.map((r) => ".length),
      "les lignes de données").toBe(12);
    let p = -1;
    const summen = [];
    while ((p = seg.indexOf('summe: [tt("Summe")', p + 1)) !== -1) summen.push(felder(seg, p));
    expect(summen, "un pied par export premium — PDF et Excel").toHaveLength(2);
    expect(summen, "PDF et Excel portent la même colonne").toEqual([kopf, kopf]);
    expect(felder(seg, seg.indexOf("ausrichtung: [")), "alignement PDF").toBe(kopf);
    expect(felder(seg, seg.indexOf("format: [")), "format Excel").toBe(kopf);
    expect(felder(seg, seg.indexOf("breiten: [")), "largeurs Excel").toBe(kopf);
  });

  it("…et le gabarit de la maison accepte ce pied trop court sans un mot", () => {
    // `tabelleBlock` ne compare jamais `summe.length` à `kopf.length` : le
    // document se construit, le moteur PDF le rend, et le décalage ne se voit
    // qu'à l'œil, sur la feuille imprimée.
    const kopf = ["Baustelle", "Kunde", "Erlös", "Lohn", "Kraftstoff", "Material",
      "Sonstige", "Pauschal-Umlage", "Kosten", "Gewinn mit Plan", "Marge %"];
    // L'ancienne colonne « Sonstige » portait aussi l'Unterkunft (avant R3.4 S2).
    const alteSonstige = (r) => Math.round(((+r.sonstige || 0) + (+r.unterkunft || 0)) * 100) / 100;
    const zeilen = W.rent.zeilen.map((r) => [r.baustelle, r.kunde, r.erloes, r.lohn,
      r.kraftstoff, r.material, alteSonstige(r), r.pauschalUmlage, r.kosten, r.gewinn, r.marge]);
    // Le pied tel que l'écran le compose aujourd'hui — Material manque.
    const summeWieImScreen = ["Summe", "", W.rent.summe.erloes, W.rent.summe.lohn,
      W.rent.summe.kraftstoff, alteSonstige(W.rent.summe), W.rent.summe.pauschalUmlage,
      W.rent.summe.kosten, W.rent.summe.gewinn, W.rent.summe.marge];
    const b = tabelleBlock({ kopf, zeilen, summe: summeWieImScreen });
    expect(b.summe).toHaveLength(10);
    expect(b.kopf).toHaveLength(11);
    // Ce que le lecteur voit : sous « Material », le total des Sonstige.
    expect(b.summe[kopf.indexOf("Material")]).toBe(String(alteSonstige(W.rent.summe)));
    expect(b.summe[kopf.indexOf("Material")], "2.700 € annoncés là où 1.600 € sont dus")
      .toBe("2700");
    // …et sous « Kosten », le bénéfice.
    expect(b.summe[kopf.indexOf("Kosten")]).toBe(String(W.rent.summe.gewinn));
    // La colonne Marge %, elle, n'existe plus au pied.
    expect(b.summe[kopf.indexOf("Marge %")]).toBeUndefined();
  });
});
