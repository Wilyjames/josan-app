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
import { bueroRepository, bueroLohnMonat, bueroSoll } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { baustellenBasis, rentabilitaetJeBaustelle } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { kostenAusFuhrpark } from "../../../modules/statistik/hooks.js";
import { erloesStufenJeBaustelle, lueckenJeBaustelle, vollstaendigkeit, defizitUrteil } from "../../../modules/statistik/wirtschaft.js";
import { TANK_PRUEFUNG_STANDARD } from "../../../modules/unterkunft/tankgeld.js";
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

// ============================================================
//  08.10.2026 · LAUF 3, concept §7 — LES LECTEURS NOUVEAUX.
//
//  Même règle que plus haut : un seul code interroge les moteurs, pour que
//  ce que la dérivation écrit dans orakel.json soit ce que le banc maître et
//  les sondes d'écran relisent tous les deux. Rien n'est recalculé ici :
//  chaque fonction APPELLE la porte pure de son module (wirtschaft.js,
//  buero.js, tankgeld.js) sur les mêmes données que l'écran charge.
// ============================================================

/** WIRTSCHAFT, par Baustelle : les trois niveaux d'Erlös (fakturiert,
 *  eingegangen, erbracht non facturé), la complétude AVANT le mot déficit
 *  (`vollstaendigkeit`), et le verdict exact (`defizitUrteil`). Concept §7
 *  tableau, ligne « Tankgeld … » ; §9 phase 0 point 1 : « Wirtschaft (trois
 *  niveaux d'Erlös, complétude avant le mot déficit) ». La ligne du cockpit
 *  (`zeile`, déjà dans ce fichier) porte `erloes`/`erloesFehlt` : on ne
 *  refait pas `rentabilitaetJeBaustelle`, on l'HABILLE des trois niveaux,
 *  exactement comme `Wirtschaft.jsx` le fait pour l'écran. */
export function wirtschaftJeBaustelle(W, key) {
  const z = zeile(W, key);
  const stufen = erloesStufenJeBaustelle({ zeile: z });
  const luecken = lueckenJeBaustelle({ zeile: z, stufen });
  const voll = vollstaendigkeit({ luecken });
  const urteil = defizitUrteil({ ergebnis: z.gewinn, vollstaendig: voll });
  return {
    fakturiert: { wert: stufen.fakturiert.fest ? E2(stufen.fakturiert.wert) : null, fest: stufen.fakturiert.fest },
    eingegangen: { wert: stufen.eingegangen.fest ? E2(stufen.eingegangen.wert) : null, fest: stufen.eingegangen.fest },
    erbrachtOffen: { fest: stufen.erbrachtOffen.fest, schaetzung: E2(stufen.erbrachtOffen.schaetzung) },
    vollstaendigkeit: { prozent: voll.prozent, stufe: voll.stufe, luecken: voll.luecken.length },
    urteil: { urteil: urteil.urteil, wort: urteil.wort },
  };
}

/** BÜRO-MONAT : la photo que `bueroLohnMonat` rend par mois et par homme de
 *  bureau — heures ERFASST (saisies), heures qui FONT FOI (validées,
 *  `geprueft`) et le Bürolohn qui en sort (ou le salaire fixe). Le Soll vient
 *  de `bueroSoll`, lu dans la même configuration (`state:lohnkonfig`) que
 *  l'écran Büro-Kalender (clause 222, 226, 227). Un homme sans ligne de
 *  bureau ce mois-là n'apparaît pas : on ne pose jamais un zéro inventé. */
export function bueroMonatJeMitarbeiter(W, monat) {
  const lohn = bueroLohnMonat(W.buero, W.sd, monat, W.konfig);
  const out = {};
  for (const [maId, k] of Object.entries(lohn)) {
    const soll = bueroSoll(W.konfig[maId]);
    out[maId] = { erfasst: k.erfasst, stunden: k.stunden, betrag: k.betrag, fix: !!k.fix, soll };
  }
  return out;
}

/** TANKGELD CONTRE UNTERKUNFT : les seuils de la clause 273 (Wortlaut 269),
 *  tels que `tankgeld.js` les tient par défaut — jamais recopiés en dur une
 *  seconde fois. L'écran (`UnterkunftParameterEditor`, ancres
 *  `unterkunft-parameter-editor.feld.<champ>`) les affiche ou, si la maison
 *  les a redéfinis dans `state:unterkunft_entscheidung_regeln`, affiche la
 *  valeur redéfinie : cette fonction rend donc LES DEUX, pour que la sonde
 *  juge celui que l'écran montre réellement. */
export async function tankgeldSeuil() {
  const regeln = await sGet("state:unterkunft_regeln", null);
  const r = regeln && typeof regeln === "object" ? regeln : {};
  const aktuell = { ...TANK_PRUEFUNG_STANDARD };
  for (const k of Object.keys(TANK_PRUEFUNG_STANDARD)) {
    const n = Number(r[k]);
    if (r[k] != null && r[k] !== "" && Number.isFinite(n) && n > 0) aktuell[k] = n;
  }
  return { standard: TANK_PRUEFUNG_STANDARD, redefini: !!regeln, aktuell };
}

/** LE TAUX À DATE D'EFFET (E2) : les conditions datées de `state:lohnkonditionen`,
 *  préfixées `vt2609-l3-` (décision du rapport l3-welt). Concept §9 phase 0
 *  point 2 : ce complément de stock est écrit par le générateur mais n'est
 *  PAS appliqué au staging tant que la coordination ne l'a pas fusionné
 *  (`semis-staging.mjs --welt … --anwenden`) — cette fonction lit donc le SOL
 *  réel, jamais le fichier de complément, et rend `null` tant que rien n'est
 *  semé : une source absente n'est pas zéro ([[une-source-absente-et-un-zero-disent-deux-choses]]). */
export async function lohnkonditionenDatiert() {
  const liste = await sGet("state:lohnkonditionen", []);
  const vt2609 = (Array.isArray(liste) ? liste : [])
    .filter((k) => String((k && k.id) || "").startsWith("vt2609-"));
  return { seme: vt2609.length > 0, konditionen: vt2609 };
}
