// ============================================================
//  VT-LNS · LE BANC DU TERRITOIRE « LOHN » — les gestes communs.
//
//  Cahier allégé (docs/AUTOPILOT/VT-LNS/CAHIER.md) §7 (AZK sur deux mois),
//  §9 (Abzüge), §10 (les trois Klärungen), plus la Freigabe, le
//  Monatsabschluss et le DATEV — décisions 1, 13, 26b, 27, 28, 29.
//
//  À BLANC. Rien ici ne touche la base, le réseau ni un navigateur : le monde
//  est celui de `../welt/welt.js` (MEM, démo locale), rejoué par
//  `../welt/kalender.js`. Ce module ne fait que ce que les quatre bancs
//  refont sinon quatre fois : bâtir, relire, et composer le Lohn-Monat comme
//  l'écran de la paie le compose.
//
//  IL N'ÉCRIT RIEN. Aucune porte n'est poussée ici — les gestes appartiennent
//  aux bancs, qui les nomment. `weltAufbauen` est la seule exception, et elle
//  ne fait qu'appeler `weltBauen` + `kalenderSpielen`.
// ============================================================
import { readFileSync } from "node:fs";
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten, istBueroKategorie } from "../../../modules/lohn/nachweis.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, NACHWEIS_KEY } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

/** L'oracle du territoire — DÉRIVÉ, jamais posé (voir son en-tête). */
export const ORAKEL_LOHN = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL-LOHN.json", import.meta.url), "utf8"));
/** L'oracle du monde — l'autorité sur le Lohn de chantier, l'AZK et le Nachweis. */
export const ORAKEL = JSON.parse(readFileSync(
  new URL("../../../../docs/AUTOPILOT/VT-LNS/ORAKEL.json", import.meta.url), "utf8"));

export const MONATE = ["2026-09", "2026-10"];
/** Un jour, au fuseau local du banc — la même lecture que `kalender.js`. */
export const D = (iso) => new Date(`${iso}T00:00:00`);
/** L'euro : deux décimales, à l'écart de zéro (l'étalon n°230/n°231). */
export const E2 = (x) => Math.round((+x || 0) * 100) / 100;

/** Le monde et les deux mois, rejoués jusqu'au jour voulu. L'horloge doit
 *  déjà être PILOTÉE par l'appelant (`vi.useFakeTimers`) : `kalenderSpielen`
 *  la déplace jour par jour, et une porte qui refuse « un mois dans le futur »
 *  se juge sur elle. */
export async function weltAufbauen(bisDatum = "2026-10-31") {
  await weltBauen();
  return kalenderSpielen(bisDatum);
}

/** TOUT ce que les portes de la paie relisent, à l'instant où on le demande.
 *  À rappeler après chaque écriture qui change une source (une absence
 *  décidée, un taux corrigé, un constat repris) : le Lohn-Monat se recompose
 *  sur des sources FRAÎCHES, jamais sur celles du premier chargement. */
export async function quellenLesen() {
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const einsaetze = allEinsaetze({ weeks, stammdaten: sd })
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const uebersicht = await verwaltungRepository.uebersicht();
  return {
    weeks, sd, einsaetze, uebersicht,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet(NACHWEIS_KEY, {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: uebersicht.schulungen || [],
    buero: await bueroRepository.liste(),
    bkonfig: await bueroRepository.konfigListe(),
  };
}

/** La fiche d'un Mitarbeiter telle que les Stammdaten la portent. */
export const maVonQ = (Q, id) => Q.sd.mitarbeiter.find((m) => m.id === id) || null;

/** Les journées de catégorie d'un mois — la surface CHANTIER de la paie
 *  n'envoie jamais `buero` (n°143 : le bureau a sa propre paie). */
export function katsChantier(Q, monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = maVonQ(Q, m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: Q.antraege,
      schulungen: Q.schulungen, einsaetze: Q.einsaetze,
      feiertage: Q.sd.zuschlaege.feiertage }));
  }
  return kats;
}

/** Le Lohn-Monat COMPLET, tel que l'écran de la paie le construit : les
 *  Einsätze, les catégories payées, puis les retenues (§9). */
export async function lohnMonat(Q, monat) {
  const res = berechneLohnMonat({ einsaetze: Q.einsaetze, sd: Q.sd, konfig: Q.konfig,
    ist: Q.ist, monat, kategorienJeMa: katsChantier(Q, monat) });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: Q.sonstige, kraftstoff, monat }));
}

/** Le Lohn-Monat NU — avant que `mitAbzuegen` n'y ajoute quoi que ce soit.
 *  C'est lui qui porte les Lohnkosten : une retenue ne doit pas le bouger. */
export function lohnMonatOhneAbzuege(Q, monat) {
  return berechneLohnMonat({ einsaetze: Q.einsaetze, sd: Q.sd, konfig: Q.konfig,
    ist: Q.ist, monat, kategorienJeMa: katsChantier(Q, monat) });
}

/** La ligne d'un homme dans un Lohn-Monat. */
export const zeile = (res, maId) => (res.rows || []).find((A) => A.maId === maId) || null;

/** Les catégories d'un mois pour UNE chaîne AZK — chaque compte remonte le
 *  temps avec SES seules sources (n°143, repris de `NachweisTab`). */
export function kategorienVonFuer(Q, maId, bereich) {
  const ma = maVonQ(Q, maId);
  return (monat) => {
    const alle = kategorienAusDaten({ monat, ma, antraege: Q.antraege,
      schulungen: Q.schulungen, buero: Q.buero,
      feiertage: Q.sd.zuschlaege.feiertage, einsaetze: Q.einsaetze });
    return bereich === "buero" ? alle.filter(istBueroKategorie)
      : alle.filter((k) => !istBueroKategorie(k));
  };
}

/** Le Soll du document Büro : SES Konditionen, jamais le contrat de chantier
 *  (n°63/n°276). `null` quand rien n'est réglé. */
export function bueroSollMonat(Q, maId) {
  const v = +((Q.bkonfig || {})[maId] || {}).stundenMonat;
  return Number.isFinite(v) && v > 0 ? v : null;
}

export { DATENSATZ, NACHWEIS_KEY };
