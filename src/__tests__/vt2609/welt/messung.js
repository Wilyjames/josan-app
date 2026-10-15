// ============================================================
//  VT2609 · LA MESURE DU MONDE — les lecteurs partagés par le banc maître
//  et la dérivation de l'oracle. Un seul code interroge les moteurs : ce que
//  la dérivation écrit est ce que le banc relira. Même geste que VT10F, avec
//  ce que le cahier complet ajoute : les Kfz-Kosten du ledger (hooks.js) et
//  les répartitions d'Unterkunft par Baustelle.
// ============================================================
import { sGet, sSet, MEM, setGlobalDemo } from "../../../lib/storage.js";
import { allEinsaetze, weekEinsaetze } from "../../../lib/woche.js";
import { dayDate, weekTagFor } from "../../../lib/dates.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { planungRepository } from "../../../data/repositories/planung.js";
import { berechneLohnMonat, mitAbzuegen, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kategorienAusDaten } from "../../../modules/lohn/nachweis.js";
import { bueroRepository, bueroLohnMonat, bueroSoll } from "../../../modules/lohn/buero.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { sonstigeAntraegeRepository } from "../../../modules/antraege/repository.js";
import { verwaltungRepository } from "../../../modules/verwaltung/repository.js";
import { warnStufe, WARNUNG_STANDARD } from "../../../modules/verwaltung/logic.js";
import { statistikRepository } from "../../../modules/statistik/repository.js";
import { kaestenDerWoche } from "../../../modules/ln/management.js";
import { baustellenBasis, rentabilitaetJeBaustelle } from "../../../modules/statistik/logic.js";
import { abgeleiteteKosten } from "../../../modules/statistik/sammler.js";
import { kostenAusFuhrpark } from "../../../modules/statistik/hooks.js";
import { erloesStufenJeBaustelle, lueckenJeBaustelle, vollstaendigkeit, defizitUrteil } from "../../../modules/statistik/wirtschaft.js";
import { TANK_PRUEFUNG_STANDARD } from "../../../modules/unterkunft/tankgeld.js";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { abschlussRepository } from "../../../modules/abschluss/repository.js";
import { rechnungRepository } from "../../../modules/ln/rechnungRepository.js";
import { weltBauen, stammdatenLesenNorm, DATENSATZ, baustelleName, AKTEURE, alsAkteur } from "./welt.js";
import { mitarbeiterEntfernen } from "../../../lib/stammdaten.js";
import { stammdatenSchreiben } from "../../../lib/lohnsaetze.js";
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

/** `vorKalender` (11.10.2026 · LAUF 4) : un geste joué entre le stock et le mouvement, pour une
 *  VARIANTE du monde (le taux daté du complément du LAUF 3). Absent, le monde est celui du sol. */
export async function mondeJusqua(bis, { vorKalender = null, nachKalender = null } = {}) {
  await weltBauen();
  if (vorKalender) await vorKalender();
  await kalenderSpielen(bis);
  // `nachKalender` (12.10.2026 · LAUF 4) : des gestes posés APRÈS le rejeu, pour une variante du
  // monde — la semaine 3 de K7. Le monde du sol ne les connaît pas.
  if (nachKalender) await nachKalender();
  return mondeAusSpeicher();
}

/** 14.10.2026 · LAUF 4 (K3, l'oracle) — LE MONDE TEL QUE LE MAGASIN LE PORTE, sans rien rejouer.
 *
 *  POURQUOI CETTE COUPE. `mondeJusqua` faisait deux choses : il BÂTISSAIT le monde du sol (weltBauen
 *  + kalenderSpielen), puis il le LISAIT chez les moteurs. Seule la seconde moitié est une mesure, et
 *  elle vaut pour N'IMPORTE QUEL magasin — celui du sol rejoué, ou celui que le banc du lot K2 écrit
 *  au soir d'une journée (`SCHNAPPSCHUSS-BANC-<jour>.json`, `zustand.mem`). Tant que la lecture
 *  restait soudée à la construction, l'oracle du soir ne POUVAIT pas se mesurer sur le monde du banc :
 *  il aurait fallu un second jeu de lecteurs, donc deux autorités sur les mêmes nombres, et c'est
 *  exactement ce qui fait mentir un oracle le jour où l'une des deux bouge.
 *
 *  Une définition, deux appelants (la même règle que `weltZaehlerMessen` plus bas) : le sol passe par
 *  `mondeJusqua`, le soir du banc par `mondeAusSpeicher` après avoir chargé `MEM`. Cette fonction
 *  n'écrit rien et ne rejoue rien ; elle ne fait que demander aux moteurs ce qu'ils voient. */
export async function mondeAusSpeicher() {
  // ------------------------------------------------------------
  //  15.10.2026 — LE MONDE DIT LUI-MÊME DANS QUEL MONDE IL EST.
  //
  //  `storage.js` tient un drapeau de MODULE, `GLOBAL_DEMO`, qui préfixe
  //  `demo:` devant chaque clef d'exploitation (`inDemoWelt`). Charger `MEM`
  //  depuis un instantané ne le restaure PAS : il garde la valeur que le
  //  processus lui a laissée. Or les instantanés du banc portent LES DEUX
  //  dépôts, et ils ne disent pas la même chose — au 30.11, `state:conf2`
  //  porte 27 clefs et `demo:state:conf2` en porte 14 ; au 06.12, 15 contre 29.
  //  Mesuré : selon le drapeau, le même instantané rend un plan différent
  //  (des semaines entières deviennent ABSENTES) et des compteurs différents.
  //
  //  UNE MESURE QUI DÉPEND DE L'ORDRE D'EXÉCUTION N'EST PAS UNE MESURE. Le
  //  drapeau se reprend donc du monde lui-même : `app:demoglobal.aktiv`, que
  //  la maison écrit dans le RÉEL quel que soit l'état de la page (le drapeau
  //  ne prend pas le préfixe — `demo/global.js`, banc R25). Faute de clef, le
  //  monde réel est la lecture juste, et c'est la valeur par défaut.
  // ------------------------------------------------------------
  const dg = await sGet("app:demoglobal", null);
  setGlobalDemo(!!(dg && dg.aktiv));

  // ------------------------------------------------------------
  //  15.10.2026 — UNE SEMAINE QUE L'INDEX NOMME ET QUE LE MAGASIN N'A PAS.
  //
  //  CE LECTEUR POUSSAIT LE `null`. `readWeek` rend `null` par contrat pour
  //  une semaine absente (`data/repositories/planung.js:118`), et la boucle
  //  l'empilait dans `weeks` ; `buildGeld` recevait un trou et jetait
  //  « Cannot read properties of null (reading 'blocks') ». J'ai publié ce
  //  TypeError comme un DÉFAUT D'APP de `src/lib/geld.js:183` et mis quatre
  //  soirs au compte de l'app. C'ÉTAIT MA FAUTE, pas la sienne : le reste de
  //  la maison garde déjà ce cas de la même façon
  //  (`modules/dokumentation/repository.js:754`, « semaine illisible »).
  //
  //  ET LE TROU NE SE TAIT PAS. Sauter la semaine suffirait aux moteurs, mais
  //  un oracle qui compte l'argent sur MOINS de semaines que le sol rendrait un
  //  nombre faux sans le dire — pire que le TypeError, qui au moins criait.
  //  Les semaines absentes sont donc NOMMÉES dans `W.fehlendeWochen`, et
  //  `abendUrteilMessen` refuse de juger un soir qui en porte.
  // ------------------------------------------------------------
  const index = await planungRepository.listWeeks();
  const weeks = [];
  const fehlendeWochen = [];
  for (const tag of index || []) {
    const w = await planungRepository.readWeek(tag);
    if (w) weeks.push(w); else fehlendeWochen.push(tag);
  }
  const sd = await stammdatenLesenNorm();
  const data = { weeks, stammdaten: sd, fehlendeWochen };
  const einsaetze = allEinsaetze(data)
    .map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.date);
  const u = await verwaltungRepository.uebersicht();
  const stat = await statistikRepository.uebersicht();
  const fp = await sGet("state:fuhrpark", {});
  const W = {
    weeks, sd, data, einsaetze, uebersichtV: u, stat, fuhrpark: fp, fehlendeWochen,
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

/** 13.10.2026 · LAUF 4 — COMBIEN DE LIGNES LA PAIE REND-ELLE, et pourquoi la question est réelle.
 *  Le monde porte 120 fiches en Stammdaten (les quinze, trois fiches d'essai et 105 fiches FIT
 *  anonymes relevées au staging), et l'oracle n'avait jamais dit combien de LIGNES de paie le
 *  moteur en tire : il demandait les quinze qu'il connaît, donc il n'aurait pas vu l'écran en
 *  afficher cent cinq de plus à zéro euro. Mesuré par le moteur de la maison : une ligne naît d'un
 *  EINSATZ, pas d'une fiche, donc la taille de Stammdaten ne change rien. `ohneSatz` est compté
 *  aussi : c'est le piège de l'embauche sans Stundenlohn, qui donnerait une ligne à 0,00 €. */
export function lohnZeilenMessen(W) {
  const out = { _: "Le nombre de LIGNES que `berechneLohnMonat` rend par mois, contre la taille de Stammdaten. Une ligne naît d'un Einsatz, pas d'une fiche : c'est ce que l'écran Lohn doit montrer.",
    stammdaten: W.sd.mitarbeiter.length, genannteMitarbeiter: DATENSATZ.mitarbeiter.length, monate: {} };
  for (const m of MONATE) {
    const rows = (W.monat[m] || {}).rows || [];
    out.monate[m] = { zeilen: rows.length,
      ohneSatz: rows.filter((r) => r.ohneSatz).length,
      aufNull: rows.filter((r) => !(Number(r.brutto || 0) > 0)).length,
      maIds: rows.map((r) => r.maId).sort() };
  }
  return out;
}

export async function mondeMitLohn(bis = DATENSATZ.periode.bis, optionen = {}) {
  const W = await mondeJusqua(bis, optionen);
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

// ============================================================
//  11.10.2026 · LAUF 4, concept §7 point 3 — LES JALONS.
//
//  L'oracle juge les deux joueurs au 30.11, au 05.12, au 09.12 (fin des sept
//  chantiers) et au 16.12 (fin du test). Un jalon est la PHOTO de ce que les
//  moteurs rendent ce jour-là, par les mêmes lecteurs que l'oracle final :
//  jamais un recalcul, jamais une part supposée de la fenêtre. Il vit ICI, et
//  non dans la dérivation, pour qu'un seul code le produise : la dérivation
//  l'écrit dans orakel.json, l'oracle intermédiaire et le banc maître le
//  relisent.
//
//  `bis` est le jour du jalon ; `W` est `mondeMitLohn(bis)`. Les nombres sont
//  ceux d'un monde INCOMPLET avant le 09.12 : ils ne sont pas les cibles du
//  cahier, ils sont ce que l'écran doit montrer ce jour-là.
// ============================================================
const isoLokal = (d) => (d instanceof Date
  ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
  : String(d || "").slice(0, 10));

export async function jalonMessen(W, bis) {
  const o = { bis };
  const bs = basis(W);
  o.lohnBaustelle = {};
  for (const key of KEYS) { const e = bs.get(baustelleName(key)); o.lohnBaustelle[key] = e ? E2(e.lohnCt / 100) : 0; }
  o.lohnTotal = E2(KEYS.reduce((s, k) => s + o.lohnBaustelle[k], 0));

  // Le mois : Grundlohn et Zuschläge (le Lohn des Schichten), absences payées, Brutto, net.
  o.lohnJeMonat = {}; o.zuschlaegeJeMonat = {}; o.absenzenJeMonat = {}; o.bruttoJeMonat = {}; o.auszahlungJeMonat = {};
  for (const monat of MONATE) {
    const rows = (W.monat[monat] && W.monat[monat].rows) || [];
    o.lohnJeMonat[monat] = E2(rows.reduce((s, A) => s + A.grund + A.zuschlagSum, 0));
    o.zuschlaegeJeMonat[monat] = E2(rows.reduce((s, A) => s + A.zuschlagSum, 0));
    o.absenzenJeMonat[monat] = E2(rows.reduce((s, A) => s + A.katBetrag, 0));
    o.bruttoJeMonat[monat] = E2(rows.reduce((s, A) => s + A.brutto, 0));
    o.auszahlungJeMonat[monat] = E2(rows.reduce((s, A) => s + A.auszahlung, 0));
  }
  o.bruttoJeMitarbeiter = {}; o.absenzenBezahlt = {}; o.auszahlung = {};
  for (const m of DATENSATZ.mitarbeiter) {
    o.bruttoJeMitarbeiter[m.id] = {}; o.absenzenBezahlt[m.id] = {}; o.auszahlung[m.id] = {};
    for (const monat of MONATE) {
      const A = ((W.monat[monat] && W.monat[monat].rows) || []).find((x) => x.maId === m.id);
      if (!A) continue;
      o.bruttoJeMitarbeiter[m.id][monat] = E2(A.brutto);
      o.absenzenBezahlt[m.id][monat] = E2(A.katBetrag);
      o.auszahlung[m.id][monat] = E2(A.auszahlung);
    }
  }

  // Les Kosten par source, comme l'oracle final les range (cahier §5 H).
  const quelleSumme = (pred) => E2(W.kostenPositionen.filter(pred).reduce((s, kp) => s + (+kp.betrag || 0), 0));
  o.kosten = {
    lohn: E2(W.rent.summe.lohn),
    kraftstoff: quelleSumme((kp) => kp.quelle === "kraftstoff" || kp.kategorie === "kraftstoff"),
    material: quelleSumme((kp) => kp.quelle === "material" || (kp.kategorie === "material" && !kp.eigen)),
    unterkunft: quelleSumme((kp) => kp.quelle === "unterkunft"),
    fuhrpark: quelleSumme((kp) => kp.quelle === "fuhrpark_kosten" || kp.quelle === "fuhrpark_ereignis"),
    verwaltung: quelleSumme((kp) => kp.erstelltRolle === "verwaltung" && !kp.abgeleitet),
    statistiker: quelleSumme((kp) => kp.eigen),
    summe: E2(W.rent.summe.kosten),
  };

  // La Rentabilität par Baustelle : chaque ligne que l'écran montre ce jour-là, y compris une
  // Baustelle qui ne serait pas l'une des sept (on ne filtre pas ce qu'on n'attend pas).
  o.statistik = {};
  for (const z of W.rent.zeilen) {
    const b = DATENSATZ.baustellen.find((x) => x.name === z.baustelle);
    o.statistik[b ? b.key : z.baustelle] = { erloes: E2(z.erloes), kosten: E2(z.kosten), lohn: E2(z.lohn), kraftstoff: E2(z.kraftstoff),
      material: E2(z.material), sonstige: E2(z.sonstige), unterkunft: E2(z.unterkunft), kfz: E2(z.kfz),
      gewinn: E2(z.gewinn), marge: z.marge, defizit: !!z.defizit, erloesFehlt: !!z.erloesFehlt };
  }
  const s = W.rent.summe;
  o.statistik.summe = { lohn: E2(s.lohn), kraftstoff: E2(s.kraftstoff), material: E2(s.material), sonstige: E2(s.sonstige),
    unterkunft: E2(s.unterkunft), kfz: E2(s.kfz), kosten: E2(s.kosten), erloes: E2(s.erloes), gewinn: E2(s.gewinn),
    marge: s.marge, margeGenau: s.erloes ? E2((s.gewinn / s.erloes) * 100) : null, defizitaer: s.defizitaer, erloesFehlt: s.erloesFehlt };

  // La forme du monde ce jour-là, LUE dans les clefs que les portes ont écrites.
  o.welt = await weltZaehlerMessen(W, bis);
  return o;
}

/** 13.10.2026 · LAUF 4 — LES DIX-NEUF COMPTEURS DU MONDE, EN UNE SEULE DÉFINITION. Ils étaient
 *  écrits dans `jalonMessen` et n'existaient donc qu'aux quatre jalons. La table quotidienne les
 *  demande aussi ; les recopier aurait créé deux autorités sur les mêmes nombres, et c'est
 *  exactement ce qui fait mentir un oracle le jour où l'une des deux bouge. Une définition, deux
 *  appelants.
 *
 *  NOTE DE MÉTHODE : seuls les deux premiers compteurs filtrent par `bis`. Les dix-sept autres
 *  comptent le dépôt ENTIER, et c'est juste parce que le monde reçu a été rejoué jusqu'à `bis` et
 *  pas plus loin. Ils ne sont donc valables que sur un monde construit pour ce jour-là. */
export async function weltZaehlerMessen(W, bis) {
  const fr = await sGet("state:fuelreq", {});
  const mat = await sGet("state:material", {});
  // Les deux clés de la paie : la libération par homme et par mois, et les dossiers de
  // clarification. Lues au dépôt comme les dix-sept autres, donc valables sur ce jour-là seulement.
  const freigaben = Object.values(await sGet("state:lohnfreigabe", {}) || {});
  const klaerung = (await sGet("state:lohnklaerung", [])) || [];
  const bew = mat.bewegungen || [];
  const lohnabzuege = (fr.lohnabzuege || []).filter((l) => l.status === "bestaetigt");
  const vorschuesse = (W.sonstige || []).filter((a) => a.typ === "vorschuss");
  const nachTyp = (typ) => (W.antraege || []).filter((a) => a.typ === typ).length;
  return {
    schichten: W.einsaetze.filter((e) => isoLokal(e.date) <= bis).length,
    schichtenDurchgefuehrt: W.einsaetze.filter((e) => isoLokal(e.date) <= bis && e.durchgefuehrt).length,
    abwesenheiten: { krank: nachTyp("krank"), urlaub: nachTyp("urlaub") },
    schulungen: (W.schulungen || []).length,
    bueroTage: (W.buero || []).length,
    kraftstoffAnfragen: (fr.anfragen || []).length,
    kraftstoffFreigegeben: E2((fr.anfragen || []).reduce((t, a) => t + (+a.betragFreigegeben || 0), 0)),
    kraftstoffBelege: E2((fr.belege || []).filter((b) => !b.geloescht).reduce((t, b) => t + (+b.belegBetrag || 0), 0)),
    lohnabzuege: { anzahl: lohnabzuege.length, summe: E2(lohnabzuege.reduce((t, l) => t + (+l.betrag || 0), 0)) },
    vorschuesse: { beantragt: vorschuesse.length, abgezogen: vorschuesse.filter((a) => a.status === "abgezogen").length },
    material: { ausgaben: bew.filter((b) => b.typ === "ausgabe").length, verluste: bew.filter((b) => b.typ === "verlust").length,
      rueckgaben: ((mat.rueckgaben || []).filter((r) => r.status === "akzeptiert")).length },
    kfzKosten: W.kostenPositionen.filter((k) => k.quelle === "fuhrpark_kosten").length,
    rechnungen: (W.fin.rechnungen || []).length,
    rechnungenSumme: E2((W.fin.rechnungen || []).reduce((t, r) => t + (+r.betrag || 0), 0)),
    // 13.10.2026 · LAUF 4 — L'ÉTAT DE LA FREIGABE ET LES DOSSIERS DE CLARIFICATION, ajoutés sur
    // l'accord de la coordination. Le jalon portait les MONTANTS de la paie et pas l'état de sa
    // libération : une ligne qui attendait « Der Lohn ist bereits freigegeben » et obtenait
    // « Lohn-Freigabe wartet auf Klärung » ne pouvait donc pas être tranchée par l'oracle, alors
    // que c'est de l'argent et que c'est son domaine. Les compteurs passent de dix-neuf à
    // vingt-trois, et tous leurs lecteurs sont repris dans le même geste.
    lohnFreigabe: { freigegeben: freigaben.filter((r) => r && r.freigegeben !== false && r.freigabeTs).length,
      zurueckgenommen: freigaben.filter((r) => r && r.freigabeZurueckTs).length },
    lohnKlaerung: { faelle: klaerung.length,
      offen: klaerung.filter((f) => !["geklärt", "für Lohn freigegeben"].includes(String((f || {}).status || ""))).length },
  };
}

// ============================================================
//  11.10.2026 · LAUF 4 — CE QUE LA TROISIÈME SEMAINE A FAIT, LU DANS LE MONDE.
//
//  `W` est le monde au 16.12 (mondeMitLohn). Chaque fait de `woche3` joué par
//  le calendrier est relu dans la clef que sa porte a écrite : le séjour rendu
//  (state:unterkunft), le véhicule rendu (state:fuhrpark), le mois clos
//  (state:monatsabschluss, state:bueroabschluss), le Projekt (state:projekte),
//  la semaine planifiée (plan:week), les lits demandés
//  (state:unterkunft_zuordnungen). Rien n'est recopié du sol.
// ============================================================
export async function woche3Messen(W) {
  const w3 = DATENSATZ.woche3 || {};
  const ende = DATENSATZ.baustellenEnde;
  const a = w3.auftrag || {};
  const uk = await sGet("state:unterkunft", {});
  const belegungen = ((uk && uk.unterkuenfte) || []).flatMap((u) => (u.belegungen || []).map((b) => ({ haus: u.name, maId: b.maId, von: b.von, bis: b.bis || null })));
  const fp = await sGet("state:fuhrpark", {});
  const zugeordnet = ((fp && fp.fahrzeuge) || []).filter((f) => f.mitarbeiterId).map((f) => ({ kennzeichen: f.kennzeichen, maId: f.mitarbeiterId }));
  const abschluss = await sGet("state:monatsabschluss", {});
  const buero = await sGet("state:bueroabschluss", {});
  const projekte = (await sGet("state:projekte", [])) || [];
  const p = projekte.find((x) => x.titel === a.name) || null;
  const auftragEins = W.einsaetze.filter((e) => e.baustelle === a.name);
  const zu = await sGet("state:unterkunft_zuordnungen", {});
  const ukZu = ((zu && zu.zuordnungen) || []).filter((z) => z.baustelle === a.name);
  const status = (x) => (x && typeof x === "object" ? (x.status || (x.geschlossen ? "geschlossen" : null)) : x || null);
  return {
    unterkunft: { belegungen: belegungen.length, offenNachEnde: belegungen.filter((b) => !b.bis || b.bis > ende).length },
    fuhrpark: { zugeordnet },
    monatsabschluss: Object.fromEntries(MONATE.map((m) => [m, { lohn: status(abschluss && abschluss[m]), buero: status(buero && buero[m]) }])),
    auftrag: {
      projekt: p ? { titel: p.titel, kunde: p.kunde, anrs: p.anrs, zeitraum: p.zeitraum, budget: p.budget } : null,
      plan: { schichten: auftragEins.length, unbestaetigt: auftragEins.filter((e) => e.unbestaetigt).length,
        tage: [...new Set(auftragEins.map((e) => isoLokal(e.date)))].sort(),
        lohn: E2(auftragEins.reduce((t, e) => t + (+W.geld.lohnBy[e.id] || 0), 0)) },
      rentabilitaetZeile: W.rent.zeilen.some((z) => z.baustelle === a.name),
      unterkunftZuordnungen: ukZu.map((z) => ({ von: z.von, bis: z.bis, geplant: z.geplant })),
    },
  };
}

// ============================================================
//  12.10.2026 · LAUF 4 — LES SEPT JOURS D'HIVER (lot K8) ET LE VERROU DU MOIS.
//
//  Deux lecteurs, pour que les gestes de régression de K8 et le comparateur
//  sachent leur attendu AVANT d'être écrits, et que l'oracle le dise de ce que
//  l'app FAIT aujourd'hui — jamais de ce qu'elle devrait faire.
// ============================================================

/** Pour chacun des sept jours d'hiver du sol : ce que les moteurs répondent. Le monde ne joue pas
 *  ces jours ; ils sont hors fenêtre. `W` est le monde au dernier jour. */
export async function winterTageMessen(W) {
  const w3 = DATENSATZ.woche3 || {};
  const feiertage = new Set(DATENSATZ.zuschlaege.feiertage || []);
  const sonntage = new Set(DATENSATZ.periode.sonntage || []);
  const samstage = new Set(DATENSATZ.periode.samstage || []);
  const abschluss = (await sGet("state:monatsabschluss", {})) || {};
  const WOCHENTAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const regel = (DATENSATZ.zuschlaege.regeln || []).find((r) => r.typ === "feiertag") || {};
  const out = { _: "Les sept jours d'hiver des gestes de régression (sol : woche3.winterTage), hors fenêtre du test. `feiertagImSol` est ce que le MOTEUR voit : la liste du monde est vide, donc aucune majoration FZ, ce qui est le fait du calendrier et non du barème (la règle reste active à "
    + (regel.proz != null ? regel.proz : "?") + " %).", fzRegel: { proz: regel.proz, aktiv: !!regel.aktiv }, tage: {} };
  for (const t of w3.winterTage || []) {
    const [a, m, j] = t.datum.split("-").map(Number);
    const monat = t.datum.slice(0, 7);
    const dieses = W.einsaetze.filter((e) => isoLokal(e.date) === t.datum);
    out.tage[t.datum] = {
      name: t.name, wochentag: WOCHENTAGE[new Date(a, m - 1, j).getDay()],
      feiertagGesetzlich: !!t.feiertagGesetzlich, laender: t.laender || [],
      feiertagImSol: feiertage.has(t.datum), sonntagImSol: sonntage.has(t.datum), samstagImSol: samstage.has(t.datum),
      monat, monatImLauf: MONATE.includes(monat),
      monatsabschluss: ((abschluss[monat] || {}).status) || null,
      schichtenImPlan: dieses.length, davonUnbestaetigt: dieses.filter((e) => e.unbestaetigt).length,
      lohn: E2(dieses.reduce((s, e) => s + (+W.geld.lohnBy[e.id] || 0), 0)),
      baustellen: [...new Set(dieses.map((e) => e.baustelle))],
    };
  }
  return out;
}

/** Le verrou du mois sur le rattachement d'une facture, MESURÉ : les trois gestes du 16.12 (sol :
 *  woche3.monatsverriegelung) joués par leurs portes, et la lecture de la fonction serveur. Ce
 *  lecteur ÉCRIT dans MEM (il clôt, rouvre et rattache) : il se joue sur un monde jetable. */
/** 12.10.2026 · LAUF 4 — LA DÉCISION SUIVIE SUR LA TROISIÈME SEMAINE, MESURÉE DANS LES FICHIERS
 *  DE K7. Ce lecteur ne joue RIEN et n'écrit rien : il lit les sept `*.woche3.json` et rend les
 *  gestes qui feraient bouger l'argent de 2026 contre mon sol, par la règle que le sol porte
 *  (`woche3.k7Entscheidung`). Lire un chiffre n'est pas un geste d'argent ; un geste que le
 *  Drehbuch attend refusé non plus, il ne bouge rien. Deux états sont justes : des gestes trouvés
 *  (K7 n'a pas encore bougé) ou aucun (il a bougé). Un geste NOUVEAU est une alerte, nommée. */
export function k7KonfliktLesen() {
  const e = DATENSATZ.woche3.k7Entscheidung;
  const pforten = new Set(e.geldPforten);
  const planPforten = new Set(e.planPforten || []);
  const dir = new URL(`../../../../${e.quelle}/`, import.meta.url);
  const dateien = readdirSync(dir).filter((f) => f.endsWith(".woche3.json")).sort();
  const gesten = [];
  const ausserhalb = [];
  for (const f of dateien) {
    const j = JSON.parse(readFileSync(new URL(f, dir), "utf8"));
    for (const g of j.gesten || []) {
      if (!pforten.has(g.tor || "")) continue;
      if (((g.erwartet || {}).ergebnis) === "refus") continue;
      const eing = g.eingabe || {};
      const m = String(eing.baustelle || eing.baustellen || "").match(/VT2609-B(\d\d)/);
      if (!m) continue;
      const nr = Number(m[1]);
      const tag = String(eing.datum || eing.tag || g.tag || "");
      // 12.10.2026 au soir — UN GESTE DE PLAN SE JUGE PAR LA SEMAINE QU'IL PLANIFIE, pas par le
      // jour où il est joué. La première règle comptait le jour : elle accusait le plan définitif
      // de B08 du 14.12 de faire travailler le nouvel Auftrag dans la fenêtre, alors que ses vingt
      // Schichten sont datées du 04 au 08.01.2027 et que le Drehbuch le dit lui-même (« Kosten
      // 2026 : 0,00 € »). Wilfrid a confirmé ce geste (ENTSCHEIDUNGEN-PORTE-5 §1) : il reste CONNU
      // de l'oracle, et il est rangé pour ce qu'il est, un geste qui JOUE le sol (WOCHE3 auftrag
      // planung : 14.12, B08 travaillé en 2027). L'accuser serait porter un motif faux.
      const geplant = planPforten.has(g.tor) ? wochenBeginn(eing.woche) : null;
      const wirkt = geplant || tag;
      if (geplant && geplant > DATENSATZ.periode.bis) {
        ausserhalb.push({ id: g.id, datei: f, tag, baustelle: `B0${nr}`, tor: g.tor,
          geplanteWoche: String(eing.woche || ""), wirktAb: geplant,
          grund: "geste de plan dont la semaine est HORS de la fenêtre : il joue le sol, il ne le contredit pas" });
        continue;
      }
      const alt = nr <= 7 && wirkt > DATENSATZ.baustellenEnde && wirkt <= DATENSATZ.periode.bis;
      const neu = nr === 8 && wirkt >= DATENSATZ.periode.von && wirkt <= DATENSATZ.periode.bis;
      if (alt || neu) gesten.push({ id: g.id, datei: f, tag, baustelle: `B0${nr}`, tor: g.tor,
        grund: alt ? "un chantier du cahier travaille après baustellenEnde" : "le nouvel Auftrag travaille dans la fenêtre" });
    }
  }
  const jeBaustelle = {};
  for (const g of gesten) jeBaustelle[g.baustelle] = (jeBaustelle[g.baustelle] || 0) + 1;
  return { _: "Les gestes d'argent de K7 lus dans ses fichiers par la règle du sol. `gesten` sont ceux qui contredisent le sol, `ausserhalb` ceux qui le jouent (un plan dont la semaine est hors fenêtre). Aucun monde n'est bâti : c'est une lecture.",
    entschieden: e.entschieden, dateien, anzahl: gesten.length, jeBaustelle, gesten,
    ausserhalb, bekannt: [...gesten, ...ausserhalb].map((g) => g.id) };
}

/** « 04.01-10.01.27 » rend « 2027-01-04 » : le LUNDI de la semaine planifiée. L'année n'est écrite
 *  qu'à la fin ; une semaine qui franchit le nouvel an commence donc l'année d'avant. */
function wochenBeginn(woche) {
  const m = String(woche || "").match(/^(\d\d)\.(\d\d)-(\d\d)\.(\d\d)\.(\d\d)$/);
  if (!m) return null;
  const [, vt, vm, , bm, jj] = m;
  const jahr = 2000 + Number(jj) - (Number(vm) > Number(bm) ? 1 : 0);
  return `${jahr}-${vm}-${vt}`;
}

/** 13.10.2026 · LAUF 4 — LA FAMILLE ENTIÈRE DU VERROU DU MOIS, sur les portes qui écrivent de
 *  L'ARGENT (ordre de la coordination du 13.10, sur ma recommandation). Déjà mesuré au 12.10 : le
 *  Büro REFUSE un Bürotag rattrapé dans un mois clos, et la facture CÈDE quand la période finit
 *  dans ce mois (classe A). La question est : les autres portes d'argent tiennent-elles ?
 *
 *  La méthode est la même pour toutes, et c'est ce qui rend le tableau lisible : un monde jetable
 *  où novembre est clos depuis le 03.12, et le MÊME geste, daté dans novembre, à chaque porte. Ce
 *  qui est accepté est un constat, pas une faute de la porte : Wilfrid décidera sur la liste
 *  complète, pas porte par porte (il a déjà choisi de ne rien resserrer avant le test).
 *
 *  Le monde ÉCRIT : l'appelant lui donne un monde jetable et le rebâtit après. */
/** 13.10.2026 · LAUF 4 — LE JALON DES SEPT JOURS D'HIVER, dérivé d'avance (ordre de la deuxième
 *  adjointe du 13.10). La porte 5 §4 dit que ces jours se jugent par le comparateur et leur
 *  `erwartet` seuls tant que K13 (le bilan) et K11 (la couverture) n'ont pas étendu leur fenêtre.
 *  Le jour où l'extension est décidée, il leur faudra ce jalon ; une dérivation ne périme pas
 *  comme une mesure, elle se recalcule, donc elle peut attendre dans l'oracle sans coûter.
 *
 *  Un monde neuf par jour, pour la même raison que le jalon quotidien : dix-sept des dix-neuf
 *  compteurs lisent le dépôt entier et ne valent que sur un monde rejoué jusqu'à ce jour-là. Le
 *  16.12 est mesuré aussi, comme référence : sans lui, « rien ne bouge » n'aurait rien à quoi se
 *  comparer. Lecture seule : le calendrier ne porte aucun geste après le 16.12. */
export async function winterJalonMessen() {
  const tage = DATENSATZ.woche3.winterTage.map((t) => t.datum);
  const bezug = DATENSATZ.periode.bis;
  const out = { _: "Les dix-neuf compteurs du monde à chacun des sept jours d'hiver, plus le dernier jour du lauf comme référence. Dérivé d'avance pour K13 et K11 : le calendrier ne joue rien après le 16.12, mais les Schichten PLANIFIÉES de 2027 entrent dans le compte à mesure que leurs dates passent, sans qu'un euro bouge.",
    bezugstag: bezug, tage: {}, bewegt: {} };
  out.tage[bezug] = await weltZaehlerMessen(await mondeJusqua(bezug), bezug);
  for (const iso of tage) out.tage[iso] = await weltZaehlerMessen(await mondeJusqua(iso), iso);

  const plat = (x, p = "") => Object.entries(x).flatMap(([k, v]) =>
    (v && typeof v === "object" && !Array.isArray(v)) ? plat(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
  const ref = Object.fromEntries(plat(out.tage[bezug]));
  out.zaehler = Object.keys(ref);
  for (const iso of tage) {
    const c = Object.fromEntries(plat(out.tage[iso]));
    const diff = out.zaehler.filter((k) => c[k] !== ref[k])
      .map((k) => ({ zaehler: k, amLetztenTag: ref[k], anDiesemTag: c[k] }));
    out.bewegt[iso] = diff;
  }
  out.unveraendert = tage.filter((iso) => out.bewegt[iso].length === 0);
  out.veraendert = tage.filter((iso) => out.bewegt[iso].length > 0);
  // Ce qui ne doit JAMAIS bouger sur ces jours : l'argent. Le calendrier ne joue rien après le
  // 16.12, donc un euro qui bougerait serait un geste que personne n'a écrit.
  const geldZaehler = ["kraftstoffFreigegeben", "kraftstoffBelege", "lohnabzuege.summe",
    "rechnungen", "rechnungenSumme", "kfzKosten"];
  out.geldUnberuehrt = geldZaehler.every((k) => tage.every((iso) =>
    !out.bewegt[iso].some((d) => d.zaehler === k)));
  // Et la paire qui compte pour le bilan : le nombre de Schichten croît, celui des Schichten
  // CONSTATÉES ne bouge pas. Un bilan qui lirait l'un pour l'autre compterait du travail jamais fait.
  out.geplantGegenDurchgefuehrt = Object.fromEntries(tage.map((iso) => {
    const c = Object.fromEntries(plat(out.tage[iso]));
    return [iso, { schichten: c.schichten, durchgefuehrt: c.schichtenDurchgefuehrt }];
  }));
  return out;
}

/** 13.10.2026 · LAUF 4 — LES GESTES DÉCRITS MAIS NON JOUÉS DE LA TROISIÈME SEMAINE (étage 2 de
 *  l'ordre du 13.10). Quatre faits du sol portent `spielt: false` : les sept Abnahmen, la
 *  Schlussrechnung, l'Austritt du 15.12 et l'embauche du 10.12. Le sol dit par quelle porte ils
 *  passeraient et affirme « aucun euro ». L'oracle ne le mesurait pas : K5 à K7 écrivaient dessus
 *  sur ma parole. Ils sont donc joués ici, sur un monde jetable, et l'euro est RELU après.
 *
 *  L'embauche est le cas intéressant : son geste n'a pas de porte. `neuerMitarbeiterMitSpur` n'est
 *  exporté nulle part, c'est une fermeture locale de l'écran, donc aucun banc ne peut le jouer par
 *  une porte. Ce n'est pas un défaut de l'app, c'est une limite du banc, et elle se dit.
 *
 *  Le monde ÉCRIT : l'appelant lui donne un monde jetable et le rebâtit après. */
export async function beschriebeneGestenMessen(W) {
  const w3 = DATENSATZ.woche3;
  const { koordinationRepository } = await import("../../../modules/koordination/repository.js");
  const essai = async (fn) => { try { const r = await fn(); return { ergebnis: "accepté", motif: null, rueckgabe: r === undefined ? null : true }; }
    catch (e) { return { ergebnis: "refusé", motif: String((e && e.message) || e), rueckgabe: null }; } };
  // L'argent AVANT, relu dans les moteurs : c'est contre ces nombres que « aucun euro » se juge.
  const geld = async () => ({
    brutto: Object.fromEntries(await Promise.all(MONATE.map(async (m) =>
      [m, E2(((await lohnMonat(W, m)).summe || {}).brutto)]))),
    rechnungen: (W.fin.rechnungen || []).length,
    rechnungenSumme: E2((W.fin.rechnungen || []).reduce((t, r) => t + (+r.betrag || 0), 0)),
    zeilenDerRentabilitaet: ((W.rent || {}).zeilen || []).length,
    // LU dans le dépôt, pas dans le `W.sd` en cache : l'Austritt retire une fiche, et un cache
    // aurait rendu « rien n'a bougé » là où une fiche est partie. Mesurer un cache n'est pas mesurer.
    stammdaten: (await stammdatenLesenNorm()).mitarbeiter.length,
  });
  const out = { _: "Les quatre gestes que le sol décrit sans les jouer (spielt: false), joués ici par les portes qu'il nomme, sur un monde jetable, avec l'argent relu avant et après. « aucun euro » n'est plus une affirmation : c'est une mesure.",
    vorher: await geld(), pforten: {} };

  // ① LES SEPT ABNAHMEN. L'app n'a pas d'Abnahme de chantier : le sol passe par l'Endabnahme d'une
  //    Aufgabe de coordination, `todoSpeichern` puis `todoStatus "geprueft"`.
  const abn = [];
  for (const a of w3.abnahmen.liste) {
    const titel = `VT2609 Abnahme ${a.baustelle} ${a.datum}`;
    const pose = await essai(() => alsAkteur(AKTEURE.master, () => koordinationRepository.todoSpeichern({
      titel, besitzerRolle: "einsatzleiter", quelle: "selbst", status: "offen",
      deadline: a.datum, prioritaet: "wichtig", wer: AKTEURE.master.name, rolle: "master" })));
    const liste = ((await koordinationRepository.uebersicht()) || {}).todos || [];
    const t = liste.find((x) => x.titel === titel);
    const juge = t ? await essai(() => alsAkteur(AKTEURE.master, () => koordinationRepository.todoStatus({
      id: t.id, status: "geprueft", wer: AKTEURE.master.name, rolle: "master" }))) : { ergebnis: "non joué", motif: "la tâche n'a pas été retrouvée" };
    const nach = ((await koordinationRepository.uebersicht()) || {}).todos || [];
    const t2 = nach.find((x) => x.titel === titel);
    abn.push({ baustelle: a.baustelle, datum: a.datum, anlegen: pose.ergebnis,
      pruefen: juge.ergebnis, motif: juge.motif, status: t2 ? t2.status : null });
  }
  out.pforten.abnahmen = { porte: "koordinationRepository.todoSpeichern + todoStatus geprueft",
    anzahl: abn.length, je: abn,
    alleGeprueft: abn.every((x) => x.status === "geprueft") };

  // ② LA SCHLUSSRECHNUNG. Le sol dit que l'app ne connaît ni Schluss- ni Abschlagsrechnung, et que
  //    le geste est la RELECTURE du Leistungszeitraum. Les deux se mesurent : le mot dans le code,
  //    et le geste à la porte. Une Rechnung de plus compterait le même euro deux fois.
  const quelle = ["src/modules/ln", "src/modules/statistik", "src/legacy/App.jsx"];
  out.pforten.schlussrechnung = { porte: "statistikRepository.rechnungZeitraumSetzen",
    wortImCode: wortZaehlen(quelle, /schlussrechnung|abschlagsrechnung/i),
    je: await Promise.all((DATENSATZ.rechnungen || []).map(async (r) => ({ nr: r.nr,
      ...(await essai(() => alsAkteur(AKTEURE.statistiker, () => statistikRepository.rechnungZeitraumSetzen({
        nr: r.nr, von: r.von, bis: r.bis, akteur: AKTEURE.statistiker.name,
        drole: "statistiker", akzeptiert: true })))) }))) };

  // ③ L'AUSTRITT DU 15.12, sur une fiche d'essai du staging, hors des quinze du cahier.
  //    Il y a DEUX gestes, et le sol le dit : la cascade (une porte) et le registre des sorties
  //    (une fonction pure de lib/stammdaten.js, dont le résultat doit être ÉCRIT). Mesurer la
  //    première seule aurait laissé croire que l'Austritt ne retire personne de Stammdaten.
  const u = (DATENSATZ.stagingPersonen.essai || []).find((x) => x.id === w3.austritt.person);
  const idx = W.sd.mitarbeiter.findIndex((x) => x.id === w3.austritt.person);
  const austritt = { person: w3.austritt.person, datum: w3.austritt.datum,
    imStammVorher: idx >= 0, stammdatenVorher: W.sd.mitarbeiter.length };
  austritt.kaskade = { porte: "verwaltungRepository.mitarbeiterEntfernt",
    ...(await essai(() => alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.mitarbeiterEntfernt(
      w3.austritt.person, AKTEURE.verwaltung.name, (u || {}).name || null, w3.austritt.grund)))) };
  austritt.stammdatenNachKaskade = (await stammdatenLesenNorm()).mitarbeiter.length;
  // Le registre : la fonction pure, puis l'écriture par la porte des Stammdaten.
  const sdVor = await stammdatenLesenNorm();
  const i2 = sdVor.mitarbeiter.findIndex((x) => x.id === w3.austritt.person);
  austritt.register = { porte: "lib/stammdaten.js mitarbeiterEntfernen (fonction pure) + la porte des Stammdaten",
    ...(i2 < 0 ? { ergebnis: "non joué", motif: "la fiche n'est plus dans Stammdaten" }
      : await essai(async () => {
        const neu = mitarbeiterEntfernen(sdVor, i2, w3.austritt.datum);
        await alsAkteur(AKTEURE.master, () => stammdatenSchreiben(neu, {
          schreiben: async (k, v) => { await sSet(k, v); return true; }, drole: "master" }));
      })) };
  const sdNach = await stammdatenLesenNorm();
  austritt.stammdatenNachher = sdNach.mitarbeiter.length;
  austritt.nochImStamm = !!sdNach.mitarbeiter.find((x) => x.id === w3.austritt.person);
  // La règle du sol : aucun des quinze n'est touché. Elle se vérifie, elle ne se suppose pas.
  austritt.dieFuenfzehnUnberuehrt = DATENSATZ.mitarbeiter
    .every((m) => !!sdNach.mitarbeiter.find((x) => x.id === m.id));
  out.pforten.austritt = austritt;

  // ④ L'EMBAUCHE : mesurée par LECTURE, parce qu'elle n'a pas de porte. Le Drehbuch de K7 nomme
  //    « stammdaten.neuerMitarbeiterMitSpur » et le place à App.jsx:2416 ; ce nom n'est exporté
  //    nulle part et la fonction est une fermeture locale de l'écran. Aucun banc ne peut jouer ce
  //    geste par une porte : c'est une limite du banc, pas un défaut de l'app.
  out.pforten.einstellung = { porte: w3.einstellung.porte, spielbarAmBanc: false,
    exporte: wortZaehlen(["src"], /export[^\n]*neuerMitarbeiterMitSpur/),
    vorkommen: wortZaehlen(["src/legacy/App.jsx"], /neuerMitarbeiterMitSpur/),
    grund: "la fonction est une fermeture locale de src/legacy/App.jsx (déclarée à la ligne 18254) ; aucun module ne l'exporte, donc aucune porte ne l'atteint" };

  // L'ARGENT APRÈS : c'est ici que « aucun euro » se prouve ou tombe.
  out.nachher = await geld();
  out.euroBewegt = Object.fromEntries(Object.entries(out.nachher)
    .map(([k, v]) => [k, JSON.stringify(v) !== JSON.stringify(out.vorher[k])]));
  return out;
}

/** Compte les lignes d'un motif dans des fichiers ou des dossiers du dépôt, sans jamais exécuter
 *  ce qu'il lit. Les bancs de ce lot affirment des « zéro » sur le code : un zéro se compte. */
function wortZaehlen(pfade, muster) {
  let n = 0;
  const lesen = (rel) => {
    const abs = new URL(`../../../../${rel}`, import.meta.url);
    let st; try { st = statSync(abs); } catch { return; }
    if (st.isDirectory()) {
      for (const f of readdirSync(abs)) {
        if (f === "__tests__" || f === "node_modules") continue;
        lesen(`${rel}/${f}`);
      }
      return;
    }
    if (!/\.(js|jsx|mjs)$/.test(rel)) return;
    for (const l of readFileSync(abs, "utf8").split("\n")) if (muster.test(l)) n++;
  };
  for (const p of pfade) lesen(p);
  return n;
}

/** 13.10.2026 · LAUF 4 — LE JALON QUOTIDIEN COMPLET : les dix-neuf compteurs du monde, à chacun
 *  des vingt et un jours (ordre de la coordination du 13.10, étage 1 étendu). L'oracle ne les
 *  mesurait qu'à QUATRE dates, et l'étage précédent a prouvé sur deux compteurs qu'un total juste
 *  au dernier jour peut être faux au milieu. Or chaque jour du Drehbuch lit un écran.
 *
 *  UN MONDE NEUF PAR JOUR, et c'est le seul moyen honnête. Dix-sept des dix-neuf compteurs lisent
 *  le dépôt ENTIER : ils ne valent que sur un monde rejoué jusqu'à ce jour-là et pas plus loin.
 *  Rejouer le calendrier par paliers sur un même monde aurait doublé les gestes non idempotents
 *  (un mouvement de matériel, une facture) et le faux aurait été silencieux. Vingt et un mondes
 *  coûtent une quarantaine de secondes, mesurées : c'est le prix d'une mesure qui ne mente pas.
 *
 *  Les compteurs eux-mêmes viennent de `weltZaehlerMessen`, la MÊME définition que les jalons
 *  emploient : deux copies des mêmes nombres finiraient par diverger le jour où l'une bouge. */
export async function tagesJalonMessen() {
  const [a1, m1, j1] = DATENSATZ.periode.von.split("-").map(Number);
  const tage = [];
  for (let d = new Date(a1, m1 - 1, j1); isoLokal(d) <= DATENSATZ.periode.bis; d.setDate(d.getDate() + 1))
    tage.push(isoLokal(d));
  const out = { _: "Les dix-neuf compteurs du monde à CHACUN des vingt et un jours, chacun mesuré sur un monde neuf rejoué jusqu'à ce jour-là. Même définition que les jalons (weltZaehlerMessen). Ce que l'écran doit montrer le jour où le Drehbuch le lit, et non seulement en fin de fenêtre.",
    von: DATENSATZ.periode.von, bis: DATENSATZ.periode.bis, tage: {} };
  for (const iso of tage) out.tage[iso] = await weltZaehlerMessen(await mondeJusqua(iso), iso);

  // L'invariant, le même que l'étage précédent : aucun compteur ne décroît d'un jour au suivant,
  // et le dernier jour porte ce que le jalon du dernier jour porte. Un compteur qui décroîtrait
  // dirait qu'un geste a été défait sans que le monde le sache, et c'est un rouge, pas un détail.
  const plat = (x, p = "") => Object.entries(x).flatMap(([k, v]) =>
    (v && typeof v === "object" && !Array.isArray(v)) ? plat(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
  const schluessel = plat(out.tage[tage[0]]).map(([k]) => k);
  out.zaehler = schluessel;
  out.ruecklaeufig = [];
  for (let i = 1; i < tage.length; i++) {
    const vor = Object.fromEntries(plat(out.tage[tage[i - 1]]));
    const nach = Object.fromEntries(plat(out.tage[tage[i]]));
    for (const k of schluessel)
      if (Number(nach[k]) < Number(vor[k]))
        out.ruecklaeufig.push({ zaehler: k, tag: tage[i], vorher: vor[k], nachher: nach[k] });
  }
  // Et le jour où chaque compteur bouge pour la première fois : c'est ce que la phase F cherche
  // quand elle demande « à partir de quand l'écran doit-il montrer quelque chose ici ».
  out.ersterTag = {};
  for (const k of schluessel) {
    const t = tage.find((iso) => Number(Object.fromEntries(plat(out.tage[iso]))[k]) > 0);
    out.ersterTag[k] = t || null;
  }
  out.summe = Object.fromEntries(plat(out.tage[tage[tage.length - 1]]));
  return out;
}

/** 14.10.2026 · LAUF 4 (K3) — LE JUGEMENT D'UN SOIR, et ce qu'il faut pour qu'un soir se ferme.
 *
 *  Le §2 du concept porte « Oracle : 3 soirs fermés sur 28 », à mener à 28 sur 28, et la mesure a
 *  montré que 21 des 28 soirs ne sont pas FAUX mais MUETS : `bilan.mjs` ne rend ni fermé ni ouvert
 *  (`geschlossen: null`) quand aucun geste du jour ne cite l'oracle, et seuls sept jours du
 *  Drehbuch en citent un. La matière du soir, elle, existe pour les 28 jours — les compteurs du
 *  jalon quotidien et ceux des jours d'hiver.
 *
 *  Cette fonction est le chaînon qui manque, et elle est écrite pour être appelée PAR LE JOUEUR DU
 *  BANC : à la fin d'un jour joué, elle confronte les compteurs du monde TEL QU'IL EST au jalon que
 *  l'oracle porte pour ce jour, et rend la ligne que `orakelNorm` de `bilan.mjs` lit déjà
 *  (`art: "orakel"`, `geprueft`, `gleich`, `geschlossen`). Un soir se ferme alors sur l'ORACLE DU
 *  SOIR, et non sur ce qu'un geste cite par hasard.
 *
 *  LA DÉFINITION DES COMPTEURS N'EST PAS REDITE : `weltZaehlerMessen` est la même pour les quatre
 *  jalons, pour la table quotidienne et pour ce jugement, et elle lit les dépôts, donc elle mesure
 *  le monde du banc quand c'est le banc qui l'appelle. Sans `W`, elle rejoue le monde du sol jusqu'à
 *  ce jour : le jugement rend alors 23 sur 23, ce qui garde la FONCTION et n'affirme rien du banc.
 *
 *  `abweichungen` nomme chaque compteur en désaccord, avec le soll et l'ist : un soir ouvert doit
 *  dire POURQUOI, sinon il n'est pas corrigible.
 */
export async function abendUrteilMessen(tag, orakel, { W = null } = {}) {
  const soll = (orakel && orakel.tagesJalon && orakel.tagesJalon.tage && orakel.tagesJalon.tage[tag])
    || (orakel && orakel.winterJalon && orakel.winterJalon.tage && orakel.winterJalon.tage[tag])
    || null;
  if (!soll) return { art: "orakel", tag, geprueft: 0, gleich: 0, geschlossen: null,
    grund: "l'oracle ne porte aucun jalon pour ce jour", abweichungen: [] };
  const welt = W || await mondeJusqua(tag);
  // 15.10.2026 — UN MONDE INCOMPLET NE SE JUGE PAS, ET NE S'ACCUSE PAS. Si
  // `plan:index` nomme une semaine que le magasin n'a pas, les compteurs
  // d'argent portent sur moins de semaines que le sol : l'écart qui en sort
  // n'est pas un écart de l'oracle, c'est un monde tronqué. Troisième état,
  // comme pour un jour sans jalon — ni vert optimiste ni rouge menteur.
  const fehlend = (welt && welt.fehlendeWochen) || [];
  if (fehlend.length) return { art: "orakel", tag, geprueft: 0, gleich: 0, geschlossen: null,
    grund: `le monde de ce soir est TRONQUÉ : plan:index nomme ${fehlend.length} semaine(s) `
      + `sans leur clef plan:week (${fehlend.join(", ")}), donc les compteurs d'argent `
      + "porteraient sur moins de semaines que le sol. Rien à juger tant que le monde est incomplet.",
    fehlendeWochen: fehlend, abweichungen: [] };
  const ist = await weltZaehlerMessen(welt, tag);
  const plat = (x, p = "") => Object.entries(x).flatMap(([k, v]) =>
    (v && typeof v === "object" && !Array.isArray(v)) ? plat(v, `${p}${k}.`) : [[`${p}${k}`, v]]);
  const S = Object.fromEntries(plat(soll)), I = Object.fromEntries(plat(ist));
  const schluessel = Object.keys(S);
  const abweichungen = schluessel
    .filter((k) => String(S[k]) !== String(I[k]))
    .map((k) => ({ zaehler: k, soll: S[k], ist: I[k] === undefined ? null : I[k] }));
  return { art: "orakel", tag,
    geprueft: schluessel.length, gleich: schluessel.length - abweichungen.length,
    geschlossen: abweichungen.length === 0, abweichungen };
}

/** 13.10.2026 · LAUF 4 — LES COMPTEURS JOUR PAR JOUR DES SCHULUNGEN ET DES BÜROTAGE (étage 1 de
 *  l'ordre du 13.10). L'oracle portait leurs TOTAUX au dernier jour (19 et 34) et ne disait pas ce
 *  que l'écran doit montrer AU JOUR où chacun tombe. Un compteur juste en fin de fenêtre peut être
 *  faux au milieu, et c'est au milieu que la phase F regarde : chaque jour du Drehbuch lit un écran.
 *
 *  Rien n'est joué : les deux dépôts sont lus et répartis par leur DATE. Aucun identifiant n'entre
 *  dans la mesure — le Bürotag porte un uuid tiré, et un oracle ne porte pas un nombre qui n'est
 *  pas un fait. Ce qui entre : le compte du jour, le cumul, les heures, et QUI est concerné. */
export function tagesZaehlerMessen(W) {
  const [a1, m1, j1] = DATENSATZ.periode.von.split("-").map(Number);
  const tage = [];
  for (let d = new Date(a1, m1 - 1, j1); isoLokal(d) <= DATENSATZ.periode.bis; d.setDate(d.getDate() + 1))
    tage.push(isoLokal(d));
  const amTag = (liste, iso) => liste.filter((x) => String(x.datum || "").slice(0, 10) === iso);
  const out = { _: "Ce que les deux compteurs doivent montrer CHAQUE jour de la fenêtre : le compte du jour, le cumul depuis le premier jour, les heures, et les hommes concernés. Lecture pure des deux dépôts, répartis par leur date ; aucun identifiant tiré n'y entre.",
    von: DATENSATZ.periode.von, bis: DATENSATZ.periode.bis, tage: {} };
  const sch = W.schulungen || [], bur = W.buero || [];
  let kSch = 0, kBur = 0, kBurStd = 0, kSchStd = 0;
  for (const iso of tage) {
    const s2 = amTag(sch, iso), b2 = amTag(bur, iso);
    const sStd = s2.reduce((n, x) => n + (+x.stundenProTag || 0), 0);
    const bStd = b2.reduce((n, x) => n + (+x.stunden || 0), 0);
    kSch += s2.length; kBur += b2.length; kBurStd = E2(kBurStd + bStd); kSchStd = E2(kSchStd + sStd);
    out.tage[iso] = {
      schulungen: { neu: s2.length, kumuliert: kSch, stunden: E2(sStd), stundenKumuliert: kSchStd,
        maIds: s2.map((x) => x.mitarbeiterId).sort(),
        themen: [...new Set(s2.map((x) => x.thema))].sort() },
      buero: { neu: b2.length, kumuliert: kBur, stunden: E2(bStd), stundenKumuliert: kBurStd,
        maIds: b2.map((x) => x.maId).sort(),
        geprueft: b2.filter((x) => x.geprueft).length },
    };
  }
  // Les totaux, et la preuve que la répartition ne perd rien : la somme des jours égale le dépôt.
  out.summe = { tage: tage.length,
    schulungen: kSch, schulungenImDepot: sch.length, schulungStunden: kSchStd,
    bueroTage: kBur, bueroTageImDepot: bur.length, bueroStunden: kBurStd,
    ausserhalbDerPeriode: { schulungen: sch.length - kSch, buero: bur.length - kBur } };
  out.jeMitarbeiter = Object.fromEntries(DATENSATZ.mitarbeiter.map((m) => [m.id, {
    schulungen: sch.filter((x) => x.mitarbeiterId === m.id).length,
    bueroTage: bur.filter((x) => x.maId === m.id).length,
    bueroStunden: E2(bur.filter((x) => x.maId === m.id).reduce((n, x) => n + (+x.stunden || 0), 0)) }]));
  return out;
}

/** 13.10.2026 · LAUF 4 — LA SEMAINE DE 2027, CE QU'ELLE CONTIENT ET LA PREUVE DE SON ZÉRO EURO
 *  (étage 2 de l'ordre du 13.10). C'est la garde de la décision que Wilfrid a confirmée : le
 *  nouvel Auftrag se PLANIFIE dans la fenêtre et se TRAVAILLE en 2027. L'oracle disait que le plan
 *  existe ; il ne disait pas ce qu'il contient, ni pourquoi pas un euro de 2026 ne bouge.
 *
 *  Le zéro tient par TROIS causes indépendantes, et c'est ce qui le rend solide : la troisième ne
 *  dépend même pas de la date. Si l'une tombe, les autres parlent encore, et la mesure dit laquelle.
 *  Lecture pure : rien n'est joué, rien n'est écrit. */
export async function woche2027Messen(W) {
  const a = DATENSATZ.woche3.auftrag;
  const tag = weekTagFor(new Date(...a.leistungszeitraum.von.split("-").map((x, i) => (i === 1 ? +x - 1 : +x))));
  const w = await planungRepository.readWeek(tag);
  const eins = w ? weekEinsaetze(w) : [];
  const idVonName = new Map(W.sd.mitarbeiter.map((m) => [m.name, m.id]));
  const je = {};
  for (const e of eins) {
    const k = `${idVonName.get(e.name) || e.name}|${e.funktion}`;
    je[k] = (je[k] || 0) + 1;
  }
  // ① LE PLAN : ce que la semaine contient, lu par la fonction de l'écran (`weekEinsaetze`).
  const inhalt = { woche: tag, existiert: !!w, kaesten: ((w || {}).blocks || []).length,
    schichten: eins.length, jeMannUndFunktion: je,
    maenner: [...new Set(eins.map((e) => idVonName.get(e.name) || e.name))].sort(),
    zeiten: [...new Set(eins.map((e) => `${e.von}-${e.bis}`))],
    nettoMinuten: eins.reduce((n, e) => n + (+e.net || 0), 0),
    bestaetigt: eins.filter((e) => e.gm && e.gm !== e.name).length,
    durchgefuehrt: eins.filter((e) => e.durchgefuehrt).length,
    baustellen: [...new Set(eins.map((e) => e.baustelle))] };

  // ② LE ZÉRO, par trois causes que l'on peut perdre séparément.
  const janvier = await lohnMonat(W, `${a.leistungszeitraum.von.slice(0, 4)}-01`);
  const nullEuro = {
    // a) L'ÉTAT : ces Schichten sont PLANIFIÉES, pas constatées. Demandé au moteur de paie pour
    //    janvier 2027 lui-même, il ne rend aucune ligne : le zéro ne vient donc pas de la date.
    ausDemZustand: { monat: `${a.leistungszeitraum.von.slice(0, 4)}-01`,
      zeilen: (janvier.rows || []).length, brutto: E2((janvier.summe || {}).brutto),
      regel: "une ligne de paie naît d'un Einsatz CONSTATÉ : ces vingt Schichten ne sont ni confirmées ni constatées" },
    // b) LE MOIS : le lauf n'a que deux mois de paie, et janvier 2027 n'en est pas.
    ausDemMonat: { monateDesLaufs: MONATE,
      januarImLauf: MONATE.includes(`${a.leistungszeitraum.von.slice(0, 4)}-01`) },
    // c) L'ANNÉE : les vingt Einsätze SONT dans la matière de la Statistik, et la Rentabilität ne
    //    les voit pas : son ancre est le dernier jour du lauf, donc l'année 2026.
    ausDemJahr: { einsaetzeInDerMaterie: (W.geld.all || []).filter((e) => String(e.date || "").includes("2027")).length,
      zeilenDerRentabilitaet: ((W.rent || {}).zeilen || []).length,
      baustellenDerRentabilitaet: ((W.rent || {}).zeilen || []).map((z) => z.baustelle).sort(),
      neueBaustelleHatZeile: ((W.rent || {}).zeilen || []).some((z) => z.baustelle === a.name) },
  };
  return { _: "La semaine de 2027 du nouvel Auftrag : son contenu lu dans la planification, et la preuve que pas un euro de 2026 n'en vient. Le zéro tient par l'ÉTAT des Schichten (planifiées, pas constatées), par le MOIS (janvier 2027 n'est pas un mois de paie du lauf) et par l'ANNÉE (l'ancre de la Rentabilität est le dernier jour du lauf). Lecture pure.",
    auftrag: { key: a.key, name: a.name, anr: a.anr, budget: a.projekt.budget,
      leistungszeitraum: a.leistungszeitraum, team: a.team },
    inhalt, nullEuro };
}

export async function verriegelungFamilieMessen(W) {
  // Les semaines sont celles QUE LE MONDE PORTE (`planungRepository.listWeeks` en rend quatre) :
  // une semaine inventée ferait refuser la sonde avant la porte, et ce refus ne prouverait rien.
  const ZU = { tag: "2026-11-20", monat: "2026-11", woche: "23.11-29.11.26" };   // mois CLOS
  const OFFEN = { tag: "2026-12-14", monat: "2026-12", woche: "07.12-13.12.26" }; // mois OUVERT
  const { kraftstoffRepository: kr } = await import("../../../modules/kraftstoff/repository.js");
  const { materialRepository } = await import("../../../modules/material/repository.js");
  const { zeitbefundRepository } = await import("../../../modules/zeitbefund/repository.js");
  const { fuhrparkRepository } = await import("../../../modules/fuhrpark/repository.js");
  const { durchfuehrungRepository } = await import("../../../modules/durchfuehrung/repository.js");
  const { bestaetigungRepository } = await import("../../../modules/bestaetigung/repository.js");

  // ---- LA PREUVE DU GESTE, PAS DU NOM ----------------------------------------------------------
  // 13.10.2026 · LAUF 4, sur la remarque de la coordination : « une garde se surveille par son
  // GESTE, pas par son nom ». Un relevé qui lit « accepté » ne prouve RIEN : une porte peut
  // accepter et n'avoir rien écrit (geste rejoué à l'identique, façade, alias), et compter cela
  // pour un trou dans le verrou serait un faux constat. On photographie donc le DÉPÔT lui-même
  // avant et après chaque geste, et on rend la liste des clés qui ont bougé. Trois réponses
  // deviennent distinctes : refusé et rien d'écrit (la garde a mordu), accepté et des clés
  // changées (le geste est passé pour de bon), accepté et RIEN de changé (on ne peut pas prouver
  // que la porte a été vue : ce n'est pas un trou, c'est une mesure sans valeur, et elle se dit).
  const photo = () => Object.fromEntries(Object.entries(MEM).map(([k, v]) => [k, JSON.stringify(v)]));
  const bewegt = (vor, nach) => [...new Set([...Object.keys(vor), ...Object.keys(nach)])]
    .filter((k) => vor[k] !== nach[k]).sort();
  const essai = async (meta, fn) => {
    const vor = photo();
    let r;
    try { await fn(); r = { ergebnis: "accepté", motif: null }; }
    catch (e) { r = { ergebnis: "refusé", motif: String((e && e.message) || e) }; }
    const schluessel = bewegt(vor, photo());
    return { ...meta, ...r, geschrieben: schluessel,
      beweis: r.ergebnis === "accepté"
        ? (schluessel.length ? "le geste a écrit" : "ACCEPTÉ SANS ÉCRIRE : la porte n'a pas été prouvée vue")
        : (schluessel.length ? "REFUSÉ MAIS A ÉCRIT : à instruire" : "la garde a mordu, rien n'est écrit") };
  };

  const ma = DATENSATZ.mitarbeiter[0];
  const maName = (W.sd.mitarbeiter.find((x) => x.id === ma.id) || {}).name;
  const bst = baustelleName(DATENSATZ.baustellen[0].key);
  const einsatzIm = (monat) => (W.einsaetze || [])
    .find((e) => String(isoLokal(e.date) || "").slice(0, 7) === monat);
  const fz = (await fuhrparkRepository.liste())[0];
  const artikel = ((await materialRepository.uebersicht()).inventar || [])[0];

  // ---- LES NEUF PORTES, CHACUNE JOUÉE DEUX FOIS -----------------------------------------------
  // Chaque porte est décrite UNE fois et jouée deux fois : le même geste daté dans le mois CLOS,
  // où la garde doit mordre, puis dans le mois OUVERT, où elle doit laisser passer. C'est le second
  // essai qui donne sa valeur au premier : un verrou qui refuse tout est aussi faux qu'un verrou
  // qui n'arrête rien, et seul le refus dans le mois ouvert le révèle.
  const PFORTEN = [
    { id: "buero", porte: "bueroRepository.eintragen", was: "un Bürotag rattrapé",
      spielen: (F) => alsAkteur(AKTEURE.lohn, () => bueroRepository.eintragen({
        maId: ma.id, datum: F.tag, von: "08:00", bis: "12:00",
        notiz: `VT2609 Sonde ${F.monat}`, akteur: AKTEURE.lohn.name })) },
    { id: "zeitbefund", porte: "zeitbefundRepository.istSetzen", was: "l'IST d'une Schicht du mois",
      // `tag` est une DATE, pas un jeton de semaine : c'est ce que l'écran passe
      // (`Zeiterfassung.jsx:310`) et c'est cette date que le verrou lit. Passer le jeton le
      // ferait tronquer à dix caractères, le mois deviendrait illisible et la garde se tairait.
      spielen: (F, e) => alsAkteur(AKTEURE.einsatzleiter, () => zeitbefundRepository.istSetzen({
        sid: e.id, tag: isoLokal(e.date), person: { name: e.name },
        ort: { weekTag: e.weekTag, bi: e.block, d: e.tag, pi: e.pi },
        von: "06:00", bis: "15:00", akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter" })) },
    { id: "fuhrpark", porte: "fuhrparkRepository.kfzKostenSpeichern", was: "un coût de véhicule daté",
      spielen: (F) => alsAkteur(AKTEURE.fuhrpark, () => fuhrparkRepository.kfzKostenSpeichern({
        art: "sonstiges", fahrzeugId: fz.id, bezeichnung: `VT2609 Sonde ${F.monat}`,
        betrag: 100, datum: F.tag, rolle: "fuhrpark" })) },
    { id: "material", porte: "materialRepository.verbrauchBuchen", was: "la consommation d'un article sur une Schicht",
      spielen: (F) => alsAkteur(AKTEURE.material, () => materialRepository.verbrauchBuchen({
        artikelId: artikel && artikel.id, name: artikel && artikel.name, menge: 1,
        schicht: { tag: F.tag, baustelle: bst, person: maName },
        akteur: AKTEURE.material.name, rolle: "material" })) },
    { id: "kraftstoff", porte: "kraftstoffRepository.tankbelegDirektAnlegen", was: "un justificatif de carburant daté",
      spielen: (F) => alsAkteur(AKTEURE.lohn, () => kr.tankbelegDirektAnlegen({
        dateiId: `vt2609-sonde-${F.monat}`, belegBetrag: 90, note: `VT2609 Sonde ${F.monat}`,
        akteur: AKTEURE.lohn.name, von: F.tag, bis: F.tag, tankstelle: "Shell A5" })) },
    { id: "durchfuehrung", porte: "durchfuehrungRepository.setzen", was: "constater une Schicht, SANS motif",
      spielen: (F, e) => alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
        tag: e.weekTag, name: e.name, maId: e.maId, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
        status: "durchgefuehrt", akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter",
        schichtDatum: isoLokal(e.date) })) },
    { id: "durchfuehrungMitGrund", porte: "durchfuehrungRepository.setzen (notiz)",
      was: "le MÊME constat, avec un rôle permis ET un motif écrit",
      spielen: (F, e) => alsAkteur(AKTEURE.einsatzleiter, () => durchfuehrungRepository.setzen({
        tag: e.weekTag, name: e.name, maId: e.maId, schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`,
        status: "durchgefuehrt", akteur: AKTEURE.einsatzleiter.name, rolle: "einsatzleiter",
        schichtDatum: isoLokal(e.date),
        notiz: "VT2609 Sonde : constat tardif, Nachweis reçu après la clôture" })) },
    { id: "bestaetigung", porte: "bestaetigungRepository.antwort", was: "confirmer une Schicht",
      // Le monde a déjà confirmé ses Schichten : on répond l'INVERSE, sinon le geste serait rejoué
      // à l'identique et n'écrirait rien, et la mesure ne prouverait pas que la porte a été vue.
      spielen: (F, e) => bestaetigungRepository.antwort({ tag: e.weekTag, name: e.name,
        schichtKey: `b${e.block}:t${e.tag}:p${e.pi}`, status: "abgelehnt", quelle: "app",
        grund: "VT2609 Sonde du verrou", alleSchichten: [`b${e.block}:t${e.tag}:p${e.pi}`] }) },
    { id: "planung", porte: "planungRepository.writeWeek", was: "réécrire une semaine, avec un changement réel",
      // La semaine est LUE puis modifiée d'un titre : réécrite à l'identique, la porte n'écrirait
      // rien et « accepté » ne prouverait pas qu'elle a été vue.
      spielen: async (F) => {
        const w = await planungRepository.readWeek(F.woche);
        if (!w || !(w.blocks || []).length) throw new Error(`sonde : aucune semaine ${F.woche} à relire`);
        const kopie = JSON.parse(JSON.stringify(w));
        kopie.blocks[0].titles = [`VT2609 Sonde ${F.monat}`, ...(kopie.blocks[0].titles || []).slice(1)];
        return planungRepository.writeWeek(F.woche, kopie);
      } },
  ];

  const out = { _: "Chaque porte qui écrit de l'argent, jouée DEUX fois : le même geste daté dans le mois CLOS (novembre, clos depuis le 03.12) où la garde doit mordre, puis dans le mois OUVERT (décembre) où elle doit laisser passer. Chaque essai rend les clés du dépôt qui ont bougé : « accepté » sans écriture ne prouve pas que la porte a été vue, et ne compte donc pas pour un trou.",
    geschlossen: ZU, offen: OFFEN, pforten: {} };
  out.monate = { [ZU.monat]: await abschlussRepository.istGeschlossen(ZU.monat),
    [OFFEN.monat]: await abschlussRepository.istGeschlossen(OFFEN.monat) };
  const eZu = einsatzIm(ZU.monat), eOffen = einsatzIm(OFFEN.monat);
  out.schichten = {
    [ZU.monat]: eZu ? { datum: isoLokal(eZu.date), name: eZu.name, baustelle: eZu.baustelle } : null,
    [OFFEN.monat]: eOffen ? { datum: isoLokal(eOffen.date), name: eOffen.name, baustelle: eOffen.baustelle } : null };
  if (!eZu || !eOffen) throw new Error("sonde : il faut une Schicht réelle dans chaque mois");

  for (const P of PFORTEN) {
    out.pforten[P.id] = { porte: P.porte, was: P.was,
      imGeschlossenen: await essai({}, () => P.spielen(ZU, eZu)),
      imOffenen: await essai({}, () => P.spielen(OFFEN, eOffen)) };
  }

  // ---- LE JUGEMENT, PORTE PAR PORTE -----------------------------------------------------------
  // Il ne se déduit pas du seul mois clos : une porte ne « tient » que si elle refuse dans le mois
  // clos ET laisse passer dans le mois ouvert, écriture prouvée des deux côtés.
  for (const [, p] of Object.entries(out.pforten)) {
    const z = p.imGeschlossenen, o2 = p.imOffenen;
    p.urteil = z.ergebnis === "refusé" && o2.ergebnis === "accepté" && o2.geschrieben.length
      ? "verriegelt" // la garde mord dans le mois clos et laisse passer dans le mois ouvert
      : z.ergebnis === "accepté" && z.geschrieben.length
        ? "ohne Verriegelung" // le geste est passé POUR DE BON dans le mois clos : constat
        : z.ergebnis === "accepté"
          ? "nicht beweisbar" // accepté sans rien écrire : la porte n'est pas prouvée vue
          : "beidseitig abgelehnt"; // refusé des deux côtés : le refus ne dit rien du mois
  }
  const par = (u) => Object.entries(out.pforten).filter(([, p]) => p.urteil === u).map(([k]) => k);
  // La porte de service n'est PAS déduite du résultat : elle est lue dans la règle de l'app
  // (`durchfuehrung/abschluss.js:132-137`, un rôle permis plus un motif écrit font entrer la
  // correction comme Nachtrag). La compter parmi les constats serait accuser l'app d'un trou là
  // où elle a écrit une règle. Les constats sont donc ce qui passe SANS règle qui le prévoie.
  const DIENST_TUER = ["durchfuehrungMitGrund"];
  out.klassen = {
    verriegelt: { was: "refusent dans le mois clos ET laissent passer dans le mois ouvert, écriture prouvée des deux côtés", pforten: par("verriegelt") },
    dienstTuer: { was: "passent dans le mois clos PARCE QUE l'app le prévoit : rôle permis et motif écrit, la correction entrant comme Nachtrag (durchfuehrung/abschluss.js:132-137). Règle lue, pas déduite.",
      pforten: DIENST_TUER.filter((k) => par("ohne Verriegelung").includes(k)) },
    ohneVerriegelung: { was: "le geste passe POUR DE BON dans le mois clos, écriture prouvée, et aucune règle ne le prévoit : constat pour la liste de Wilfrid",
      pforten: par("ohne Verriegelung").filter((k) => !DIENST_TUER.includes(k)) },
    nichtBeweisbar: { was: "acceptent sans rien écrire : la porte n'est pas prouvée vue, et cela ne compte pas pour un trou", pforten: par("nicht beweisbar") },
    beidseitigAbgelehnt: { was: "refusent AUSSI dans le mois ouvert : leur refus ne prouve rien du verrou du mois", pforten: par("beidseitig abgelehnt") },
  };
  out.summe = Object.fromEntries(Object.entries(out.klassen).map(([k, v]) => [k, v.pforten.length]));
  return out;
}

/** 12.10.2026 · LAUF 4 — LE VERROU DU MOIS, JOUÉ COMME LE DREHBUCH LE JOUE (16.12).
 *  Les six gestes sont ceux de `drehbuch/2026-12-16.woche3.json`, dans son ordre, et chacun passe
 *  par la porte que son geste nomme. Le septième est le témoin contraire : la MÊME porte que le
 *  geste 3, avec un DÉBUT dans le mois clos. Ce monde ÉCRIT (il rouvre, rattache, retire, reclôt) :
 *  l'appelant lui donne un monde jetable et le rebâtit après. */
export async function verriegelungMessen() {
  const v = DATENSATZ.woche3.monatsverriegelung;
  const [g1, g2, g3, g4, g5, g6] = v.schritte;
  const essai = async (fn) => { try { await fn(); return { ergebnis: "accepté", motif: null }; }
    catch (e) { return { ergebnis: "refusé", motif: String((e && e.message) || e) }; } };
  const out = { _: "Ce que l'app FAIT aujourd'hui du verrou du mois (BEFUNDE du 12.10, classes A et C ; décision de Wilfrid : rien n'est resserré avant le test). Les six gestes du Drehbuch du 16.12, par leurs portes, sur un monde jetable, plus le témoin contraire.", datum: v.datum, quelle: v.quelle };

  // L'état des verrous AVANT : lu, jamais supposé. Novembre est clos depuis le 03.12.
  out.vorher = {};
  for (const m of ["2026-10", ...MONATE]) out.vorher[m] = await abschlussRepository.istGeschlossen(m);

  // ① Le Bürotag rattrapé au 30.11, dans novembre clos : le verrou du Büro refuse, et dit son mois.
  out.bueroImGeschlossenenMonat = { maId: g1.maId, datum: g1.datum,
    ...(await essai(() => alsAkteur(AKTEURE.lohn, () => bueroRepository.eintragen({
      maId: g1.maId, datum: g1.datum, von: g1.von, bis: g1.bis,
      notiz: "Bürotag nachgetragen", akteur: AKTEURE.lohn.name })))) };

  // ② Le master rouvre octobre, motif écrit. MESURÉ D'ABORD TEL QUE LE DREHBUCH L'ÉCRIT : il
  //   attend « ok », et l'app REFUSE, parce que rien dans la semaine ne clôt octobre et qu'on ne
  //   rouvre pas un mois qui n'est pas clos (repository.js:307). C'est un manque du Drehbuch, pas
  //   un défaut de l'app : l'oracle le dit, et dit le geste qui manque.
  const oeffnen = () => alsAkteur(AKTEURE.master, () => abschlussRepository.oeffnen({
    monat: g2.monat, grund: "Korrektur einer Rechnung aus dem Oktober, von der Buchhaltung angefordert",
    akteur: AKTEURE.master.name, rolle: "master" }));
  out.oktoberOeffnenWieImDrehbuch = { monat: g2.monat, drehbuchErwartet: g2.erwartet, ...(await essai(oeffnen)) };
  out.fehlenderSchritt = { porte: "abschlussRepository.schliessen", monat: g2.monat,
    regel: "à ajouter AVANT le geste 2 du 16.12 : on ne rouvre pas un mois qui n'est pas clos (src/modules/abschluss/repository.js:307). Octobre n'est clos par aucun geste du Drehbuch ni par le monde de l'oracle.",
    ...(await essai(() => alsAkteur(AKTEURE.master, () => abschlussRepository.schliessen({
      monat: g2.monat, notiz: "Oktober geschlossen (geste manquant du Drehbuch)",
      akteur: AKTEURE.master.name, rolle: "master" })))) };
  // Le geste 2 rejoué sur l'état qu'il présuppose : là, il passe.
  out.oktoberOeffnen = { monat: g2.monat, ...(await essai(oeffnen)) };

  // ③ LE CONSTAT A : la facture de B05 dont le Leistungszeitraum COMMENCE dans octobre rouvert et
  //   FINIT dans novembre CLOS. `bestaetigen` ne donne que zrVon au verrou : la période passe.
  const kasten = await kastenSchluessel(g3);
  out.endetImGeschlossenenMonat = { kasten, zrVon: g3.zrVon, zrBis: g3.zrBis,
    ...(await essai(() => alsAkteur(AKTEURE.lnb, () => rechnungRepository.bestaetigen({
      key: kasten, nr: g3.nr, betrag: g3.betrag, akteur: AKTEURE.lnb.name, manuell: true,
      baustelle: baustelleName(g3.baustelle), zrVon: g3.zrVon, zrBis: g3.zrBis })))) };
  out.zeitraumImDepot = await zeitraumGelesen(kasten);

  // ④ Le constat pris, le rattachement est retiré par son Rückweg.
  out.zuordnungAufheben = { ...(await essai(() => alsAkteur(AKTEURE.lnb, () => rechnungRepository.aufheben({
    key: kasten, akteur: AKTEURE.lnb.name, baustelle: baustelleName(g4.baustelle),
    grund: "Befund A aufgenommen, Zuordnung zurueckgenommen : der Leistungszeitraum endete im geschlossenen November" })))) };

  // ⑤ Octobre est reclos.
  out.oktoberSchliessen = { monat: g5.monat,
    ...(await essai(() => alsAkteur(AKTEURE.master, () => abschlussRepository.schliessen({
      monat: g5.monat, notiz: "Korrektur erledigt, Oktober wieder geschlossen",
      akteur: AKTEURE.master.name, rolle: "master" })))) };
  out.nachher = {};
  for (const m of ["2026-10", ...MONATE]) out.nachher[m] = await abschlussRepository.istGeschlossen(m);

  // ⑥ LE CONSTAT C : la même période, par le chemin des TABLES. La fonction serveur se LIT dans le
  //   fichier de la migration — le mot « monat » n'y paraît pas, donc elle n'a aucun verrou de mois.
  const sql = readFileSync(new URL(`../../../../${v.klasseC.datei}`, import.meta.url), "utf8");
  out.serverFunktion = { datei: v.klasseC.datei, zeile: v.klasseC.zeile, von: g6.von, bis: g6.bis,
    monatImText: (sql.match(/monat/gi) || []).length, zeilen: sql.split("\n").length };

  // ⑦ LE TÉMOIN CONTRAIRE (le mien, pas un geste du Drehbuch) : la même porte, un DÉBUT dans le
  //   mois clos. Elle refuse et dit son motif : la règle est bien lue sur zrVon seul.
  out.beginntImGeschlossenenMonat = { zrVon: v.temoin.zrVon, zrBis: v.temoin.zrBis,
    ...(await essai(() => alsAkteur(AKTEURE.lnb, () => rechnungRepository.bestaetigen({
      key: `${kasten}|probe`, nr: g3.nr, betrag: g3.betrag, akteur: AKTEURE.lnb.name, manuell: true,
      baustelle: baustelleName(g3.baustelle), zrVon: v.temoin.zrVon, zrBis: v.temoin.zrBis })))) };
  return out;
}

/** Le Kasten de la Baustelle nommée, dans la semaine nommée : lu dans la planification par la
 *  fonction de l'écran (`kaestenDerWoche`), jamais fabriqué à la main. Sa clé est celle que le
 *  contrôle unique de la facture pose (`${week.tag}|${bi}`). */
async function kastenSchluessel(g) {
  const [a, m, j] = g.woche.split("-").map(Number);
  const w = await planungRepository.readWeek(weekTagFor(new Date(a, m - 1, j)));
  const name = baustelleName(g.baustelle);
  const k = kaestenDerWoche(w || {}).find((x) => String(x.title || "").includes(name));
  if (!k) throw new Error(`verriegelung: aucun Kasten de ${name} dans la semaine ${g.woche}`);
  return k.key;
}

/** Ce que le dépôt GARDE du Leistungszeitraum : la preuve que le geste 3 a bien écrit. */
async function zeitraumGelesen(key) {
  const z = (await rechnungRepository.list()) || {};
  const r = z[key] || null;
  return r ? { bestaetigt: !!r.bestaetigt, nr: r.nr, betrag: r.betrag, von: r.zr_von || null, bis: r.zr_bis || null }
    : { bestaetigt: false, nr: null, betrag: null, von: null, bis: null };
}

/** 12.10.2026 · LAUF 4 — LES AVIS « dokument_ablauf » DE LA FENÊTRE, MESURÉS PAR LA PORTE.
 *  `verwaltungRepository.dokumentAblaufMelden` est ce que l'écran appelle ; on le joue au jour dit
 *  et on relit la cloche de la Verwaltung. Les sept échéances des fiches étrangères (sol :
 *  stagingPersonen.dokumentEcheancen, mesurées au staging) doivent y paraître : sans elles, la
 *  phase F lirait sept avis comme autant de défauts. Ce lecteur ÉCRIT dans MEM (il envoie les avis)
 *  et se joue donc sur un monde jetable. */
export async function dokumentAblaufMessen(W, now) {
  const { notificationsRepository } = await import("../../../modules/notifications/repository.js");
  await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.dokumentAblaufMelden({
    mitarbeiter: W.sd.mitarbeiter, now: new Date(`${now}T08:00:00`) }));
  const u = await verwaltungRepository.uebersicht();
  // Un avis porte l'identifiant du DOCUMENT, jamais celui de la personne : « dok-ablauf:<id>:<date>:<palier> ».
  // On rattache donc par le document, et non par un nom — les fiches étrangères sont anonymes.
  const maVonDok = new Map((u.maDokumente || []).map((d) => [d.id, d.mitarbeiterId]));
  const typVonDok = new Map((u.maDokumente || []).map((d) => [d.id, ((u.dokumentTypen || []).find((t) => t.id === d.typId) || {}).name || null]));
  // 12.10.2026 au soir — L'ATTENDU SE CALCULE PAR LA RÈGLE DE L'APP, il ne se suppose pas. La porte
  // n'émet qu'UN avis par appel et par document, celui du palier courant (`warnStufe`, paliers par
  // défaut [30, 7] jours, redéfinissables par type). La première dérivation attendait « un avis par
  // échéance » en dur : c'était juste pour les sept échéances du 29.11 au 12.12, et faux dès que le
  // relevé du J0 (porte 5 §5, option 3) apportera une échéance trop loin pour tout palier, ou un
  // type dont les paliers ne portent pas 30. On lit donc les paliers du type et on demande à la
  // fonction de l'app ce qu'elle dit, échéance par échéance.
  const stufenVonTyp = new Map((u.dokumentTypen || []).map((t) =>
    [t.name, (t.warnungTage && t.warnungTage.length ? t.warnungTage : WARNUNG_STANDARD).map(Number)]));
  const jetzt = new Date(`${now}T08:00:00`);
  const regelSagt = (e) => {
    const st = stufenVonTyp.get(e.type_piece) || [...WARNUNG_STANDARD];
    const s = warnStufe(e.echeance, st, jetzt);
    return { paliere: st, stufe: s === null ? null : String(s), avis: s === null ? 0 : 1 };
  };
  const alle = (await notificationsRepository.list({ art: "dispo", drole: "verwaltung" })) || [];
  const ab = alle.filter((m) => m.typ === "dokument_ablauf");
  const fremd = new Map(((DATENSATZ.stagingPersonen || {}).dokumentEcheancen || []).map((e) => [e.maId, e]));
  const quinze = new Set(DATENSATZ.mitarbeiter.map((m) => m.id));
  const nach = { fremd: [], welt: [], sonstige: [] };
  for (const m of ab) {
    const t = String(m.id || "").match(/^dok-ablauf:([^:]+):([^:]+):(.+)$/);
    if (!t) { nach.sonstige.push({ id: m.id, titel: m.titel || null }); continue; }
    const [, dokId, datum, stufe] = t;
    const maId = maVonDok.get(dokId) || null;
    const e = { maId, datum, stufe, typ: typVonDok.get(dokId) || null };
    if (fremd.has(maId)) nach.fremd.push(e);
    else if (quinze.has(maId)) nach.welt.push(e);
    else nach.sonstige.push({ id: m.id, titel: m.titel || null });
  }
  return { am: now, avisGesamt: ab.length,
    fremdeFichen: { anzahl: nach.fremd.length, erwartet: fremd.size,
      je: [...fremd.values()].map((e) => {
        const a = nach.fremd.filter((x) => x.maId === e.maId);
        const r = regelSagt(e);
        return { maId: e.maId, fiche: e.fiche, echeance: e.echeance, type: e.type_piece,
          avis: a.length, stufen: a.map((x) => x.stufe).sort(), datum: [...new Set(a.map((x) => x.datum))],
          regel: r };
      }) },
    welt: { anzahl: nach.welt.length, je: nach.welt.map((x) => ({ maId: x.maId, datum: x.datum, stufe: x.stufe, typ: x.typ })).sort((a, b) => a.maId.localeCompare(b.maId)) },
    sonstige: { anzahl: nach.sonstige.length, woher: nach.sonstige.map((x) => x.id) },
    _: "Les avis « dokument_ablauf » que la porte envoie à la Verwaltung au jour `am`, rattachés par l'identifiant du DOCUMENT. `fremdeFichen` : les échéances relevées au staging (anonymes, sol : stagingPersonen.dokumentEcheancen), chacune avec `regel`, ce que la fonction de l'app (`warnStufe`) dit du palier courant au jour `am` ; `welt` : les pièces des quinze ; `sonstige` : ce qui ne vient pas d'un document du monde (le monde de démonstration en pose un).",
  };
}

/** 12.10.2026 · LAUF 4 — LA SEMAINE 3 DE K7, MESURÉE. Le même monde, avec les objets relevés dans
 *  ses fichiers (sol : woche3.k7) joués par les portes : ce que l'argent de 2026 devient, et ce que
 *  la paie dit du seizième homme sans taux. À lire à la place du premier niveau SI la coordination
 *  tranche pour ses gestes. */
export async function varianteK7Messen(o) {
  const { varianteK7Spielen } = await import("./kalender.js");
  let gespielt = null;
  const W = await mondeMitLohn(DATENSATZ.periode.bis, { nachKalender: async () => { gespielt = await varianteK7Spielen(); } });
  const bs = basis(W);
  const v = { _: "Variante : la troisième semaine telle que K7 la joue (sol : woche3.k7), mesurée par les moteurs. `delta` compare au premier niveau de cet oracle.", gespielt };
  v.lohnBaustelle = {}; let lohn = 0;
  for (const [nom, r] of bs) { const b = DATENSATZ.baustellen.find((x) => x.name === nom); v.lohnBaustelle[b ? b.key : nom] = E2(r.lohnCt / 100); lohn = E2(lohn + r.lohnCt / 100); }
  v.lohnTotal = lohn;
  v.lohnJeMonat = Object.fromEntries(MONATE.map((m) => [m, E2(W.monat[m].rows.reduce((s, A) => s + A.grund + A.zuschlagSum, 0))]));
  v.ohneSatz = Object.fromEntries(MONATE.map((m) => [m, W.monat[m].rows.filter((A) => A.ohneSatz > 0).map((A) => ({ maId: A.maId, name: A.name, ohneSatz: A.ohneSatz, brutto: E2(A.brutto) }))]));
  v.zeilen = W.rent.zeilen.map((z) => { const b = DATENSATZ.baustellen.find((x) => x.name === z.baustelle);
    return { key: b ? b.key : z.baustelle, erloes: E2(z.erloes), kosten: E2(z.kosten), lohn: E2(z.lohn), gewinn: E2(z.gewinn), marge: z.marge, defizit: !!z.defizit, erloesFehlt: !!z.erloesFehlt }; })
    .sort((a, b2) => a.key.localeCompare(b2.key));
  const S = W.rent.summe;
  v.summe = { lohn: E2(S.lohn), kosten: E2(S.kosten), erloes: E2(S.erloes), gewinn: E2(S.gewinn),
    margeGenau: S.erloes ? E2((S.gewinn / S.erloes) * 100) : null, defizitaer: S.defizitaer };
  v.delta = { lohn: E2(v.summe.lohn - o.statistik.summe.lohn), kosten: E2(v.summe.kosten - o.kosten.summe),
    erloes: E2(v.summe.erloes - o.statistik.summe.erloes), gewinn: E2(v.summe.gewinn - o.statistik.summe.gewinn),
    zeilen: v.zeilen.length - KEYS.length };
  v.neueZeile = v.zeilen.find((z) => !KEYS.includes(z.key)) || null;
  v.rechnungen = (W.fin.rechnungen || []).length;
  return v;
}

/** 12.10.2026 · LAUF 4 — CE QUE CHAQUE GESTE DES SEPT JOURS D'HIVER ATTEND.
 *  Les neuf gestes de régression des 24, 25, 26, 31.12 et des 04, 06, 07.01 (K8,
 *  `drehbuch/<jour>.regression.json`) lisent des fenêtres, des verrous et des échéances. Ce lecteur
 *  joue leurs portes dans l'ordre des jours et relit ce que les moteurs répondent : l'oracle dit
 *  donc ce que le banc attend AU PASSAGE, non ce que la prose espère. Il ÉCRIT (Urlaub repris, Lohn
 *  freigegeben, décembre clos) : monde jetable. */
export async function winterGesteMessen(W) {
  const { isoWeek } = await import("../../../lib/dates.js");
  const { nachweisReihe, kategorienAusDaten } = await import("../../../modules/lohn/nachweis.js");
  const { abschlussRepository } = await import("../../../modules/abschluss/repository.js");
  const { lohnRepository } = await import("../../../modules/lohn/repository.js");
  const dez = MONATE[MONATE.length - 1];
  const essai = async (fn) => { try { const r = await fn(); return { ergebnis: "accepté", motif: null, wert: r && r.id ? r.id : null }; }
    catch (e) { return { ergebnis: "refusé", motif: String((e && e.message) || e) }; } };
  const m01 = DATENSATZ.mitarbeiter[0];
  const ma01 = W.sd.mitarbeiter.find((x) => x.id === m01.id);
  const kats = (monat) => kategorienAusDaten({ monat, ma: ma01, antraege: W.antraege,
    schulungen: W.schulungen, einsaetze: W.einsaetze, feiertage: W.sd.zuschlaege.feiertage });

  const o = { _: "Ce que les moteurs répondent aux neuf gestes des sept jours d'hiver (K8). Le monde ne porte AUCUN Feiertag : la règle FZ reste active à 125 % et ne mord sur rien, ce qui est le fait du calendrier. Les jours des gestes sont hors fenêtre : aucun euro de chantier n'y entre." };

  // 24.12 · Einsatzleitung lit les Feiertage de la semaine 52.
  o["2026-12-24"] = { geste: "lecture des Feiertage de la semaine", isoWoche: isoWeek(new Date(2026, 11, 24)),
    feiertageImSol: [...(DATENSATZ.zuschlaege.feiertage || [])],
    erwartet: "aucun Feiertag : la liste du monde est vide. Un geste qui attend le 25 et le 26.12 fériés attend un SEMIS, pas un comportement de l'app : le catalogue des Feiertage vit aux Stammdaten (`state:lohnsaetze#zuschlaege.feiertage`), et le LAUF 3 l'a laissé vide exprès (aucun férié dans sa fenêtre)." };

  // 25.12 · le Mitarbeiter lit son jour ; 26.12 · le Lohn lit les Feiertage payés du mois.
  const k = kats(dez);
  const katNamen = [...new Set((k.tage || []).map((t) => t.art || t.kategorie || t.typ).filter(Boolean))];
  const feiertagTage = (k.tage || []).filter((t) => /feiertag/i.test(JSON.stringify(t)));
  o["2026-12-25"] = { geste: "le jour du 25.12 de M01", kategorienDesMonats: katNamen,
    feiertagTage: feiertagTage.length, erwartet: "aucune catégorie Feiertag : le 25.12 n'est ni une Schicht ni une absence du monde, et la liste des Feiertage est vide." };
  o["2026-12-26"] = { geste: "les Feiertage payés de décembre, par Mitarbeiter",
    feiertagBetrag: E2((Object.entries(k.je || {}).filter(([n]) => /feiertag/i.test(n)).reduce((s, [, v]) => s + (+((v && v.betrag) || v) || 0), 0))),
    erwartet: "0,00 € : personne n'a de jour férié payé en décembre dans ce monde." };

  // 31.12 · Einsatzleitung lit le numéro de semaine du 28.12.2026.
  o["2026-12-31"] = { geste: "numéro de la semaine du 28.12.2026", isoWoche: isoWeek(new Date(2026, 11, 28)),
    isoWoche31: isoWeek(new Date(2026, 11, 31)), erwartet: "la semaine du 28.12.2026 est la 53 : 2026 a cinquante-trois semaines ISO, et la 53 court jusqu'au 03.01.2027." };

  // 04.01 · la Verwaltung reprend l'Urlaub de l'année ; le Lohn lit l'AZK du Vormonat.
  // 13.10.2026 · UNE VALEUR DE MON ORACLE DÉPENDAIT DU FUSEAU DU COUREUR, et le banc l'a attrapée.
  // `zugeordnetAm` est écrit par l'app en `new Date().toISOString()` sous l'horloge pilotée : le
  // même instant rend « 2026-12-15T23:00:00.000Z » sous CET et « 2026-12-16T00:00:00.000Z » sous
  // UTC, et l'oracle portait le premier. Ce n'était pas une faute de l'app : c'était une faute de
  // MON relevé, qui figeait un instant UTC là où le fait qui compte est le JOUR de l'attribution.
  // Re-dériver aurait réécrit la valeur du jour et laissé le piège en place pour le prochain
  // fuseau. On NORMALISE donc, avec le `isoLokal` de ce fichier, et le jour reste vérifiable.
  const urlaubOhneInstant = (rec) => (rec && typeof rec === "object"
    ? { ...rec, zugeordnetAm: rec.zugeordnetAm ? isoLokal(new Date(rec.zugeordnetAm)) : rec.zugeordnetAm }
    : rec);
  const vorher = urlaubOhneInstant(((await verwaltungRepository.uebersicht()).urlaubKonto || {})[m01.id] || null);
  const ueb = await alsAkteur(AKTEURE.verwaltung, () => verwaltungRepository.urlaubJahrUebernehmen(m01.id, 2027, AKTEURE.verwaltung.name));
  const nachher = urlaubOhneInstant(((await verwaltungRepository.uebersicht()).urlaubKonto || {})[m01.id] || null);
  const reihe = nachweisReihe({ name: ma01.name, sd: W.sd, einsaetze: W.einsaetze, maId: m01.id, monate: MONATE,
    ist: W.ist, merk: W.merk, kategorienVon: (monat) => kats(monat) });
  const azkDez = (reihe.find((x) => x.bereich === "baustelle" && x.kopf && x.kopf.monat === dez) || {}).azk || null;
  o["2027-01-04"] = { geste: "Urlaub 2027 repris, et l'AZK du Vormonat de janvier",
    urlaub: { vorher, uebernommen: ueb && ueb.uebernommen, nachher },
    azkDezember: azkDez ? { soll: azkDez.soll, ist: azkDez.ist, vormonat: azkDez.vormonat, neu: azkDez.neu } : null,
    erwartet: "le compte d'Urlaub de 2027 porte le report de 2026 (`jahresUebergang`) ; l'AZK Vormonat de janvier 2027 doit égaler le NEU de décembre 2026, mesuré ici. Janvier n'a pas de Lohn-Monat dans ce monde : les deux mois du lauf sont novembre et décembre." };

  // 06.01 · le Lohn libère décembre puis le clôt. 07.01 · il essaie de reprendre la Freigabe.
  const frei = await essai(() => alsAkteur(AKTEURE.lohn, () => lohnRepository.freigeben({
    monat: dez, mitarbeiterId: m01.id, name: ma01.name, akteur: AKTEURE.lohn.name, drole: "lohn",
    stammdaten: W.sd, lohnRes: W.monat[dez] })));
  const zu = await essai(() => alsAkteur(AKTEURE.lohn, () => abschlussRepository.schliessen({
    monat: dez, akteur: AKTEURE.lohn.name, rolle: "lohn" })));
  o["2027-01-06"] = { geste: "Lohn de décembre freigegeben, puis décembre clos", freigabe: frei, abschluss: zu,
    monate: { [MONATE[0]]: await abschlussRepository.istGeschlossen(MONATE[0]), [dez]: await abschlussRepository.istGeschlossen(dez) },
    erwartet: "les deux acceptés : au 06.01.2027 décembre est un mois PASSÉ, et la clôture ne refuse que l'avenir (`zukunftFehler`)." };
  const zurueck = await essai(() => alsAkteur(AKTEURE.lohn, () => lohnRepository.freigabeZuruecknehmen({
    monat: dez, mitarbeiterId: m01.id, grund: "Korrektur nach dem Abschluss", akteur: AKTEURE.lohn.name, drole: "lohn" })));
  o["2027-01-07"] = { geste: "reprendre la Freigabe de décembre, mois clos", ...zurueck,
    kontrolle: "CLOSED MONTH", erwartet: "refusé, et le motif nomme le mois : c'est le verrou du mois sur la Freigabe (`lohn/repository.js` monatZu)." };
  return o;
}
