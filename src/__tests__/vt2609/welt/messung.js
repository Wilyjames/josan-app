// ============================================================
//  VT2609 · LA MESURE DU MONDE — les lecteurs partagés par le banc maître
//  et la dérivation de l'oracle. Un seul code interroge les moteurs : ce que
//  la dérivation écrit est ce que le banc relira. Même geste que VT10F, avec
//  ce que le cahier complet ajoute : les Kfz-Kosten du ledger (hooks.js) et
//  les répartitions d'Unterkunft par Baustelle.
// ============================================================
import { sGet } from "../../../lib/storage.js";
import { allEinsaetze } from "../../../lib/woche.js";
import { dayDate } from "../../../lib/dates.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { bueroRepository } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { baustellenBasis, rentabilitaetJeBaustelle } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { kostenAusFuhrpark } from "../../../modules/statistik/hooks.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, baustelleName } from "./welt.js";
import { kalenderSpielen } from "./kalender.js";

export const KEYS = DATENSATZ.baustellen.map((b) => b.key);
export const MONATE = DATENSATZ.periode.monate;
/** Le jour d'où la Rentabilität regarde l'année : le DERNIER jour de la fenêtre, lu dans le sol.
 *  08.10.2026 · LAUF 3 : il était écrit en dur au 15.10.2026, un jour de la fenêtre de septembre.
 *  La période « jahr » couvrant toute l'année 2026, l'oracle fermait quand même — et c'est
 *  précisément ce qui rend une date périmée dangereuse : elle ne rougit pas, elle vieillit.
 *  Découpée en mois ou en semaines, la même ancre aurait mesuré un mois qui n'est pas celui du lauf.
 *  `new Date(a, m - 1, j)` et non une chaîne ISO : minuit LOCAL, jamais UTC. */
const [annee, mois, jour] = DATENSATZ.periode.bis.split("-").map(Number);
export const ANKER = new Date(annee, mois - 1, jour);
export const E2 = (x) => Math.round((+x || 0) * 100) / 100;

export async function mondeJusqua(bis) {
  await weltBauen();
  await kalenderSpielen(bis);
  const index = await planungRepository.listWeeks();
  const weeks = [];
  for (const tag of index || []) weeks.push(await planungRepository.readWeek(tag));
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  const fp = await sGet("state:fuhrpark", {});
  const W = {
    weeks, sd, data, einsaetze, uebersichtV: u, stat, fuhrpark: fp,
    ist: await sGet("state:ist", {}),
    konfig: await sGet("state:lohnkonfig", {}),
    merk: await sGet("state:nachweis", {}),
    antraege: await sGet("state:antraege", []),
    sonstige: (await sonstigeAntraegeRepository.uebersicht()).antraege || [],
    schulungen: u.schulungen || [],
    buero: await bueroRepository.liste(),
    fin: normFin(await sGet("state:finanzen", null)),
  };
  W.geld = buildGeld(data, W.fin, { ist: W.ist, fuelwk: {} });
  const ukZu = await sGet("state:unterkunft_zuordnungen", {});
  const ukVer = await sGet("state:unterkunft_vertraege", {});
  W.kostenPositionen = [
    ...abgeleiteteKosten({
      material: await sGet("state:material", {}),
      fuelreq: await sGet("state:fuelreq", {}),
      verwaltung: u,
      fuhrpark: fp,
      unterkunft: await sGet("state:unterkunft", {}),
      bisMonat: MONATE[MONATE.length - 1],
      mitarbeiter: sd.mitarbeiter,
      unterkunftZuordnungen: (ukZu && ukZu.zuordnungen) || [],
      unterkunftVertraege: (ukVer && ukVer.vertraege) || [],
    }),
    ...kostenAusFuhrpark(fp),
    ...(u.kostenPositionen || []),
    ...(stat.eigeneKosten || []),
  ];
  W.rent = rentabilitaetJeBaustelle({
    einsaetze: W.geld.all, lohnBy: W.geld.lohnBy, fuelBy: {}, erloes: W.geld.erloes,
    lohnTeile: W.geld.lohnTeileBy, kostenPositionen: W.kostenPositionen,
    decisions: stat.zuordnungen, periode: "jahr", ankerIso: ANKER,
    einstellungen: stat.einstellungen,
  });
  return W;
}

export async function lohnMonat(W, monat) {
  const kats = new Map();
  for (const m of DATENSATZ.mitarbeiter) {
    const ma = W.sd.mitarbeiter.find((x) => x.id === m.id);
    kats.set(ma.name, kategorienAusDaten({ monat, ma, antraege: W.antraege,
      schulungen: W.schulungen, einsaetze: W.einsaetze,
      feiertage: W.sd.zuschlaege.feiertage }));
  }
  const res = berechneLohnMonat({ einsaetze: W.einsaetze, sd: W.sd, konfig: W.konfig,
    ist: W.ist, monat, kategorienJeMa: kats });
  const kraftstoff = await kraftstoffRepository.lohnabzuege(monat);
  return mitAbzuegen(res, abzuegeJeMitarbeiter({ antraege: W.sonstige, kraftstoff, monat }));
}

export async function mondeMitLohn(bis = DATENSATZ.periode.bis) {
  const W = await mondeJusqua(bis);
  W.monat = {};
  for (const m of MONATE) W.monat[m] = await lohnMonat(W, m);
  return W;
}

export const basis = (W) => baustellenBasis({ einsaetze: W.geld.all, lohnBy: W.geld.lohnBy,
  fuelBy: {}, erloes: W.geld.erloes, lohnTeile: W.geld.lohnTeileBy,
  periode: "jahr", ankerIso: ANKER });
export const zeile = (W, key) => W.rent.zeilen.find((z) => z.baustelle === baustelleName(key));

/** La matrice de transport homme × chantier, telle que `lohnTeileBy` la rend. */
export function transportMatrix(W) {
  const parMann = {};
  for (const e of W.geld.all) {
    const teile = W.geld.lohnTeileBy[e.id];
    if (!teile) continue;
    const id = (W.sd.mitarbeiter.find((m) => m.name === e.name) || {}).id;
    const k = `${id}|${e.baustelle}`;
    parMann[k] = (parMann[k] || 0) + teile.grund + (teile.zu || []).reduce((s, z) => s + (+z.eur || 0), 0);
  }
  return parMann;
}
