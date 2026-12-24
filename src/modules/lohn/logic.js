// ============================================================
//  Logic Lohn — fonctions PURES (testées) du profil P7 « Lohn »
//  (PLAN-V2 §7-P7, docs/ANFORDERUNGEN-WORTLAUT.md §24/§11).
//
//  Wortlaut (§24) :
//   « le profil du lohn doit etre optimiser … le but c est qu il est
//     toutes les bases neccessaires que le calcul des lohn se fait
//     automatiquement … il doit pouvoir bien einstellen les conditions
//     et il doit Exporter le verlauf du mitarbeiter pour le mois, le
//     jour, ou la semaine … aux norme pour le steueur berater … il doit
//     pouvoir bien parametrer tout. »
//
//  Principe (app = source unique) : le calcul RÉUTILISE lib/lohn.js
//  (lohnVoll, zuschlaegeFuer, netMinutes, Pausenregel) et lib/woche.js
//  (allEinsaetze) — EXACTEMENT le même pipeline que le Lohn-Monat v1 et
//  que buildGeld (Statistiker). Les CONDITIONS (Stundensätze, Zuschläge,
//  Pausenregeln) vivent dans stammdaten ; ce module y ajoute seulement
//  des réglages v2 (state:lohnkonfig) : Ausfall bezahlt mit/ohne
//  Zuschläge, calcul sur heures bestätigt (Bestätigung verte), Ziel h.
//
//  Aucune I/O ici — repository (kv/tables) et composant branchent ces
//  fonctions. Miroir des règles serveur (lohn_saetze / arbeitszeiten /
//  lohn_abrechnungen, PLAN-V2 §2.7).
// ============================================================
// 05.09.2026, confirmation KONF2 de S15 : `maByName` A QUITTÉ CE FICHIER.
// Les trois dernières portes qui l'appelaient (la ligne du mois, les
// catégories payées du mois, celles du Verlauf) passent par `lohnStamm` —
// la porte unique de la paie, qui connaît aussi celui qui vient de partir.
import { lohnEinstellungWert } from "../../lib/lohnEinstellungenWirkung.js"; /* P1 P49 (lohn:einstellungen, AUS = les constantes) */ import { lohnVoll, zuschlaegeFuer, statusWirkung, lohnStamm, kategorienLohn, geldLinie, istEinsatz, ZUSCHLAG_DEF, lohnartFuerZuschlagName, ZUSCHLAG_LOHNART_BASIS, regelGiltAm, vmaRegelAm, vmaTagesSatz, mindestAufstockung, MINDEST_TAG_MINUTEN, MINDEST_PFLICHT_AB, ausfallZuschlagAltRecht, konstatOffen, mitUezTagesVorlauf } from "../../lib/lohn.js"; import { lohnMineurAn, LOHN_MINEURS } from "../../lib/lohnMineurs.js";
import { schalterAn } from "../../lib/schalterKarte.js"; import { gleicherName, namensSchluessel } from "../../lib/format.js"; import { lohnGruppeResolver, lohnStammZeile, lohnSonderfallName } from "./lohnGruppeMaId.js"; import { abzuegeJeFiche } from "./lohnGruppeAbzuege.js";   /* lohn:gruppe_maid_1122 (AUS = null : le regroupement par nom d'aujourd'hui) */ import { doppelzeilenVon } from "./doppelzeile.js"; import { refusSignalAn } from "./istGilt.js"; import { tagImEndeFenster } from "./nachtGestern.js";
import { zuschlaegeErlaubt, vmaVertragErlaubt } from "../../lib/vertrag.js"; import { lnAbgleichGilt } from "../../lib/lnAbgleich.js"; import { vmaAussendienstSatz } from "../../lib/lnOptimierung.js"; import { vmaMinVon } from "../../lib/ausfallVorOrt1224.js"; import { motiveIn, motivStunden, motivSumme, MOTIV_LOHNART } from "./ausfallMotiv1224.js"; import { pfaendungAbzug, PFAENDUNG_WORT, WEITERER_ABZUG } from "./pfaendungRegel.js";   // 09.11.2026 · LN-OPTIMIERUNG ⑦
import { isoDay, dateLabel, monthKey, monthLabel, isoWeek } from "../../lib/dates.js"; import { a22LesenAn } from "../../lib/wochenEintrag.js";   // HF 19.11 (homonym-lesen) : clé A22, lue sans backendFlag
import { wochenStatus, schichtEnde } from "../bestaetigung/logic.js"; import { confKartenDerPaie, zweiRichterAbweichung } from "./bestaetigtRichter.js";   // DÉFAUT 1 (12.11) : deux juges de « bestätigt », lohn:bestaetigt_ein_richter
// n°231 : les portes d'export ne recalculent pas la clôture, elles la LISENT
// là où l'écran la lit. Une seule autorité pour un fait critique.
import { abschlussVermerk, VERMERK_SPALTEN, vermerkFelder } from "../abschluss/logic.js";
import { ABZUG_LOHNARTEN, VMA_LOHNART, VMA_BEZEICHNUNG, MINDEST_LOHNART, MINDEST_BEZEICHNUNG, AZK_ABBAU_LOHNART, AZK_ABBAU_BEZEICHNUNG, AZK_AUFBAU_VORMONAT_LOHNART, AZK_AUFBAU_VORMONAT_BEZEICHNUNG, AZK_AUFBAU_EINBEHALT_LOHNART, AZK_AUFBAU_EINBEHALT_BEZEICHNUNG, AUSGLEICH_AZK_LOHNART, AUSGLEICH_AZK_BEZEICHNUNG, AUSGLEICH_VORMONAT_LOHNART, AUSGLEICH_VORMONAT_BEZEICHNUNG } from "../../lib/lohnarten.js";
// 29.09.2026 · Z3, clause 226 — LA PAIE NE LIT PLUS `state:ist` À LA MAIN.
// `ist[e.id]` apparaissait trois fois dans ce fichier, chaque fois écrit
// autrement. Les trois posent maintenant la même question à la même carte, et
// c'est l'adaptateur du Zeitbefund qui sait où la réponse est rangée.
// `leser.js` est PUR : il n'ouvre ni magasin, ni réseau, ni React — ce fichier
// reste exactement aussi calculable qu'avant.
import { karteOder } from "../zeitbefund/leser.js";
import { gegenbuchung } from "./verlaufNachtrag1224.js"; import { minijobBaustelleMindest } from "./minijobMindest.js";   // T47 d)

// ---------- Arrondi ----------
// n°482 : une seule écriture de l'arrondi dans la maison (`lib/format.js`).
// Pour un euro de LIGNE de paie, c'est `geldLinie` (lib/lohn.js) qui porte le
// sens métier — elle délègue au même calcul.
import { rund2 } from "../../lib/format.js"; import { erstattungenIm } from "../kraftstoff/erstattung1224.js"; import { verlaufJahrSummeAn, jahrGeldAusMonaten } from "./verlaufJahrSumme.js"; import { csvDeutsch } from "../../lib/export/brandText.js"; import { datevPnr } from "../../lib/datevPersonalnr.js";   // E06-4 (Inhaber 28.10) : Dezimalkomma + CRLF
export { rund2 };

// ============================================================
//  0) Konfiguration einstellbar (v2) — réglages qui ne sont PAS déjà
//     dans stammdaten. Les Stundensätze / Zuschläge / Pausenregeln
//     restent dans stammdaten (édités par l'écran Konditionen).
// ============================================================
export const LOHN_KONFIG_DEF = {
  ausfallBezahltZuschlaege: false, // Ausfall bezahlt : Grundlohn OHNE Zuschläge (règle §2.7) ; true = auch mit Zuschlägen
  // Wortlaut 18.07 : « s'il ne confirme pas, il reste au rouge et RIEN ne se calcule
  // à son nom ; tout devient vert que lorsqu'il confirme ». → DÉFAUT = true : seules
  // les heures bestätigt (Bestätigung verte, ou WhatsApp validée par l'Einsatzplaner)
  // comptent. Peut être désactivé dans les Konditionen (nurBestaetigt:false explicite).
  nurBestaetigt: true,
  rundung: "none",                 // 'none' | 'cent' | 'euro' — arrondi du Brutto par Mitarbeiter
  zielStundenWoche: 40,            // Ziel-Wochenstunden (repère Verlauf/Über-/Unterstunden)
};

export function normLohnKonfig(k) {
  const x = k || {};
  const rundung = ["none", "cent", "euro"].includes(x.rundung) ? x.rundung : "none";
  return {
    ausfallBezahltZuschlaege: !!x.ausfallBezahltZuschlaege,
    // défaut true (règle couleur) : seul un `false` EXPLICITE désactive le gating.
    nurBestaetigt: x.nurBestaetigt !== false,
    rundung,
    zielStundenWoche: Number.isFinite(+x.zielStundenWoche) && +x.zielStundenWoche > 0 ? +x.zielStundenWoche : 40,
    // 04.11.2026 · AUD-D16-G5-010 — `bisTag` (AAAA-MM-JJ, heure de Berlin) : le
    // dernier jour PAYABLE. Posé par les écrans (`heuteIso()`), jamais stocké :
    // une Schicht postérieure n'a pas eu lieu, elle n'a ni Durchführung ni Ist
    // (UEBERGABE §7 « une Schicht n'est payée que si Durchgeführt constaté ou
    // Ist freigegeben »). Absent = pas de borne (calculs purs, bancs, imports).
    ...(typeof x.bisTag === "string" && /^\d{4}-\d{2}-\d{2}$/.test(x.bisTag) ? { bisTag: x.bisTag, ...(Number.isFinite(x.bisJetzt) ? { bisJetzt: x.bisJetzt } : {}) } : {}),   // audit 10.11 Lohn m6 : `bisJetzt` (ms) — le jour `bisTag`, une Schicht pas encore finie ne compte pas
  };
}

const rundeBetrag = (eur, modus) => {
  // n°482 : septième copie, trouvée en rassemblant les autres. Le réglage de
  // la maison choisit le PALIER (centime, euro, aucun) ; le calcul du centime,
  // lui, est celui de la maison.
  if (modus === "cent") return rund2(eur);
  if (modus === "euro") return Math.round(+eur || 0);
  return +eur || 0;
};

// ============================================================
//  1) PeriodSwitch — Tag / Woche / Monat / Jahr (PLAN-V2 §1.6),
//     base de l'export Verlauf (Wortlaut §24 : Tag/Woche/Monat).
// ============================================================
export const PERIODEN = ["tag", "woche", "monat", "jahr"];
export function periodeLabel(p) {
  switch (p) {
    case "tag":   return "Tag";
    case "woche": return "Woche";
    case "monat": return "Monat";
    case "jahr":  return "Jahr";
    default:      return p || "—";
  }
}
const p2 = (x) => String(x).padStart(2, "0");

/** Clé de regroupement triable d'une date pour une période. */
export function periodenKey(date, periode) {
  const d = date instanceof Date ? date : new Date(date);
  if (date == null || isNaN(d)) return null;
  if (periode === "tag") return isoDay(d);
  if (periode === "woche") {
    const t = new Date(d); t.setHours(0, 0, 0, 0);
    t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7)); // jeudi ISO → année de la semaine
    return `${t.getFullYear()}-W${p2(isoWeek(d))}`;
  }
  if (periode === "monat") return monthKey(d);
  return String(d.getFullYear());
}

export function periodenTitel(key, periode) {
  if (!key) return "—";
  // BUGS-947 · S167-1 — `new Date("2026-03-01")` EST MINUIT UTC, pas minuit
  // ici. À l'ouest de Greenwich, `dateLabel` rendait donc la VEILLE :
  // « 28.02 » pour la période « 2026-03-01 », en tete d'un écran de paie et
  // dans le nom des fichiers qu'il exporte. Dans l'Europe/Berlin de
  // l'application le résultat était juste, et c'est pourquoi personne ne
  // l'avait vu. Le suffixe « T00:00:00 » fait lire la clé en heure LOCALE,
  // comme `tagStart` et `folgeMonat` le font déjà partout ailleurs.
  if (periode === "tag") return dateLabel(new Date(`${key}T00:00:00`));
  if (periode === "woche") { const [y, w] = String(key).split("-W"); return `KW ${w} · ${y}`; }
  if (periode === "monat") return monthLabel(key);
  return String(key);
}

/** Mois (YYYY-MM) présents dans les Einsätze zählenden — pour le sélecteur. */
// 03.09.2026 · R01/A12 — LA BARRE DES MOIS ET LE CALCUL NE POSAIENT PAS LA
// MEME QUESTION. `zaehltMit` (plus bas) demande `(e.wirk) || statusWirkung(
// e.status)` : le jugement PRE-CALCULE s'il existe, le statut sinon. Ici, le
// repli manquait — un Einsatz sans `wirk` disparaissait de la barre des mois
// pendant que le moteur, lui, le payait. Aucun producteur aujourd'hui
// (`lib/woche.js#weekEinsaetze` pose toujours `wirk`), donc rien ne change
// pour l'app : ce qui change, c'est qu'une SECONDE porte ne pourra plus vider
// la barre des mois en silence. Une seule question, une seule autorite.
// Preuve : agenten-axe-r01-a2-a11-a12-kette-des-euros.test.js ⑧.
export function monateVerfuegbar(einsaetze) {
  const s = new Set();
  for (const e of einsaetze || []) {
    if (!e || !e.date) continue;
    const w = e.wirk || statusWirkung(e.status);
    if (w && w.zaehlt) s.add(monthKey(e.date));
  }
  return [...s].sort();
}

// ============================================================
//  2) Statut de confirmation (règle verte) — pour le mode « nur
//     bestätigt ». Fusionne wochenStatus de TOUTES les semaines.
// ============================================================
export function statusMapAlle(data, conf, conf2) {
  const map = new Map(); [conf, conf2] = confKartenDerPaie(conf, conf2);   // DÉFAUT 1 · É4 : AN, les mêmes clés que la porte TOR
  for (const w of (data && data.weeks) || []) {
    const m = wochenStatus(w, conf, conf2);
    for (const [id, st] of m) map.set(id, st);
  }
  return map;
}

/** Un Einsatz est-il « Ausfall bezahlt » ? (heures payées, sans Zuschläge). */
export const istAusfallBezahlt = (e) => {
  const w = (e && e.wirk) || statusWirkung(e && e.status);
  return !!(w.lohn && !w.zuschl);
};

/** L'Einsatz compte-t-il dans le Lohn ? Applique la règle Ausfall bezahlt
 *  (compté) et l'option « nur bestätigt » (Bestätigung verte) — un Ausfall
 *  bezahlt reste compté même en mode bestätigt (Schicht storniert, plus
 *  confirmable ; ses heures viennent du moment vert du storno, §2.7). */
export function zaehltMit(e, konfig, statusMap) {
  const w = (e && e.wirk) || statusWirkung(e && e.status);
  if (!w.lohn || (e && e.lohnDoppelzeile)) return false;   // C2 (17.11) : die markierte Zweitzeile (lohnMonatQuelle.js#lohnZaehltMarkiert, nur unter lohn:doppelzeile_einmal_1117)
  const K = normLohnKonfig(konfig);
  // AUD-D16-G5-010 (04.11.2026) : mesuré au staging le 04.11, la Schicht du
  // 06.11 entrait au Brutto (348,00 € + 23,20 € d'Aufstockung) et à la
  // « voraussichtliche Auszahlung » — le Prüfassistent la dénonçait lui-même
  // (« Schicht nach heute schon gezählt », hoch). Après `bisTag`, rien ne compte.
  if (K.bisTag && e && e.date && (e.date instanceof Date ? isoDay(e.date) : String(e.date).slice(0, 10)) > K.bisTag) return false; if (K.bisTag && K.bisJetzt && e && e.monday && !istAusfallBezahlt(e) && tagImEndeFenster(e.date instanceof Date ? isoDay(e.date) : String(e.date || "").slice(0, 10), K.bisTag)) { const ende = schichtEnde(e, e.monday);   /* C5 (17.11) : unter lohn:nachtschicht_gestern_1117 auch der Vortag */ if (ende && ende.getTime() > K.bisJetzt) return false; }   // audit 10.11 Lohn m6 : même règle que la vue MA (« Gezählt wird erst, wenn die Schicht vorbei ist ») — trois totaux d'heures différents en cours de mois
  // `bestandGeschuetzt` : la Schicht est antérieure au Stichtag — la porte de
  // la source (woche.js) l'a déjà laissée passer, et re-juger ici retirait de
  // la paie des heures que le Stichtag protège. Mesuré en production le 09.08 :
  // 44:00 h à un écran, 29:00 h à l'autre, pour le même mois.
  if (K.nurBestaetigt && statusMap && !istAusfallBezahlt(e) && !e.bestandGeschuetzt) {
    const st = statusMap.get(e.id);
    if (!st || st.st !== "bestaetigt") return false;
  }
  return true;
}

// ============================================================
//  3) Calcul automatique par Einsatz — réutilise lohnVoll ; ajoute
//     l'option Zuschläge auch bei Ausfall bezahlt (einstellbar).
// ============================================================
export function lohnEinsatz(sd, konfig, e, istRec) {
  const K = normLohnKonfig(konfig);
  const base = lohnVoll(sd, e, e.date, istRec); // { rate, grund, zu:{list,sum}, total, wirk, net, ist }
  const ausfallBezahlt = istAusfallBezahlt(e);
  // Ausfall bezahlt : par défaut sans Zuschläge (§2.7) ; option pour les inclure.
  //
  // n°233 — `lohnVoll` applique désormais la MÊME règle par le drapeau de
  // module (`setAusfallBezahltZuschlaege`), pour tous les consommateurs qui
  // n'ont pas la Konfig en main : Nachweis, DATEV, bandeau du plan, Statistik.
  // Mais ICI on tient la Konfig RÉELLE, et elle reste SOUVERAINE dans les deux
  // sens — un appelant qui passe la décision en argument doit être obéi, même
  // si le drapeau du module n'a pas encore été écrit (hors app, banc, import).
  // Les deux chemins ne peuvent pas se cumuler : on ne recalcule que si le
  // moteur n'a rien rendu.
  let zuschlaege = base.zu;
  if (ausfallBezahlt) {
    if (!K.ausfallBezahltZuschlaege || !ausfallZuschlagAltRecht(e.date)) {   // D1 : à partir du 01.10.2026, jamais — la case ne parle plus que pour les mois payés
      zuschlaege = { list: [], sum: 0 };
    } else if (!zuschlaege.list.length && base.rate
      // Cahier §6 : un contrat « ohne Zuschläge » ne majore JAMAIS. L'ancien
      // recalcul l'oubliait — il passait par-dessus `lohnVoll`, donc par-dessus
      // la seule porte qui posait la question.
      // S15 : `lohnStamm` — la MÊME porte que `lohnVoll`. Avec `maByName`,
      // un contrat « ohne Zuschläge » se remettait à majorer le jour où la
      // fiche disparaissait (plus de fiche → plus de clause → `true`), et
      // le 2e tirage DATEV s'écartait du 1er sur un homme parti.
      && zuschlaegeErlaubt((lohnStamm(sd, e.name) || {}).ma, sd, e.date)) {   // LN-KONFORMITÄT : Geringfügig / Teilzeit ohne Zuschläge ab dem Stichtag
      // n°275 (balayage de famille) : ce recalcul reprenait `base.net` — les
      // minutes RÉELLES — mais `e.von`/`e.bis` — la plage du PLAN. Les fenêtres
      // de nuit / dimanche se comptaient donc sur des heures qui n'ont pas eu
      // lieu. La plage et la durée viennent désormais du MÊME endroit que la
      // paie et le Stundenzettel : `lib/lohn.js#istEinsatz`.
      zuschlaege = zuschlaegeFuer(sd, istEinsatz(e, istRec).e, e.date, base.zuBasis != null ? base.zuBasis : base.rate);   // LN-ABGLEICH 04.11.2026 : la même base que `lohnVoll` — le Grundlohn
    }
  }
  const brutto = base.grund + zuschlaege.sum;
  return {
    rate: base.rate,
    grund: base.grund,
    zuschlaege,           // { list:[{name,proz,h,eur}], sum }
    brutto,
    netMin: base.net,
    ausfallBezahlt,   // D2 : une Schicht qui attend son constat n'arrive pas ici — les portes la retiennent avant (`konstatOffen`)
    ist: base.ist, ...(istEinsatz(e, istRec).abrechnung ? { lmEntschieden: true } : {}),   // rmh0 L2 : le décompte du Lohn-Manager voyage avec la ligne        // true = heures IST (pointage) utilisées
    // n°275 (balayage de famille) : la PLAGE effectivement retenue voyage avec
    // le montant. Sans elle, les écrans reprenaient `e.uhrzeit` — le plan — à
    // côté d'un `netMin` réel : mesuré le 19.08, « 07:00-15:00 · 4:00 » sur la
    // MÊME ligne du Mitarbeiter-Verlauf. `lohnVoll` les rend déjà (n°195).
    von: base.von, bis: base.bis,
    // 01.10.2026 · DÉCISION 40 — LE NACHTRAG SE VOIT JUSQU'À L'EXPORT. Vrai
    // quand les minutes payées sont celles d'un décompte posé par la porte du
    // Nachtrag (après la clôture). La marque vient du Zeitbefund
    // (`abrechnung.nachtrag`) et ne compte que si ce décompte a bien commandé
    // la ligne (`istEinsatz(...).abrechnung`) : une Schicht qui ne paie pas
    // n'a rien rattrapé.
    nachtrag: !!(base.ist && istRec && istRec.abrechnung && istRec.abrechnung.nachtrag
      && istEinsatz(e, istRec).abrechnung),
  };
}

/** La plage horaire qui CORRESPOND à l'euro affiché : le réel constaté quand
 *  il a servi au calcul, le plan sinon. Une seule question, posée par tous les
 *  écrans qui peignent une heure à côté d'un montant (leçon n°195, défaut
 *  n°275). La condition est celle qu'appliquait déjà la fiche de paie legacy —
 *  `L.ist` d'abord : sans Ist-Zeit, l'affichage du plan reste MOT POUR MOT
 *  celui de la Schicht (`uhrzeit` peut porter une graphie d'import). */
export const lohnZeitraum = (e, L) =>
  (L && L.ist && L.von && L.bis) ? `${L.von}-${L.bis}` : ((e && e.uhrzeit) || "");

// ============================================================
//  4) Lohn-Monat automatique — agrégat par Mitarbeiter (Wortlaut §24).
//     einsaetze = allEinsaetze(data).map(e => ({...e, date})).
// ============================================================
/** n°224 — `kategorienJeMa` : Map nom → catégories du mois (sortie de
 *  `kategorienAusDaten`). Les heures PAYÉES (règles n°64/n°104, moteur unique
 *  `lib/lohn.js#kategorienLohn`) entrent dans le Brutto — au Grundlohn NU,
 *  jamais de Zuschlag. Un Mitarbeiter SANS Einsatz mais avec des catégories
 *  payées reçoit sa ligne : sinon il est payé par le Nachweis et invisible à
 *  la porte du Steuerberater (la leçon du n°143, encore). `grund` reste les
 *  seuls Einsätze — le DATEV sépare les Lohnarten, l'écran sépare les puces. */
/** lohn:uez_je_tag (paie m6) — ligne PAYÉE → sa copie portant les minutes déjà faites le même jour. Clé AUS : vide.
 *  23.12.2026 : une seule porte pour le Lohn-Monat, le Verlauf et le Monats-Detail (hier le Lohn-Monat seul la lisait :
 *  même homme, même mois, le Verlauf disait un Brutto sans l'ÜZ du second Einsatz du jour). */
function uezVorlaufKarte(einsaetze, gezahlt, karte) {
  if (!lohnMineurAn(LOHN_MINEURS.UEZ_JE_TAG)) return new Map();
  const liste = (einsaetze || []).filter(gezahlt);
  const mit = mitUezTagesVorlauf(liste, (x) => istEinsatz(x, karte.istFuer(x)).e.net);
  return new Map(liste.map((e, i) => [e, mit[i]]));
}
export function berechneLohnMonat({ einsaetze = [], sd, konfig, ist = {}, monat, statusMap = null, kategorienJeMa = null, befund = null, sonderfaelle = undefined, azkAuszahlungJeMa = null, ausgleichJeMa = null } = {}) {   /* LN-ABGLEICH : `ausgleichJeMa` — Map Schlüssel → Ausgleich des wieder geöffneten Vormonats (lohnAusgleich.js#lohnAusgleich().jeMa) */   // 31.10.2026 · B-13 (K1E-17) : `azkAuszahlungJeMa` — Map Schlüssel → AZK-Geld des Monats (azkAuszahlungMonat.js), vom Aufrufer geliefert wie `kategorienJeMa` ; ohne Karte : nichts, wie bisher
  const K = normLohnKonfig(konfig);
  // Z3 : `befund` est la carte des Zeitbefunde. Quand l'appelant n'en donne
  // pas (App.jsx, qui ne bouge qu'en Z4), on en fabrique une sur le seul
  // magasin qu'il a passé — et `karte.magazine` dit qu'elle n'en porte qu'un.
  const karte = karteOder(befund, { ist });
  const map = {}; const vmaJeTag = new Map();   // L-M4 : A → (jour civil → { minutes, régime du jour })
  // 03.09.2026, agents (banc « LOHNKERN · le nom qui porte l'argent ») —
  // LA LIGNE DE PAIE PORTAIT LA CLÉ, PAS L'HOMME. Le n°321 a fait passer la
  // CLÉ de cette carte par `namensSchluessel` aux DEUX portes ; mais la
  // seconde crée la ligne avec le nom qu'elle a REÇU — et ce que l'écran lui
  // donne EST déjà la clé (`LohnBereich.jsx:190` :
  // `map.set(namensSchluessel(ma.name), kats)`). Mesuré : un Mitarbeiter sans
  // Einsatz du mois mais avec des heures payées (le cas que le n°224 promet
  // de servir) recevait sa ligne — et sa ligne du CSV remis au Steuerberater —
  // sous « max mustermann ». La clé INDEXE, elle ne NOMME pas : dès que le
  // registre connaît l'homme, c'est le nom des Stammdaten qui est écrit, quelle
  // que soit la porte qui a ouvert la ligne. Un seul `maByName` pour les deux
  // champs qu'il alimente — ils ne peuvent plus désigner deux personnes.
  //
  // 05.09.2026, CONFIRMATION KONF2 DE S15 — `maByName` NE CONNAÎT QUE LES
  // VIVANTS, ET `maId` TOMBAIT DONC À `null` LE JOUR DU DÉPART. Mesuré sur la
  // troupe de S15 : après `mitarbeiterEntfernen`, la ligne du mois sortait
  // `{"maId":null,…}`. Deux conséquences, toutes deux dans le fichier remis au
  // Steuerberater : (a) `abzugFuer` (mitAbzuegen) ne peut plus rejoindre par
  // l'identifiant une coupe arrivée SANS nom (le repli du 03.09) — la retenue
  // rouvre alors la ligne fantôme « u-77 » à côté de l'homme, exactement le
  // n°137 refermé ce jour-là ; (b) l'écran ne retrouve plus sa Freigabe (voir
  // `lohnFreigabeId`). La porte de la paie est `lohnStamm` depuis le matin
  // (S15) : c'est la MÊME ici — fiche vivante d'abord, registre ensuite.
  const neuA = (name, sdX) => {   // lohn:gruppe_maid_1122 : `sdX` — la vue d'UNE fiche (AN, homonyme) ; AUS : absent, comme hier
    const ma = (lohnStamm(sdX || sd || {}, name) || {}).ma;
    return {
      name: (ma && ma.name) || name, maId: (ma && ma.id) || null,
      count: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0,
      ohneSatz: 0, ausfallMin: 0, istCount: 0, zuschlaege: {}, rows: [],
      katStunden: 0, katBetrag: 0, katJe: {}, katTage: [], einsatzStd: 0,
      // BEFUND LNS-005 : la ligne VMA du mois. Elle reste à ZÉRO tant que le
      // régime est « hinweis » — le défaut de la maison — et n'entre JAMAIS
      // dans `brutto` : le Verpflegungsmehraufwand est exonéré d'impôt et de
      // charges, il ne monte pas le brut, il s'ajoute à l'Auszahlung.
      vmaTage: 0, vmaExakt: 0, vma: 0, vmaLohnart: null,
      // Décision 40 : combien de journées de cette ligne sont payées par un
      // Nachtrag posé après la clôture. 0 = aucune — l'export n'ouvre alors
      // pas sa colonne (`NACHTRAG_SPALTE`).
      nachtraege: 0,
    };
  };
  const G = lohnGruppeResolver(sd), aSicht = new Map();   // lohn:gruppe_maid_1122 — AN : la ligne suit le maId de la fiche (lohnGruppeMaId.js) ; AUS : null
  const abgelehntIst = [], doppelGemerkt = [], doppel = doppelzeilenVon(einsaetze, (e) => !!(e.date && (!monat || monthKey(e.date) === monat) && zaehltMit(e, K, statusMap)), sd);   // M3.w12b · lohn:gruppe_maid_1122 : `sd` complet (AUS : ficheSchluessel → null, rien ne change) · C2 (17.11) : unter lohn:doppelzeile_einmal_1117 die Zweitzeilen derselben Person im selben Kasten ; AUS = leer
  const gezahlt = (e) => !!(e && e.date && (!monat || monthKey(e.date) === monat) && zaehltMit(e, K, statusMap) && !doppel.has(e.id) && !konstatOffen(e, karte.istFuer(e), e.date));
  const uezV = uezVorlaufKarte(einsaetze, gezahlt, karte); for (const roh of einsaetze || []) { const e = uezV.get(roh) || roh;   // 23.12 : la boucle voit TOUTES les lignes ; hier elle ne recevait que les payées, et le Prüfassistent ne pouvait plus dire ni la ligne double ni la Schicht refusée avec Istzeit
      // D1 (13.11) : sous lohn:uez_je_tag ; AUS = la boucle d'avant   // m6 (07.11) : l'ÜZ du JOUR — le Vorlauf ne compte que les Einsätze payés, au net payé
    if (!e || !e.date) continue;
    if (monat && monthKey(e.date) !== monat) continue; if (e.lohnDoppelzeile || doppel.has(e.id)) { doppelGemerkt.push(e); continue; }   // C2 : die Zweitzeile wird nicht bezahlt, aber gemeldet
    if (!zaehltMit(e, K, statusMap)) { const stand = statusMap ? (statusMap.get(e.id) || {}).st : null; if ((stand === "abgelehnt" || stand === "geaendert") && refusSignalAn() && istEinsatz(e, karte.istFuer(e)).ist) abgelehntIst.push({ ...e, lohnStand: stand }); continue; }   // 17.11 : abgelehnt / geändert bleibt, wird aber gemeldet
    if (konstatOffen(e, karte.istFuer(e), e.date)) continue; const g = G ? G.einsatz(e) : null; const L = lohnEinsatz(g ? g.sd : sd, K, g ? g.e : e, karte.istFuer(e));   // D2 · lohn:gruppe_maid_1122 : AN, la fiche du maId (son taux, son contrat)
    // n°321 — DEUX PORTES REMPLISSENT CETTE CARTE, ET ELLES NE POSAIENT PAS LA
    // MÊME CLÉ. Ici le nom de la CELLULE du plan (déjà `clean`é par
    // weekEinsaetze) ; vingt lignes plus bas, celui des STAMMDATEN, qui ne
    // l'est pas. Une espace finale, et le même homme obtenait DEUX lignes :
    // ses heures sur l'une, ses absences PAYÉES (Urlaub/Krank/UP/Feiertag)
    // sur l'autre — donc les puces `🤒`/`🏖` éteintes sur la ligne qu'on
    // regarde. La clé est un nom : elle passe par l'autorité unique.
    const k = g ? g.key : namensSchluessel(e.name);
    const A = map[k] || (map[k] = g ? neuA(g.e.name, g.sd) : neuA(e.name)); if (g && g.sd !== G.S) aSicht.set(A, g.sd);
    A.count += 1;
    A.netMin += L.netMin;
    // n°229 : les heures en DÉCIMAL, arrondies par ligne PUIS sommées —
    // exactement le chemin du Nachweis (z.std = H(net)), pour que les deux
    // « grundStunden » soient le même nombre.
    A.einsatzStd += rund2(L.netMin / 60);
    A.grund += L.grund;
    A.zuschlagSum += L.zuschlaege.sum;
    A.brutto += L.brutto;
    if (!L.rate) A.ohneSatz += 1;
    if (L.ausfallBezahlt) A.ausfallMin += L.netMin;
    if (L.ist) A.istCount += 1;
    if (L.nachtrag) A.nachtraege += 1;
    for (const z of L.zuschlaege.list || []) {
      // n°292 : le numéro de Lohnart voyage AVEC l'euro qu'il désigne — il est
      // écrit dans la règle, agrégé ici, et les portes d'export le LISENT.
      const zz = A.zuschlaege[z.name] || (A.zuschlaege[z.name] = { name: z.name, lohnart: z.lohnart, h: 0, eur: 0 });
      if (zz.lohnart == null && z.lohnart != null) zz.lohnart = z.lohnart;
      zz.h += z.h; zz.eur += z.eur;
    }
    // ============================================================
    //  05.09.2026 · BEFUND LNS-005 — LE VMA SORT ENFIN PAR UNE PORTE.
    //
    //  Le régime se demande À LA DATE DE LA SCHICHT, comme une règle de
    //  Zuschlag (décision 3) : une journée d'avant le « gültig ab » garde
    //  l'ancien régime, et un mois clos ne se met donc jamais à devoir
    //  14,00 € par jour parce qu'une case a été cochée le mois suivant.
    //  La condition du jour éligible est la MÊME fonction que celle du
    //  Stundenzettel (`lib/lohn.js#vmaTagesSatz`) — une arithmétique, pas
    //  deux : c'est précisément l'écart que LNS-005 nomme.
    //  Les euros s'accumulent EXACTS ; l'arrondi tombe une fois, plus bas,
    //  sur la ligne de Lohnart du mois (n°230).
    // ============================================================
    const vmaR = vmaRegelAm(sd, e.date);
    if (vmaR.modus === "auszahlung" && vmaVertragErlaubt((lohnStamm(g ? g.sd : sd, g ? g.e.name : e.name) || {}).ma, sd, e.date)) {   // LN-KONFORMITÄT : VMA nur Vollzeit / Werkstudent
      // 06.11.2026 · AUDIT L-M4 (C2) : le VMA est un forfait par JOUR CIVIL (§ 9 Abs. 4a EStG, « 8 € je
      // Baustellentag ≥ 8 h ») — les Einsätze du même jour s'ADDITIONNENT avant le seuil, et un jour ne
      // paie qu'UN VMA. Ici on cumule ; le jugement tombe une fois par jour, plus bas (`vmaJeTag`).
      const tk = e.date instanceof Date ? isoDay(e.date) : String(e.date || "").slice(0, 10);
      const jeTag = vmaJeTag.get(A) || new Map(); vmaJeTag.set(A, jeTag);
      const t = jeTag.get(tk) || { min: 0, regel: vmaR }; t.min += vmaMinVon(e, L.netMin); if (e.ausfallOrt) { t.ausfall = [...(t.ausfall || []), { ...e.ausfallOrt, baustelle: e.baustelle || "", weekTag: e.weekTag, block: e.block, d: e.tag }]; } t.bisher = (t.bisher || 0) + (+L.netMin || 0); jeTag.set(tk, t); const ad = e.ausfallOrt && e.ausfallOrt.st === "nein" ? 0 : vmaAussendienstSatz(sd, (lohnStamm(g ? g.sd : sd, g ? g.e.name : e.name) || {}).ma, e, tk); if (ad > (t.aussendienst || 0)) t.aussendienst = ad;   // LN-OPTIMIERUNG ⑦ : ein Außendienst-Tag (Code 999, markiert) zahlt seinen Satz statt der 8 €
    }
    A.rows.push({ ...e, L });
  } for (const e of doppelGemerkt) { const A = map[G ? G.einsatz(e).key : namensSchluessel(e.name)]; if (A) (A.doppelzeilen || (A.doppelzeilen = [])).push({ id: e.id, datum: isoDay(new Date(e.date)), funktion: e.funktion || "", baustelle: e.baustelle || "", weekTag: e.weekTag || null, block: e.block != null ? e.block : null, tag: e.tag != null ? e.tag : null }); }   // C2 : für den Prüfassistenten (« doppelte_stunden »)
  if (kategorienJeMa) {
    for (const [name, kats] of (kategorienJeMa instanceof Map ? kategorienJeMa : new Map())) {
      // 05.09.2026, CONFIRMATION KONF2 DE S15 — L'ARGENT DES ABSENCES PAYÉES
      // TOMBAIT À ZÉRO LE JOUR DU DÉPART. Le matin, S15 a fait passer les
      // EINSÄTZE par `lohnStamm` (`lohnVoll`) ; les CATÉGORIES payées, elles,
      // demandaient encore `maByName` — et `kategorienLohn` lit le taux par
      // `sd.loehne[ma.id]` et le contrat par `ma.vertrag`. Sans fiche : plus
      // d'id → satz 0 ; plus de contrat → `krankBezahlt` (n°64 : Krank payé
      // en Vollzeit SEULEMENT) répond NON à un Vollzeit. Mesuré sur la troupe
      // de S15 (8 h Krank + 16 h Urlaub à 12,50 €) : avant le départ
      // `katStunden 24 · katBetrag 300,00 € · Brutto 1 350,00 €`, après
      // `katStunden 16 · katBetrag 0,00 € · Brutto 1 050,00 €` — 300,00 €
      // d'écart entre deux tirages du MÊME mois, et le Krank d'un Vollzeit
      // requalifié en non payé. `st.sd` porte le taux que le registre a gardé
      // (`lohnStamm` le remet dans une copie qui ne sort pas de la porte) —
      // le barème reste la seule autorité, on ne lui rend que sa ligne.
      const gn = G ? G.name(name) : null; const st = lohnStamm(gn ? gn.sd : (sd || {}), (gn && gn.name) || name);   // lohn:gruppe_maid_1122 : AN, un nom partagé n'a pas de fiche (ligne à part)
      const ma = st && st.ma;
      const kl = kategorienLohn((st && st.sd) || sd, ma || { name }, kats || []);
      if (!kl.stunden && !Object.keys(kl.je).length && !(kats || []).some((x) => x && x.krankFrage)) continue; // rien à documenter
      // n°321 : la SECONDE porte de la même carte — même autorité sur la clé.
      const k = gn ? gn.key : namensSchluessel(name);
      const A = map[k] || (map[k] = neuA((gn && gn.name) || name, gn && gn.sd));
      A.katStunden = kl.stunden;             // heures PAYÉES (h)
      A.katBetrag = kl.betrag;               // € au Grundlohn nu
      A.katJe = kl.je;                       // détail par catégorie (aussi non payées)
      // ============================================================
      //  05.09.2026 · VT-LNS · BEFUND LNS-006 — LE JOUR D'UNE ABSENCE MOURAIT
      //  DANS L'AGRÉGAT, ET LA QUATRIÈME RÈGLE DU PRÜFASSISTENT AVEC LUI.
      //
      //  `kategorienLohn` range les journées par CATÉGORIE : après lui, on sait
      //  que cet homme a 8 h de Krank dans le mois, et plus jamais QUEL JOUR.
      //  Or la question du §10 du cahier est un rapprochement de JOURS — une
      //  Krankmeldung approuvée ET des heures travaillées le même jour (NW02,
      //  17.09, 128,00 € payés en plus des heures). Sans la date, la règle du
      //  Prüfassistent qui doit voir cela ne peut lire qu'un champ que personne
      //  n'écrit : elle était morte depuis sa naissance, comme `durchgefuehrt`
      //  avant le 10.08.
      //
      //  Les journées arrivent ICI déjà datées (`kategorienJeMa`, l'unique pont
      //  `nachweis.js#kategorienAusDaten`) : on les GARDE à côté de l'agrégat,
      //  on ne les recalcule pas — une seule autorité par journée. Champ AJOUTÉ,
      //  comme `monateJeKey` du Verlauf : aucun lecteur d'avant ne le regarde,
      //  et pas un centime du mois ne bouge.
      // ============================================================
      A.katTage = (kats || [])
        .filter((x) => x && x.datum)
        .map((x) => ({ datum: String(x.datum), kuerzel: x.kuerzel, stunden: +x.stunden || 0, ...(x.krankRest ? { krankRest: true } : {}), ...(x.krankFrage ? { krankFrage: true } : {}) }));
      A.brutto += kl.betrag;
    }
  }
  // n°282 : LA LIGNE « Überzeit (ÜZ) » DE CETTE PORTE EST RETIRÉE. Le n°229
  // l'avait ouverte pour le régime « ÜZ ausbezahlt (+%) » ; Proprietaire a supprimé
  // le régime lui-même le 19.08 (Wortlaut 154 : « les heures supplementaire
  // vont au compteur » · « et sont considerer le moi d apres ») — l'excédent
  // part en Aufbau (AZK) et compte le mois suivant. RÉTRACTÉ, pas complété.
  // n°230 : L'ARRONDI, UNE SEULE FOIS, SUR LA LIGNE DE LOHNART DU MOIS.
  // L'agrégat additionnait les euros EXACTS pendant que `datevZeilen`
  // arrondissait chaque ligne : le fichier du Steuerberater ne s'additionnait
  // plus au CSV voisin ni au Stundenzettel (355,79 contre 355,78 en
  // production). Chaque ligne d'argent du mois passe par `geldLinie`, le
  // Brutto n'est QUE la somme de ces lignes ; les euros par Einsatz
  // (`A.rows[].L`) restent exacts (corollaire du n°65).
  if (azkAuszahlungJeMa instanceof Map) { for (const [name, a] of azkAuszahlungJeMa) { const folge = !!a && a.art === "folgemonat"; if (!a || (folge ? !(a.aufbauEuro || a.abbauEuro || a.vormonatEuro) : !(+a.betrag > 0))) continue; const gn = G ? G.name(name) : null; const k = gn ? gn.key : namensSchluessel(name); const A = map[k] || (map[k] = neuA((gn && gn.name) || name, gn && gn.sd)); A.azkAbbauStunden = rund2(+a.abbauStunden || 0); A.azkAbbauEuro = geldLinie(+a.abbauEuro || 0); A.azkAuszahlung = A.azkAbbauEuro; if (folge) { A.azkAufbauStunden = rund2(+a.aufbauStunden || 0); A.azkAufbauEuro = geldLinie(+a.aufbauEuro || 0); A.azkVormonatStunden = rund2(+a.vormonatStunden || 0); A.azkVormonatEuro = geldLinie(+a.vormonatEuro || 0); A.azkAuszahlung = geldLinie(A.azkAbbauEuro + A.azkVormonatEuro - A.azkAufbauEuro); } } } if (ausgleichJeMa instanceof Map) { for (const [name, g] of ausgleichJeMa) { if (!g || !(g.ausgleich || g.azkBereitsAusgezahltEuro || g.vma)) continue; const gn = G ? G.name(name) : null; const k = gn ? gn.key : namensSchluessel(name); const A = map[k] || (map[k] = neuA(g.name || name, gn && gn.sd)); A.ausgleichMonat = g.monat || null; if (g.vma) A.ausgleichVma = geldLinie(+g.vma); A.ausgleichBereitsAusgezahlt = g.bereitsAusgezahlt; A.ausgleichNeu = g.neu; A.ausgleichAzkStunden = rund2(+g.azkBereitsAusgezahltStunden || 0); A.ausgleichAzkEuro = geldLinie(+g.azkBereitsAusgezahltEuro || 0); A.ausgleich = geldLinie(+g.ausgleich || 0); A.ausgleichNachberechnung = geldLinie(A.ausgleich + A.ausgleichAzkEuro); } }   /* LN-ABGLEICH 04.11.2026 (Inhaber « B ») : der Ausgleich eines wieder geöffneten Vormonats = neu − bereits ausgezahlt ; 1012 (der schon ausgezahlte AZK-Aufbau, negativ) + 1013 (der Rest) */   /* LN-ABGLEICH 04.11.2026 : art « folgemonat » — −Aufbau (einbehalten) +Abbau (aus dem Saldo) +Aufbau des Vormonats (ausgezahlt), alles × Grundlohn ; auch negativ */ for (const A of Object.values(map)) {   // 31.10.2026 · B-13 (K1E-17) : d'abord l'AZK-Geld (Abbau bezahlt aus bezahlbarem Guthaben, zum Grundlohn, ab Stichtag ; der Aufbau erzeugt nie Geld — er ist im Einsatzlohn) — gerechnet hat es der Nachweis, hier wird es nur übernommen (eine Zahl, zwei Leser : Lohn-Monat und DATEV)
    // 22.10, ordre de Proprietaire (15 h 05) : le PLANCHER DE 8 H par journée, une
    // ligne d'argent propre (Lohnart 1006), les minutes réelles intactes. La
    // règle est DATÉE (MINDEST_PFLICHT_AB, le jour de l'ordre) : avant son
    // Stichtag, aucune trace, pas même un champ à zéro — les sorties d'hier
    // restent à l'octet près (banc e2b-octets).
    const mi = mindestJeTag(A.rows, { name: A.name, sonderfaelle, sd: aSicht.get(A) || sd });   // lohn:gruppe_maid_1122 : AN, la vue de la fiche (contrat) ; AUS : `sd`
    if (mi.tage.length || mi.sonder) { A.mindestTage = mi.tage.length; A.mindestMin = mi.minuten; A.mindest = geldLinie(mi.eur); if (A.mindest && A.mindestLohnart == null) A.mindestLohnart = MINDEST_LOHNART; }
    for (const z of Object.values(A.zuschlaege)) z.eur = geldLinie(z.eur);
    A.grund = geldLinie(A.grund);
    A.zuschlagSum = geldLinie(Object.values(A.zuschlaege).reduce((s, z) => s + z.eur, 0));
    A.brutto = geldLinie(A.grund + A.zuschlagSum + (A.katBetrag || 0) + (A.mindest || 0) + (A.azkAuszahlung || 0) + (A.ausgleich || 0));   /* B-13 : + das AZK-Geld (nur ab Stichtag gesetzt) · LN-ABGLEICH : + der Ausgleich des Vormonats */ if (A.brutto < 0 && A.ausgleich < 0) { const off = geldLinie(Math.min(-A.ausgleich, -A.brutto)); A.ausgleichOffen = off; A.ausgleich = geldLinie(A.ausgleich + off); A.ausgleichNachberechnung = geldLinie(A.ausgleich + (A.ausgleichAzkEuro || 0)); A.brutto = geldLinie(A.brutto + off); } if (A.brutto < 0 && A.azkAufbauEuro > 0) { const vor = A.azkAufbauEuro, kap = geldLinie(Math.min(vor, -A.brutto)); A.azkAufbauEuro = geldLinie(vor - kap); A.azkAufbauStunden = rund2((A.azkAufbauStunden || 0) * (A.azkAufbauEuro / vor)); A.azkAuszahlung = geldLinie(A.azkAuszahlung + kap); A.azkEinbehaltGekappt = kap; A.brutto = geldLinie(A.brutto + kap); }   // LN-ABGLEICH · BRUTTO NIE < 0 : ein negativer Ausgleich wird höchstens bis zum Brutto verrechnet (der Rest bleibt OFFEN, `ausgleichOffen`, sichtbar) ; der AZK-Einbehalt ist schon im Nachweis gedeckelt (azkFolgemonat.js ③) — dies ist nur das Netz, falls die beiden Rechnungen auseinanderliefen
    // BEFUND LNS-005 : la ligne VMA — steuerfrei, elle ne monte pas le Brutto.
    for (const [tk, t] of vmaJeTag.get(A) || new Map()) { const vmaSatz = t.aussendienst || vmaTagesSatz(t.min, t.regel); if (t.ausfall) { const vorher = t.aussendienst || vmaTagesSatz(t.bisher, t.regel); if (vorher || vmaSatz) (A.vmaAusfall || (A.vmaAusfall = [])).push({ tag: tk, vorher, nachher: vmaSatz, offen: t.ausfall.some((x) => x.st === "offen"), teile: t.ausfall }); } if (vmaSatz) { A.vmaTage += 1; A.vmaExakt += vmaSatz; if (A.vmaLohnart == null) A.vmaLohnart = t.regel.lohnart; } }   // L-M4 : un VMA par jour civil
    A.vma = geldLinie(A.vmaExakt + (A.ausgleichVma || 0));   // lohn:nachtrag_vma_1224 : + der Unterschied des Vormonats, in derselben Zeile
    if (A.vma && A.vmaLohnart == null) A.vmaLohnart = VMA_LOHNART;
  }
  const rows = Object.values(map)
    .map((A) => ({ ...A, bruttoGerundet: rundeBetrag(A.brutto, K.rundung) }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  // BUGS-947 · S167-3 — TROIS SOMMES D'ARGENT N'ÉTAIENT JAMAIS ARRONDIES.
  // Chaque LIGNE passe par `geldLinie` (n°230, « chaque ligne d'argent du mois
  // passe par là »), et `katBetrag` comme `vma` sont déjà repris à chaque pas
  // par `rund2` ci-dessous. `grund`, `zuschlagSum` et `brutto`, eux, se
  // cumulaient en flottants nus : le total du mois sortait à
  // 7 300,300000000001, et `bruttoGerundet` en mode « none » rendait ce
  // flottant tel quel — c'est la case que l'écran, le PDF et le CSV montrent
  // comme le total de la masse salariale. Même geste à chaque pas que ses
  // deux voisines : la somme de centimes reste des centimes.
  const summe = rows.reduce((s, A) => ({
    count: s.count + A.count, netMin: s.netMin + A.netMin,
    grund: rund2(s.grund + A.grund), zuschlagSum: rund2(s.zuschlagSum + A.zuschlagSum),
    brutto: rund2(s.brutto + A.brutto), ausfallMin: s.ausfallMin + A.ausfallMin,
    katStunden: rund2(s.katStunden + (A.katStunden || 0)),
    katBetrag: rund2(s.katBetrag + (A.katBetrag || 0)),
    vmaTage: s.vmaTage + (A.vmaTage || 0),
    vma: rund2(s.vma + (A.vma || 0)), mindestTage: s.mindestTage + (A.mindestTage || 0), mindestMin: s.mindestMin + (A.mindestMin || 0), mindest: rund2(s.mindest + (A.mindest || 0)),
    mitarbeiter: s.mitarbeiter + 1, azkAuszahlung: rund2(s.azkAuszahlung + (A.azkAuszahlung || 0)), ausgleich: rund2(s.ausgleich + (A.ausgleich || 0)),
  }), { ausgleich: 0, count: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0, ausfallMin: 0, katStunden: 0, katBetrag: 0, vmaTage: 0, vma: 0, mindestTage: 0, mindestMin: 0, mindest: 0, mitarbeiter: 0, azkAuszahlung: 0 }); if (!summe.azkAuszahlung) delete summe.azkAuszahlung; if (!summe.ausgleich) delete summe.ausgleich;   // B-13 : vor dem Stichtag keine Spur, nicht einmal ein Feld zu null
  summe.bruttoGerundet = rundeBetrag(summe.brutto, K.rundung); if (!summe.mindest && !summe.mindestTage) { delete summe.mindest; delete summe.mindestTage; delete summe.mindestMin; } // règle datée : aucune trace avant son Stichtag
  return { monat: monat || null, rows, summe, rundung: K.rundung, ...(abgelehntIst.length ? { abgelehntMitIst: abgelehntIst.map((e) => ({ id: e.id, name: e.name, maId: e.maId || null, datum: berlinTag(e.date), stand: e.lohnStand, weekTag: e.weekTag || null, block: e.block != null ? e.block : null, tag: e.tag != null ? e.tag : null })) } : {}) };   // M9 L4 (30.11) : le JOUR DE BERLIN de la Schicht abgelehnt (hier : le jour de l'APPAREIL, la veille hors de Berlin) — texte du Prüfassistent seul, aucun montant
}

// ============================================================
//  5) Mitarbeiter-Verlauf — base d'export Tag/Woche/Monat (Wortlaut §24).
// ============================================================
/** 11.08 — LES ABZÜGE, DANS LE MODULE LOHN.
 *
 *  Proprietaire : « on doit voir les Abzüge concrètement … qu'on voie le montant
 *  SANS Abzüge, après le montant AVEC Abzüge », puis : « ça ne doit pas être
 *  dans le protokol global — ça doit être dans Lohn ».
 *
 *  Le Verlauf du Mitarbeiter montrait le Brutto par période, et rien d'autre :
 *  jamais ce qui est retenu, jamais ce qui est versé. Or c'est l'écran où l'on
 *  suit quelqu'un mois après mois — l'endroit exact où l'écart doit se voir.
 *
 *  `abzuegeJeKey` est FOURNI par l'appelant (les Vorschüsse coupés vivent dans
 *  le module Anträge, les coupures carburant dans le Kraftstoff) : cette
 *  fonction reste pure et n'invente rien. Rien de fourni → aucune retenue, et
 *  `auszahlung` vaut le Brutto.
 *
 *  `abzugMonate` (03.09.2026) dit SEULEMENT dans quels mois (« YYYY-MM ») de
 *  l'argent a été coupé à cet homme : l'ENDROIT, jamais le montant — celui-ci
 *  reste l'affaire de `abzuegeJeKey`, une seule autorité par centime. */
export function maVerlauf(alles = {}) { const { einsaetze = [], sd, konfig, ist = {}, name, periode = "monat",
  statusMap = null, abzuegeJeKey = null, kategorien = null, abzugMonate = null,
  befund = null, sonderfaelle = undefined, monatsZeile = null, geldMonate = null } = alles;   // paie A4 : `monatsZeile(monat)` — la ligne du Lohn-Monat de cet homme (l'unique agrégateur) ; `geldMonate` — les mois à lui demander
  const K = normLohnKonfig(konfig);
  const karte = karteOder(befund, { ist });   // Z3 — voir `berechneLohnMonat`
  const groups = {};
  // 05.09.2026 · DÉCISION 27 — LES MOIS QU'UNE RANGÉE TOUCHE.
  //  La Freigabe se donne par MOIS et par homme (`state:lohnfreigabe`) ; une
  //  rangée de ce Verlauf, elle, peut être un jour, une semaine, un mois ou
  //  une année. Une semaine à cheval sur deux mois en touche deux, une année
  //  en touche douze : sans cette liste, la porte d'export devrait DEVINER le
  //  mois d'une rangée à partir de sa clef — et une semaine du 30 au 5 lui
  //  ferait rendre le mauvais. On la remplit là où le mois est CONNU, à la
  //  source. Champ AJOUTÉ : aucun lecteur d'avant ne le regarde.
  const monateJeKey = {}; const mindestRows = {}; // 22.10 : les lignes du jour, pour le plancher de 8 h par journée
  const merkeMonat = (key, m) => {
    if (!key || !/^[0-9]{4}-[0-9]{2}$/.test(String(m || ""))) return;
    (monateJeKey[key] || (monateJeKey[key] = new Set())).add(String(m));
  };
  const uezV = uezVorlaufKarte(einsaetze, (x) => !!(x && x.date && gleicherName(x.name, name) && zaehltMit(x, K, statusMap) && !konstatOffen(x, karte.istFuer(x), x.date)), karte);
  for (const roh of einsaetze) { const e = uezV.get(roh) || roh;
    // n°321 : `name` vient des Stammdaten, `e.name` de la cellule du plan —
    // deux saisies, une seule question. Même autorité que `maByName`.
    if (!e || !gleicherName(e.name, name) || !e.date) continue;
    if (!zaehltMit(e, K, statusMap)) continue;
    const key = periodenKey(e.date, periode);
    if (key == null) continue;
    merkeMonat(key, monthKey(e.date));
    if (konstatOffen(e, karte.istFuer(e), e.date)) continue; const L = lohnEinsatz(sd, K, e, karte.istFuer(e));   // D2
    const g = groups[key] || (groups[key] = {
      key, titel: periodenTitel(key, periode), n: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0, einsatzStd: 0,
      zuschlaege: {},
    });
    if (!L.rate) g.ohneSatz = (g.ohneSatz || 0) + 1; g.n += 1; g.netMin += L.netMin; g.grund += L.grund; g.brutto += L.brutto; (mindestRows[key] || (mindestRows[key] = [])).push({ ...e, L });   // audit 10.11 Lohn B1 : la ligne ENTIÈRE (statut, fonction) — comme le Lohn-Monat (`A.rows`)
    g.einsatzStd += rund2(L.netMin / 60); // n°229 : même chemin d'heures que le Lohn-Monat
    // n°230 : par Lohnart, EXACT — la période arrondit ses lignes à la clôture
    // ci-dessous. Sans ce détail, `zuschlagSum` était un seul arrondi global et
    // le Verlauf d'un mois ne pouvait plus égaler le Lohn-Monat au centime,
    // c'est-à-dire la promesse même du n°225.
    for (const z of L.zuschlaege.list || []) {
      const zz = g.zuschlaege[z.name] || (g.zuschlaege[z.name] = { name: z.name, lohnart: z.lohnart, h: 0, eur: 0 });
      if (zz.lohnart == null && z.lohnart != null) zz.lohnart = z.lohnart;
      zz.h += z.h; zz.eur += z.eur;
    }
  }
  // n°225 : les catégories payées (UP/Krank/Urlaub/Feiertag — n°64/n°104)
  // entrent AUSSI dans le Verlauf, groupées par la MÊME clé de période que
  // les Einsätze (k.datum → periodenKey, minuit LOCAL — le piège UTC de
  // dates.js). Même moteur que le Lohn-Monat et le Nachweis :
  // `lib/lohn.js#kategorienLohn` — sans lui, cet écran disait 135,00 €
  // quand le Lohn-Monat du même mois payait 1143,00 €.
  if (kategorien && kategorien.length) {
    // 05.09.2026, CONFIRMATION KONF2 DE S15 — la QUATRIÈME porte d'export de
    // la décision 27 (le Verlauf du Mitarbeiter) perdait le même argent que le
    // Lohn-Monat : mesuré sur la troupe de S15, le mois d'Elena passait de
    // 1 150,00 € (dont 100,00 € de Krank) à 1 050,00 € (0,00 € de Krank) après
    // son départ. Même porte que la paie, même registre : `lohnStamm`.
    const stV = lohnStamm(sd || {}, name);
    const ma = (stV && stV.ma) || { name };
    const sdKat = (stV && stV.sd) || sd;
    const jeKey = {};
    for (const k of kategorien) {
      const iso = String((k && k.datum) || "");
      if (!iso) continue;
      const key = periodenKey(new Date(iso + "T00:00:00"), periode);
      if (key == null) continue;
      (jeKey[key] || (jeKey[key] = [])).push(k);
    }
    for (const [key, kats] of Object.entries(jeKey)) {
      const kl = kategorienLohn(sdKat, ma, kats);
      // même critère que berechneLohnMonat : une période sans heures de
      // catégorie ne crée rien ; des heures NON payées documentent (0 €).
      if (!kl.stunden && !Object.keys(kl.je).length && !(kats || []).some((x) => x && x.krankFrage)) continue;
      // Décision 27 : le mois d'une catégorie payée compte comme celui d'un
      // Einsatz — il porte de l'argent, il entre dans le tri de la Freigabe.
      for (const k of kats) merkeMonat(key, String((k && k.datum) || "").slice(0, 7));
      const g = groups[key] || (groups[key] = {
        key, titel: periodenTitel(key, periode), n: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0,
        zuschlaege: {},
      });
      g.katStunden = kl.stunden; g.katBetrag = kl.betrag; g.katJe = kl.je;
    }
  }
  // « La retenue d'un mois sans travail n'a pas de ligne où se poser »
  // (03.09.2026, agents lohnkern). `groups` n'avait que deux portes — les
  // Einsätze zählenden et les catégories payées. Un mois qui ne porte QUE de
  // l'argent retenu (arrêt long, fin de contrat, entrée en cours d'année,
  // pendant qu'une tranche du Vorschuss continue de se couper : §7 Anträge,
  // « une coupe partielle ne solde pas l'engagement ») n'existait donc pas,
  // et personne ne demandait sa retenue. Mesuré : le MOIS répondait
  // 0,00 € retenu / 160,00 € à verser pendant que l'ANNÉE — même fonction,
  // même homme, mêmes données — répondait 300,00 € retenu / −140,00 €.
  // Le n°113 l'a pourtant tranché : ce qui a été coupé du mois doit se
  // retrouver DANS le mois, « le seul chiffre qui compte le jour de la paie »,
  // et une Auszahlung négative « doit se voir, en rouge, plutôt que se cacher
  // derrière un zéro rassurant » (mitAbzuegen).
  // La liste ne dit QUE l'endroit ; le montant reste demandé à `abzuegeJeKey`
  // douze lignes plus bas — aucune seconde source d'argent. Une période
  // Tag/Woche n'en reçoit aucune : une retenue MENSUELLE ne s'y découpe pas
  // (même règle que la porte de LohnBereich, qui rend 0 pour ces clés).
  if (abzuegeJeKey && (periode === "monat" || periode === "jahr")) {
    for (const m of abzugMonate || []) {
      const key = periode === "monat" ? String(m || "").slice(0, 7) : String(m || "").slice(0, 4);
      const gueltig = periode === "monat" ? /^[0-9]{4}-[0-9]{2}$/.test(key) : /^[0-9]{4}$/.test(key);
      if (!gueltig || groups[key]) continue;
      // 0,00 € n'ouvre pas de ligne : on ne montre pas un mois vide qui
      // affirmerait « rien retenu, rien versé ».
      if (!(+abzuegeJeKey(key, name) || 0)) continue;
      // Décision 27 : le mois d'où l'argent a été coupé — c'est le seul mois
      // que cette rangée touche, et c'est celui dont la Freigabe la juge.
      merkeMonat(key, String(m || "").slice(0, 7));
      groups[key] = {
        key, titel: periodenTitel(key, periode), n: 0, netMin: 0, grund: 0,
        zuschlagSum: 0, brutto: 0, einsatzStd: 0, zuschlaege: {},
      };
    }
  }
  // n°282 : le Verlauf non plus n'ajoute plus de ligne ÜZ (Wortlaut 154 —
  // l'excédent est au compte, pas au Brutto). n°230 : mêmes lignes, même
  // arrondi que le Lohn-Monat — sinon le Verlauf du mois et l'écran de paie
  // se séparaient d'un centime dès qu'un mois cumulait deux Zuschläge. Une
  // période plus courte (Tag/Woche) arrondit SES propres lignes : un mois
  // n'est pas une addition de semaines, c'est sa propre ligne de Lohnart.
  // 22.10, ordre de Proprietaire (15 h 05) : le plancher de 8 h entre ici aussi,
  // par JOURNÉE (une journée vit entière dans son groupe, quelle que soit la
  // période) — le Verlauf du mois dit le MÊME Brutto que le Lohn-Monat (n°225).
  const nachtragMonate = []; if (typeof monatsZeile === "function" && (periode === "monat" || periode === "jahr")) { for (const m of [...new Set((geldMonate || []).map((x) => String(x || "").slice(0, 7)))].filter((x) => /^[0-9]{4}-[0-9]{2}$/.test(x)).sort()) { const A = monatsZeile(m); const azk = +(A && A.azkAuszahlung) || 0, vma = +(A && A.vma) || 0, ag = +(A && A.ausgleich) || 0; const gruppe = (x) => { const key = periode === "monat" ? x : x.slice(0, 4); merkeMonat(key, x); return groups[key] || (groups[key] = { key, titel: periodenTitel(key, periode), n: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0, einsatzStd: 0, zuschlaege: {} }); }; const gg = gegenbuchung(A); if (gg) { const v = gruppe(gg.monat); if (gg.brutto) v.ausgleich = rund2((v.ausgleich || 0) + gg.brutto); if (gg.vma) v.vma = rund2((v.vma || 0) + gg.vma); nachtragMonate.push({ von: gg.monat, nach: m }); } /* lohn:verlauf_nachtrag_1224 : le mois dont l'écart passe au mois suivant montre ce qu'il a payé */ if (!azk && !vma && !ag) continue; const g = gruppe(m); if (azk) g.azkAuszahlung = rund2((g.azkAuszahlung || 0) + azk); if (ag) g.ausgleich = rund2((g.ausgleich || 0) + ag); /* LOT K 5 (11.11.2026) : l'Ausgleich d'un mois rouvert, lu sur la ligne du Lohn-Monat comme le AZK-Geld — il est dans le Brutto que le mois paie (berechneLohnMonat), il manquait ici */ if (vma) { g.vma = rund2((g.vma || 0) + vma); g.vmaTage = (g.vmaTage || 0) + (+A.vmaTage || 0); } } }   /* paie A4 (10.11.2026) : le AZK-Geld (Aufbau retenu −, Abbau et Aufbau du mois d'avant +) et le VMA du mois sont MENSUELS — comme les Abzüge, ils n'entrent qu'aux vues Monat et Jahr, lus sur la ligne du Lohn-Monat (jamais recalculés ici). Sans eux le Verlauf disait un autre Brutto et une autre Auszahlung que le Lohn-Monat. */ for (const g of Object.values(groups)) {
    const mi = mindestJeTag(mindestRows[g.key], { name, sonderfaelle, sd });
    if (mi.tage.length || mi.sonder) { g.mindestTage = mi.tage.length; g.mindestMin = mi.minuten; g.mindest = geldLinie(mi.eur); }
    for (const z of Object.values(g.zuschlaege || {})) z.eur = geldLinie(z.eur);
    g.grund = geldLinie(g.grund);
    g.zuschlagSum = geldLinie(Object.values(g.zuschlaege || {}).reduce((s, z) => s + z.eur, 0));
    g.brutto = geldLinie(g.grund + g.zuschlagSum + (g.katBetrag || 0) + (g.mindest || 0) + (g.azkAuszahlung || 0) + (g.ausgleich || 0));   // paie A4 : + le AZK-Geld, comme `berechneLohnMonat`
  }
  if (periode === "jahr" && verlaufJahrSummeAn()) jahrGeldAusMonaten(groups, maVerlauf({ ...alles, periode: "monat" }).rows); const rows = Object.values(groups)   // D6 (17.11.2026) : sous clé, l'argent de la rangée Jahr = Σ des rangées Monat
    .sort((a, b) => String(a.key).localeCompare(String(b.key)))
    // Le montant retenu sur CETTE période, et ce qu'il reste à verser.
    // On arrondit au cent : deux montants d'argent affichés côte à côte ne
    // doivent pas se contredire d'un millième.
    .map((g) => {
      const abz = rund2(abzuegeJeKey ? (+abzuegeJeKey(g.key, name) || 0) : 0);
      // Décision 27 : les mois que la rangée touche, triés — la porte
      // d'export n'a plus à les deviner d'après la clef de période.
      const monate = [...(monateJeKey[g.key] || [])].sort();
      return { ...g, monate, abzuege: abz, auszahlung: rund2(g.brutto + (g.vma || 0) - abz) };   // paie A4 : Brutto + VMA − Abzüge = Auszahlung, comme `mitAbzuegen`
    });
  const summe = rows.reduce((s, g) => ({
    n: s.n + g.n, netMin: s.netMin + g.netMin, grund: s.grund + g.grund,
    zuschlagSum: s.zuschlagSum + g.zuschlagSum, brutto: s.brutto + g.brutto,
    katStunden: rund2(s.katStunden + (g.katStunden || 0)),
    katBetrag: rund2(s.katBetrag + (g.katBetrag || 0)), mindest: rund2(s.mindest + (g.mindest || 0)), mindestTage: s.mindestTage + (g.mindestTage || 0),
    abzuege: s.abzuege + g.abzuege, auszahlung: s.auszahlung + g.auszahlung, azkAuszahlung: rund2(s.azkAuszahlung + (g.azkAuszahlung || 0)), vma: rund2(s.vma + (g.vma || 0)), ausgleich: rund2(s.ausgleich + (g.ausgleich || 0)),
  }), { n: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0, katStunden: 0, katBetrag: 0, mindest: 0, mindestTage: 0, abzuege: 0, auszahlung: 0, azkAuszahlung: 0, vma: 0, ausgleich: 0 }); if (!summe.azkAuszahlung) delete summe.azkAuszahlung; if (!summe.vma) delete summe.vma; if (!summe.ausgleich) delete summe.ausgleich;   // paie A4 : aucune trace quand la période n'en porte pas (sorties d'hier à l'octet près)
  summe.abzuege = rund2(summe.abzuege); summe.auszahlung = rund2(summe.auszahlung); if (!summe.mindest && !summe.mindestTage) { delete summe.mindest; delete summe.mindestTage; } // règle datée : aucune trace avant son Stichtag
  return { name, periode, rows, summe, zielStundenWoche: K.zielStundenWoche, ...(nachtragMonate.length ? { nachtragMonate } : {}) };
}

/** Détail Einsatz par Einsatz d'un MA sur un mois — pour le PDF/l'aperçu. */
export function maMonatDetail({ einsaetze = [], sd, konfig, ist = {}, name, monat,
  statusMap = null, befund = null } = {}) {
  const K = normLohnKonfig(konfig);
  const karte = karteOder(befund, { ist });   // Z3 — voir `berechneLohnMonat`
  const rows = [];
  const uezV = uezVorlaufKarte(einsaetze, (x) => !!(x && x.date && gleicherName(x.name, name) && zaehltMit(x, K, statusMap) && !konstatOffen(x, karte.istFuer(x), x.date)), karte);
  for (const roh of einsaetze) { const e = uezV.get(roh) || roh;
    // n°321 : idem — le détail du PDF ne peut pas voir moins que le Verlauf.
    if (!e || !gleicherName(e.name, name) || !e.date) continue;
    if (monat && monthKey(e.date) !== monat) continue;
    if (!zaehltMit(e, K, statusMap)) continue;
    if (!konstatOffen(e, karte.istFuer(e), e.date)) rows.push({ ...e, L: lohnEinsatz(sd, K, e, karte.istFuer(e)) });   // D2
  }
  rows.sort((a, b) => a.date - b.date);
  return rows;
}

// ============================================================
//  6) Noms des Zuschläge actifs (colonnes d'export/tableau).
// ============================================================
/** 05.09.2026 · DÉCISION 3 — `monat` (« YYYY-MM ») restreint la liste aux
 *  règles EN VIGUEUR ce mois-là : une règle datée du 01.10 n'ouvre pas une
 *  colonne vide dans le tableau de septembre. Sans `monat`, la liste reste
 *  celle d'avant, mot pour mot — aucun appelant existant ne change. */
export function zuschlagNamen(sd, monat = null) {
  const regeln = (sd && sd.zuschlaege && sd.zuschlaege.regeln) || ZUSCHLAG_DEF.regeln;
  const p = String(monat || "").split("-");
  const ende = (+p[0] && +p[1]) ? new Date(+p[0], +p[1], 0) : null;
  return [...new Set((regeln || [])
    .filter((r) => r.aktiv && (!ende || regelGiltAm(r, ende)))
    .map((r) => r.name))];
}

// ============================================================
//  6 bis) LES RETENUES DU MOIS — par Mitarbeiter.
//
//  DÉFAUT n°113 (13.08). Proprietaire, le 11.08 : « on doit voir le montant SANS
//  Abzüge, après le montant AVEC Abzüge », et « ça doit être dans Lohn ».
//  Le n°72 l'a posé — mais dans le SEUL Mitarbeiter-Verlauf, un employé à la
//  fois. Le tableau qu'on lit vraiment, le Lohn-Monat, s'arrêtait au Brutto :
//  à l'écran, au PDF, à l'Excel, au CSV et au DATEV.
//
//  Mesuré en production : FINALTEST-MA-01, août 2026, deux Vorschüsse
//  « ✂ ABGEZOGEN · 2026-08 » (150 € + 300 €) et une retenue carburant
//  « ✓ ABGEZOGEN » (0,12 €). Le Lohn-Monat affichait « 333,28 € Brutto » et
//  pas un mot des 450,12 € coupés. On ne pouvait donc pas savoir ce qu'il
//  fallait virer — le seul chiffre qui compte le jour de la paie.
//
//  Même famille que le n°96 : une règle juste, corrigée à UN endroit
//  seulement. La leçon est appliquée ici — les retenues n'entrent pas cinq
//  fois, elles entrent UNE fois dans `res`, et les cinq sorties le lisent.
// ============================================================

/** Les retenues effectivement COUPÉES sur un mois de paie, par Mitarbeiter.
 *
 *  Deux sources, celles-là mêmes qu'affiche l'onglet Abzüge — jamais un
 *  second calcul : les Vorschüsse (`sonstige_antraege`, typ `vorschuss`) et
 *  les différences de carburant confirmées.
 *
 *  On ne compte QUE ce qui porte le mois demandé : une avance coupée en
 *  septembre n'a rien à faire dans la paie d'août, même si elle appartient à
 *  la même personne.
 *
 *  @returns {Map<string, number>} nom → total retenu, en euros.
 */
export function abzuegeJeMitarbeiter({ antraege = [], kraftstoff = [], monat, fuhrpark = [], sd = null, pfaendungen = null } = {}) {   // T07 : `fuhrpark` = décisions CONFIRMÉES par le Lohn (lohn/fuhrparkAbzug.js) ; vide par défaut et tant que fuhrpark:bussgeld_abzug est AUS
  const m = String(monat || "").slice(0, 7);
  const out = new Map();
  // 03.09.2026, rejeu des cas ecartes sans avoir ete joues (banc
  // agenten-nachspiel-abzug-negativ-und-namenlos) — L'IDENTIFIANT VOYAGE
  // DESORMAIS AVEC L'EURO. La note detaillee est au-dessus de `mitAbzuegen` :
  // la coupe ne portait que son NOM, et un nom absent a la source la faisait
  // atterrir a cote de l'homme. On garde ici un SECOND index : maId ecrit a la
  // porte de la coupe -> le nom sous lequel son euro a ete range. `out` reste
  // EXACTEMENT le `Map<nom, euros>` promis par le contrat (la propriete est
  // non enumerable et ne change aucune entree) : aucun lecteur ne bouge.
  const nachId = new Map();
  Object.defineProperty(out, "nachId", { value: nachId, enumerable: false });
  // ============================================================
  //  05.09.2026 · S52 — « DEUX RETENUES, DEUX LIGNES, DEUX MOTIFS ».
  //
  //  MESURÉ (SZENARIEN-100-TERRAIN.md S52, signature d'échec en toutes
  //  lettres : « les deux retenues se fondent en une ligne 2000 sans motif
  //  distinguable »). Cette porte ne rendait qu'une SOMME par homme :
  //  12,57 € (Tankbeleg-Differenz) + 15,80 € (Beleg Shell) sortaient chez le
  //  Steuerberater en UNE ligne « 2000 · Abzuege (Vorschuss/Kraftstoff) ·
  //  −28,37 € ». Le montant total était juste, et pourtant l'homme qui
  //  conteste UNE des deux retenues n'avait rien à montrer : le fichier
  //  comptable ne portait plus la trace des deux décisions distinctes, ni de
  //  leurs deux motifs, ni de la contestation qui n'en visait qu'une.
  //
  //  06.09.2026 — OÙ CE DÉTAIL SE LIT, ET OÙ IL NE VA PAS. La décision 2 de
  //  Proprietaire (« Lohnart 2000 unique au DATEV — une ligne, doctrine n°113
  //  tient ; le cahier se corrige ») tranche pour le FICHIER : il garde sa
  //  ligne unique et sa somme. Le détail ci-dessous sert donc l'ÉCRAN — la
  //  colonne Abzüge du Lohn-Monat, où l'homme qui conteste UNE des deux
  //  retenues lit enfin laquelle. Le fichier comptable, lui, ne bouge pas.
  //
  //  Un TROISIÈME index voyage donc avec l'euro, sur le même modèle que
  //  `nachId` : le DÉTAIL des coupes, dans l'ordre où elles ont été lues, avec
  //  le motif écrit à la porte qui les a décidées (`lohnabzuege[].grund` côté
  //  Kraftstoff, le type d'Antrag côté Vorschuss). Le contrat de `out` ne
  //  bouge pas d'un centime — il reste le `Map<nom, euros>` que tous les
  //  lecteurs connaissent, et la propriété est non énumérable.
  // ============================================================
  const positionen = new Map(); const einzeln = []; Object.defineProperty(out, "einzeln", { value: einzeln, enumerable: false }); Object.defineProperty(out, "sd", { value: sd, enumerable: false }); Object.defineProperty(out, "pfaendungen", { value: pfaendungen && m ? (person, frei) => pfaendungAbzug(pfaendungen, m, person, frei) : null, enumerable: false });   // lohn:gruppe_maid_1122 (M3.w12b) : chaque coupe et les Stammdaten, non énumérables — lus par lohnGruppeAbzuege.js sous AN seulement
  Object.defineProperty(out, "positionen", { value: positionen, enumerable: false });
  if (!m) return out;
  // 03.09.2026, 2e tour du rejeu (banc
  // agenten-nachspiel-abzug-leerer-name-und-negative-quellen) — LE NOM BLANC.
  // La reparation du matin faisait voyager l'identifiant avec l'euro, mais
  // seulement quand un NOM l'accompagnait : `if (!n || !b) return` sortait
  // AVANT de remplir `nachId`. Or entre « absent » et « rempli » il y a le nom
  // BLANC (« " " »), que la porte du Kraftstoff accepte telle quelle
  // (`maName: maName || null`, kraftstoff/repository.js l.850 — un espace est
  // truthy). Mesure : compte carburant solde a zero, ligne de Max coupee de
  // 0,00 EUR, versement entier, pas meme une ligne fantome pour le montrer.
  // Les 300,00 EUR disparaissaient entre les deux modules.
  // ON NE DEVINE AUCUN NOM : a defaut de nom, l'IDENTIFIANT sert de clef —
  // c'est deja le repli de `saldenListe` (kraftstoff/logic.js : `name:
  // namen.get(maId) || maId`), aucune convention nouvelle. L'index par ID fait
  // ensuite rejoindre l'euro a sa ligne dans `mitAbzuegen`, sous le VRAI nom.
  // Sans identifiant non plus, il n'y a personne a couper : on sort comme avant.
  //
  // PORTEE EXACTE DE CE REPLI — il ne vaut que pour un nom FOURNI mais blanc.
  // Un nom ABSENT (`maName: null`) reste traite comme avant : c'est un autre
  // etat, epingle par un banc qui n'appartient pas a cet agent
  // (agenten-widerlegt-r01-r03.test.js l.219, « la carte est vide ») ; le
  // relever demande d'inverser cette assertion-la, et c'est dit en `offen`.
  // Ici la source a CRU donner un nom : on ne perd pas son euro pour un espace.
  const zu = (name, betrag, maId, bezeichnung) => {
    const b = +betrag || 0;
    if (!b) return;
    const id = String(maId == null ? "" : maId).trim();
    const geliefert = String(name == null ? "" : name).trim();
    const n = geliefert || (name != null ? id : "");
    if (!n) return;
    out.set(n, rund2((out.get(n) || 0) + b)); einzeln.push({ n, id, b, geliefert: !!geliefert, bezeichnung: String(bezeichnung == null ? "" : bezeichnung).trim() });
    if (id && !nachId.has(id)) nachId.set(id, n);
    // S52 : le motif tel qu'il a été ÉCRIT à la porte de la coupe. On n'en
    // invente aucun — à défaut, la ligne garde le libellé historique du DATEV.
    const liste = positionen.get(n) || [];
    liste.push({ betrag: rund2(b), bezeichnung: String(bezeichnung == null ? "" : bezeichnung).trim() });
    positionen.set(n, liste);
  };
  for (const a of antraege || []) {
    if (!a || a.typ !== "vorschuss") continue;
    // Une avance peut être coupée en PLUSIEURS fois (`abzuege`). Quand cette
    // liste manque, un statut `abgezogen` vaut une coupe unique — c'est la
    // lecture que fait déjà le Verlauf, on ne s'en écarte pas.
    const liste = Array.isArray(a.abzuege) && a.abzuege.length
      ? a.abzuege
      : (a.status === "abgezogen"
        ? [{ monat: a.abzugMonat, betrag: a.abzugBetrag != null ? a.abzugBetrag : a.betrag,
          // 06.09.2026 · S52 — la forme ancienne porte son motif à côté, dans
          // `abzugGrund` : les deux formes disent donc la même chose.
          grund: a.abzugGrund }]
        : []);
    for (const z of liste) {
      if (String((z && z.monat) || "").slice(0, 7) !== m) continue;
      // ------------------------------------------------------------
      //  06.09.2026 · S52 (confirmation KONF2) — LE MOTIF DE LA COUPE, PAS
      //  SEULEMENT CELUI DE LA DEMANDE.
      //
      //  Côté Kraftstoff, la position lit `l.grund` : le motif signé À LA
      //  PORTE QUI A DÉCIDÉ la retenue. Côté Vorschuss elle ne lisait que
      //  `a.grund` — le motif pour lequel l'homme avait DEMANDÉ son avance.
      //  Or c'est la coupe qui porte son propre motif : `vorschussAbziehen`
      //  écrit `abzuege[].grund` (antraege/repository.js) avec le motif
      //  obligatoire du Teilbetrag (« un montant qui s'écarte exige un
      //  grund ») ET le motif d'écrêtage que la règle du plafond écrit
      //  elle-même (« abzugKappung »). Rien de tout cela n'atteignait la
      //  colonne Abzüge : l'homme voyait 15,80 € au lieu de 28,37 € sans un
      //  mot pour dire pourquoi. La coupe d'abord, la demande en secours.
      // ------------------------------------------------------------
      const zgrund = String((z && z.grund) || "").trim();
      const vgrund = zgrund || String((a && a.grund) || "").trim();
      zu(a.name, z.betrag, a.mitarbeiterId, vgrund ? `Vorschuss · ${vgrund}` : "Vorschuss");
    }
  }
  for (const l of kraftstoff || []) {
    if (!l || l.status !== "bestaetigt") continue; for (const e of erstattungenIm(l, m)) zu(l.maName, -e.betrag, l.maId, `Kraftstoff · zu viel abgezogen (Lohn ${l.monat})`);   // 24.12.2026 : die Rückgabe steht in IHREM Monat, der Monat des Abzugs bleibt unverändert
    if (String(l.monat || "").slice(0, 7) !== m) continue;
    // S52 : `lohnabzuege[].grund` — « Rückzahlung Kraftstoff KW37 »,
    // « Tankbeleg-Differenz »… c'est le motif que la Kraftstoff a signé.
    const kgrund = String((l && l.grund) || "").trim();
    zu(l.maName, l.betrag, l.maId, kgrund ? `Kraftstoff · ${kgrund}` : "Kraftstoff");
  }
  // T07 — la même règle que le carburant : seule une décision « bestaetigt »
  // du Lohn retient, dans le mois qu'elle nomme, avec le motif signé.
  for (const l of fuhrpark || []) {
    if (!l || l.status !== "bestaetigt") continue;
    if (String(l.monat || "").slice(0, 7) !== m) continue;
    const fgrund = String((l && l.grund) || "").trim();
    zu(l.maName, l.betrag, l.maId, `${l.quelle === "material" ? "Material" : "Fuhrpark"}${fgrund ? ` · ${fgrund}` : ""}`);
  }
  return out;
}

/** Fait entrer les retenues dans le résultat du mois — UNE fois, pour tous.
 *
 *  Chaque ligne gagne `abzuege` et `auszahlung`, et la somme aussi. Tout ce
 *  qui lit `res` (écran, PDF, Excel, CSV, DATEV) les voit du même coup : la
 *  prochaine sortie qu'on ajoutera les aura sans qu'on y pense.
 *
 *  `auszahlung` peut être NÉGATIF : on a retenu plus que le mois ne produit.
 *  C'est arithmétiquement juste et cela doit se voir — l'écran le montre en
 *  rouge plutôt que de le cacher derrière un zéro rassurant.
 */
// Q49 — « L'arrondi euro coupe la porte de sortie en deux euros »
// (02.09.2026, agents). L'Auszahlung descendait de `bruttoGerundet`, pendant
// que csvMonat et datevZeilen publiaient le Brutto au centime : la ligne du
// Steuerberater ne s'additionnait plus (0,49 € d'écart) et la somme des
// Lohnarten n'était pas l'euro versé. De plus la SOMME du mois se ré-arrondissait
// séparément — deux autorités pour un même centime.
//
// RÈGLE RETENUE PAR PROPRIETAIRE : arrondir l'Auszahlung SEULEMENT ; Brutto et
// Abzüge restent au centime ; « Brutto − Abzüge = Auszahlung » tient. La
// différence que l'arrondi crée n'est donc pas cachée : elle porte son propre
// champ `rundung`, sa colonne au CSV du mois et sa Lohnart au DATEV — un mois
// arrondi à l'euro peut dire OÙ sont passés les centimes.
export function mitAbzuegen(res, jeMa) {
  if (!res || !res.rows) return res; { const g = abzuegeJeFiche(res, jeMa, mitAbzuegen); if (g) return g; }   // lohn:gruppe_maid_1122 (M3.w12b) : AUS → null, le chemin d'aujourd'hui
  const map = jeMa instanceof Map ? jeMa : new Map();
  // Le Brutto de l'argent est le Brutto EXACT. `bruttoGerundet` reste sur la
  // ligne pour l'affichage des Konditionen, il ne décide plus d'un euro.
  const brutto = (x) => rund2((x && x.brutto) || 0);
  const modus = (res && res.rundung) || "none";
  // BEFUND LNS-005 : le VMA n'est pas du BRUT — il est exonéré d'impôt et de
  // charges — mais il EST versé. Il entre donc ici, entre le Brutto et les
  // retenues, et « Brutto + VMA − Abzüge = Auszahlung » tient au centime.
  // En régime « hinweis » il vaut 0,00 € : la ligne est exactement celle
  // d'avant ce jour, à l'octet près.
  const vmaVon = (x) => rund2((x && x.vma) || 0);
  const zeile = (x, abz) => {
    const netto = rund2(brutto(x) + vmaVon(x) - abz);
    const aus = rundeBetrag(netto, modus);
    return { abzuege: abz, auszahlung: aus, rundung: rund2(aus - netto) };
  };
  // 03.09.2026, agents (banc « LOHNKERN · le nom qui porte l'argent ») —
  // LA PORTE QUI RETIRE L'ARGENT DEMANDAIT PAR UNE ÉGALITÉ DE CHAÎNE NUE.
  // Le n°321 a donné à la maison UNE autorité pour indexer un nom
  // (`namensSchluessel`, parce qu'un `Map` ne pardonne ni une espace ni une
  // casse) et l'a posée sur les deux portes de la carte du mois ; la porte qui
  // vient APRÈS — celle-ci — faisait encore `map.get(A.name)`. Mesuré : un
  // Vorschuss de 150 € saisi « MAX MUSTERMANN », statut `abgezogen` sur août,
  // ne touchait pas la ligne « Max Mustermann » — `abzuege` 0,00 € et
  // `auszahlung` 1000,00 € au lieu de 850,00 €, l'avance restant marquée
  // RECOUVRÉE côté Antrag : versée deux fois. Les retenues sont donc repliées
  // sous la clé AVANT d'être demandées. Deux écritures du même homme
  // s'ADDITIONNENT au repli (deux Anträge, ou une avance + un carburant) —
  // aucun euro ne se perd et aucun ne se compte deux fois.
  const jeSchluessel = new Map();
  // Le nom TEL QU'IL A ÉTÉ ÉCRIT à la porte de la coupe (Antrag / Kraftstoff) :
  // la clé INDEXE, elle ne NOMME pas (n°321). Le registre `sd` n'est pas ici —
  // on n'invente donc aucun nom, on répète celui qui a signé la retenue.
  const namensRoh = new Map();
  for (const [n, betrag] of map) {
    const k = namensSchluessel(n);
    jeSchluessel.set(k, rund2((jeSchluessel.get(k) || 0) + (+betrag || 0)));
    if (!namensRoh.has(k)) namensRoh.set(k, String(n == null ? "" : n).trim());
  }
  // S52 (05.09.2026) — le DÉTAIL des coupes suit le même repli de clé que
  // l'euro. Il ne DÉCIDE d'aucun montant : la somme reste l'autorité, et le
  // détail n'est publié que s'il la retrouve au centime (voir `datevZeilen`).
  const posQuelle = (jeMa instanceof Map && jeMa.positionen instanceof Map) ? jeMa.positionen : new Map();
  const jePosSchluessel = new Map();
  for (const [n, liste] of posQuelle) {
    const k = namensSchluessel(n);
    jePosSchluessel.set(k, [...(jePosSchluessel.get(k) || []), ...(Array.isArray(liste) ? liste : [])]);
  }
  // ============================================================
  //  03.09.2026, REJEU DES CAS ECARTES SANS AVOIR ETE JOUES — LA COUPE
  //  RETROUVE SON HOMME PAR L'IDENTIFIANT QUAND LE NOM A MANQUE A LA SOURCE.
  //
  //  Le cas « la retenue confirmee sans nom s'evapore » avait ete ecarte le
  //  02.09 comme SCENARIO INEXISTANT, a la lecture : `saldenListe`
  //  (kraftstoff/logic.js) ecrit `name: namen.get(maId) || maId`, donc « a
  //  defaut de nom, l'ID sert de repli, jamais le vide ». C'est exact — et
  //  c'est precisement le trou. REJOUE aux portes reelles (banc
  //  agenten-nachspiel-abzug-negativ-und-namenlos, cas B), sur le magasin en
  //  memoire :
  //    · `kraftstoffRepository.einreichen({ maId: "u-77" })` est ACCEPTE — sa
  //      garde (kraftstoff/repository.js l.270) se contente de
  //      `maId || maName || name` ;
  //    · `saldenListe` replie donc sur l'identifiant, et le Leitstand propose
  //      la coupe sous `maName: "u-77"` ;
  //    · `lohnabzugBestaetigen` remet le compte carburant a ZERO et ecrit au
  //      Mitarbeiter « Dein Kraftstoff-Konto ist wieder ausgeglichen » ;
  //    · ici, la ligne « Max Mustermann » (maId u-77) sortait a Abzuege
  //      0,00 EUR et Auszahlung 1 000,00 EUR, pendant qu'une ligne FANTOME
  //      « u-77 » s'ouvrait a cote a -300,00 EUR.
  //  Dette effacee, homme paye en entier : les 300,00 EUR sont perdus, et le
  //  Steuerberater recoit un « u-77 » qui n'est aucun des Mitarbeiter — le
  //  n°137 (« un identifiant presente comme un nom, sur la paie »), une
  //  marche plus bas.
  //
  //  LA REPARATION NE DEVINE RIEN ET N'INVENTE AUCUN NOM. Le maId est ecrit
  //  a la porte de la coupe (`lohnabzuege[].maId`, `antraege[].mitarbeiterId`)
  //  et il est deja sur la ligne du mois (`maId`, l.245, du registre) : on
  //  fait se rencontrer les deux. Le NOM reste la premiere autorite — rien ne
  //  change pour les mois ou il concorde ; l'identifiant n'est qu'un SECOND
  //  chemin, essaye quand le nom n'a rien trouve. Une coupe atteinte par l'un
  //  ou par l'autre est consommee UNE fois (`verbraucht`), et elle n'ouvre
  //  donc plus de ligne fantome derriere elle.
  // ============================================================
  const nachId = (jeMa instanceof Map && jeMa.nachId instanceof Map) ? jeMa.nachId : new Map();
  const verbraucht = new Set();
  // BUGS-947 · S167-6 — `verbraucht` ÉTAIT ÉCRIT ET JAMAIS LU ICI. Il garde
  // les clés déjà posées, et la boucle du bas s'en sert pour ne pas ouvrir une
  // ligne fantôme ; mais `abzugFuer` lui-même ne le consultait pas. Deux
  // lignes de paie qui atteignent la MÊME coupe — l'une par le nom, l'autre
  // par l'identifiant à travers `nachId` : un homme renommé, ou deux
  // homonymes — ajoutaient donc toutes les deux le même `jeSchluessel`. La
  // retenue était prise DEUX FOIS, sur deux lignes, et le total des
  // virements la comptait deux fois. On saute ce qui est déjà consommé : la
  // première ligne atteinte porte la coupe, la seconde ne la reprend pas.
  const abzugFuer = (A) => {
    const treffer = new Set();
    const k = namensSchluessel(A && A.name);
    if (!verbraucht.has(k) && jeSchluessel.has(k)) treffer.add(k);
    const id = String((A && A.maId) == null ? "" : A.maId).trim();
    const perId = id ? namensSchluessel(nachId.get(id)) : "";
    if (perId && !verbraucht.has(perId) && jeSchluessel.has(perId)) treffer.add(perId);
    let s = 0;
    const pos = [];
    for (const t of treffer) {
      s += jeSchluessel.get(t) || 0;
      for (const p of jePosSchluessel.get(t) || []) pos.push(p);
      verbraucht.add(t);
    }
    return { betrag: rund2(s), positionen: pos };
  };
  const rows = res.rows.map((A) => {
    const a = abzugFuer(A);
    const pf = jeMa && jeMa.pfaendungen ? jeMa.pfaendungen(A, rund2(brutto(A) + vmaVon(A) - a.betrag)) : { summe: 0, je: [] };   // lohn:pfaendung_1224 : après Brutto + VMA et après les autres retenues
    return { ...A, ...zeile(A, rund2(a.betrag + pf.summe)), abzugPositionen: [...a.positionen, ...pf.je.filter((p) => p.betrag).map((p) => ({ betrag: p.betrag, bezeichnung: PFAENDUNG_WORT }))], ...(pf.je.length ? { pfaendung: pf.summe, pfaendungen: pf.je } : {}) };
  });
  // ============================================================
  //  03.09.2026 — PROPRIETAIRE TRANCHE (Q11) : LE MOIS SANS HEURES MAIS AVEC UNE
  //  COUPE OUVRE SA LIGNE — BRUTTO 0,00 € ET AUSZAHLUNG NÉGATIVE.
  //
  //  `berechneLohnMonat` n'ouvre une ligne que pour qui a un Einsatz zählend
  //  ou une catégorie payée. Un homme qui ne travaille pas du mois — arrêt
  //  long, fin de contrat, entrée en cours d'année — n'a donc AUCUNE ligne, et
  //  cette fonction ne faisait que `res.rows.map(...)` : la tranche de
  //  Vorschuss coupée ce mois-là (§7 du module Anträge — « une coupe partielle
  //  ne solde pas l'engagement », la dette s'étale sur les mois SUIVANTS)
  //  n'avait aucune ligne où se poser. Elle disparaissait de l'écran, du CSV du
  //  mois ET du fichier DATEV — pendant que l'Antrag, lui, la comptait comme
  //  RECOUVRÉE. De l'argent retiré à un homme, absent du fichier comptable.
  //
  //  Le Mitarbeiter-Verlauf a reçu la même réparation ce matin (banc
  //  lohnkern-abzug-ohne-zeile : `maVerlauf` + `abzugMonate`). Voici la MÊME
  //  règle pour le Lohn-Monat — la porte que lit le Steuerberater.
  //
  //  MESURE (banc agenten-lohnkern-monat-ohne-stunden) : Max Mustermann,
  //  aucun Einsatz en septembre, 300,00 € coupés — la ligne sort à
  //  Brutto 0,00 € · Abzüge 300,00 € · Auszahlung −300,00 €, et le DATEV écrit
  //  sa Lohnart 2000 à −300,00 €.
  //
  //  CE QUI NE CHANGE PAS : la ligne 1000 (Grundlohn) à zéro ne s'écrit
  //  toujours pas — `datevZeilen` ne l'ouvre que si `A.count || Stunden ||
  //  Betrag`, « un fichier relu ne porte pas de bruit ». Ce sont la ligne 2000
  //  et la ligne de synthèse qui portent la coupe. Et une retenue de 0,00 €
  //  n'ouvre rien : on n'invente pas un homme pour un montant qui n'existe pas.
  // ============================================================
  const bekannt = new Set(res.rows.map((A) => namensSchluessel(A && A.name)));
  let neueZeilen = 0;
  for (const [k, betrag] of jeSchluessel) {
    // `verbraucht` (03.09.2026) : la coupe deja posee sur une ligne PAR SON
    // IDENTIFIANT n'ouvre pas en plus une ligne a son nom d'origine — sinon
    // le meme euro sortirait deux fois du fichier.
    if (bekannt.has(k) || verbraucht.has(k) || !betrag) continue;
    // La ligne a EXACTEMENT la forme d'une ligne de `berechneLohnMonat` : tout
    // lecteur (écran, PDF, Excel, CSV, DATEV) la traverse sans savoir qu'elle
    // n'a pas d'Einsatz. `maId` reste null — le registre n'est pas ici ; les
    // portes d'export retrouvent Personalnummer et Steuerklasse par le nom.
    const leer = {
      name: namensRoh.get(k) || k, maId: null,
      count: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0,
      ohneSatz: 0, ausfallMin: 0, istCount: 0, zuschlaege: {}, rows: [],
      katStunden: 0, katBetrag: 0, katJe: {}, einsatzStd: 0,
      bruttoGerundet: rundeBetrag(0, modus),
      // Dit POURQUOI ce Brutto vaut zéro : la ligne n'existe que parce qu'on a
      // coupé de l'argent — pas parce que l'homme aurait travaillé zéro heure.
      ohneEinsatz: true,
    };
    rows.push({ ...leer, ...zeile(leer, rund2(betrag)), abzugPositionen: jePosSchluessel.get(k) || [] });
    neueZeilen += 1;
  }
  // Même ordre que `berechneLohnMonat` : la ligne ouverte ici se range PARMI
  // les autres, elle ne se pose pas en annexe à la fin du fichier.
  if (neueZeilen) rows.sort((a, b) => String(a.name).localeCompare(String(b.name), "de"));
  const summeAbz = rund2(rows.reduce((s, A) => s + A.abzuege, 0));
  // Une seule autorité par centime : le total à virer est la SOMME des
  // virements, jamais un second arrondi du total.
  const summeAus = rund2(rows.reduce((s, A) => s + A.auszahlung, 0));
  return {
    ...res, rows,
    // Q11 : la somme décrit les lignes qu'elle résume — un homme entré par la
    // seule porte de la retenue compte dans `mitarbeiter`, sinon le pied du
    // tableau annoncerait moins de personnes que le fichier n'en porte.
    summe: { ...res.summe, abzuege: summeAbz, auszahlung: summeAus,
      mitarbeiter: (+(res.summe && res.summe.mitarbeiter) || 0) + neueZeilen,
      rundung: rund2(rows.reduce((s, A) => s + A.rundung, 0)) },
  };
}

// ============================================================
//  7) Exports — builders PURS (le composant écrit le fichier).
//     Gabarit CSV « alle Mitarbeiter », DATEV (une ligne par Lohnart),
//     Verlauf Tag/Woche/Monat. Format aux normes Steuerberater (§11).
// ============================================================
const h2 = (min) => (min / 60).toFixed(2); /* heures décimales */ /* LOT K 4 (11.11.2026) · D-a — LES HEURES D'UNE LIGNE DE PAIE, EN DÉCIMAL, UNE SEULE RÈGLE : chaque Schicht arrondie à 2 décimales PUIS sommée (`einsatzStd`, n°229) — le nombre du Stundenzettel et de l'AZK. CSV, DATEV et Excel écrivaient les minutes sommées puis arrondies (85,83 contre 85,81 au Stundenzettel du même mois). L'argent ne lit pas ce nombre (Grundlohn = minutes exactes × taux, décision 32). Une ligne sans `einsatzStd` (anciens objets) garde ses minutes. */ export const stundenDez = (A) => { const e = A && A.einsatzStd != null ? +A.einsatzStd : NaN, min = (A && +A.netMin) || 0; return rund2(Number.isFinite(e) && (e > 0 || !min) ? e : min / 60); }; export const stundenDezSumme = (rows) => rund2((rows || []).reduce((s, A) => s + stundenDez(A), 0));

// « Le retour chariot et la formule passent dans le fichier comptable »
// (02.09.2026, agents). Deux bords mesurés sur csvDatev et csvMonat :
//  · le retour CHARIOT (\r) n'était pas dans la classe neutralisée, alors que
//    les lignes sont jointes par \n : un lecteur CSV qui coupe sur \r compte
//    une ligne de plus que le fichier n'en a (« Meier\rSchmidt ») ;
//  · un champ qui COMMENCE par « = » (ou + - @) sort nu au DATEV et entre
//    guillemets au CSV du mois — dans les deux cas le tableur du
//    Steuerberater l'évalue à l'ouverture.
// Un champ TEXTE d'un fichier comptable ne s'ouvre jamais en formule : on le
// désamorce par une apostrophe, la convention des tableurs.
const csvFormelSicher = (s) => (/^[=+\-@\t\r]/.test(s) ? "'" + s : s);
export const csvText = (x) => csvFormelSicher(
  String(x == null ? "" : x).replace(/[;\r\n"]/g, " ").trim());

/** CSV récapitulatif du mois — une ligne par Mitarbeiter.
 *  n°102 : la Lohnsteuerklasse (§38b EStG) voyage avec — le Steuerberater
 *  en a besoin pour la retenue. */
// n°231 : `abschluss` = l'enregistrement de clôture du mois (state:monatsabschluss).
// Absent → les trois colonnes sortent vides ; on ne prétend rien.
// 05.09.2026 · DÉCISION 27 : `istFrei` est la MÊME question que celle du DATEV
// (décision 1), apportée par l'appelant — la porte ne lit aucun magasin. Sans
// elle, ce fichier est celui d'avant, ligne pour ligne et octet pour octet.
export function csvMonat(res, sd, abschluss, { istFrei = null } = {}) {
  return csvMonatKern(res, sd, abschluss, { istFrei, gesamt: false, abgerechnet: null });
}

// ============================================================
//  01.10.2026 · DÉCISION 40 — LA COLONNE DU NACHTRAG.
//
//  « Il porte le nom de Nachtrag, il se voit dans l'export, et il ne rouvre
//  pas le mois. » La colonne dit, par ligne, combien de journées sont payées
//  par un Nachtrag posé après la clôture (`A.nachtraege`, compté par
//  l'agrégat depuis la marque du Zeitbefund). Même forme que les colonnes du
//  VMA : elle n'existe QUE quand un Nachtrag existe dans le fichier, donc
//  l'en-tête de tous les mois ordinaires reste celui d'hier, à l'octet près,
//  et un lecteur positionnel ne voit rien bouger. Placée avant les cinq
//  colonnes du n°231, qui restent les dernières.
// ============================================================
export const NACHTRAG_SPALTE = "Nachtrag";
const nachtragAn = (rows) => (rows || []).some((A) => A && +A.nachtraege > 0);
const nachtragZahl = (A) => String(+(A && A.nachtraege) || 0);

// ============================================================
//  01.10.2026 · DÉCISION 42 — LE TROISIÈME FICHIER, QUI PORTE LES DEUX.
//
//  « Ils ne fusionnent pas, et un troisième fichier porte les deux. » Le
//  CSV du mois (`csvMonat`, porte `monat`) porte les retenues, l'arrondi et
//  le versé, sans la case « Abgerechnet » ; le fichier LOHN-GRUNDLAGE
//  (App.jsx, porte `grundlage`) porte cette case, qui LIBÈRE le salaire,
//  sans les retenues. Les deux restent tels quels. Celui-ci est le même
//  fichier que `csvMonat` — mêmes lignes, même Freigabe, même Summe, même
//  vermerk — plus la colonne `Abgerechnet` lue dans `state:lohnabschluss`
//  du mois, la MÊME table que la case de l'écran LOHN-GRUNDLAGE.
//
//  `abgerechnet` : la carte `{ [maId|nom]: iso|null }` du mois, ou `null`
//  quand elle n'a pas été lue. `null` n'est pas `{}` : chaque ligne écrit
//  alors « unbekannt », jamais « nein » — un « nein » muet retiendrait un
//  salaire que personne n'a regardé.
// ============================================================
export const ABGERECHNET_SPALTE = "Abgerechnet";
export function csvLohnGesamt(res, sd, abschluss, { istFrei = null, abgerechnet = null } = {}) {
  return csvMonatKern(res, sd, abschluss, { istFrei, gesamt: true, abgerechnet });
}

/** La case « Abgerechnet » d'une ligne : « ja », « nein » ou « unbekannt ».
 *  La clé est celle de l'écran LOHN-GRUNDLAGE : l'identifiant du
 *  Mitarbeiter, ou son nom quand la fiche n'en a pas. */
export function abgerechnetWort(abgerechnet, A) {
  if (abgerechnet == null || typeof abgerechnet !== "object") return "unbekannt";
  const schl = [A && A.maId, A && A.name, A && namensSchluessel(A.name)].filter(Boolean);
  return schl.some((k) => !!abgerechnet[k]) ? "ja" : "nein";
}

function csvMonatKern(res, sd, abschluss, { istFrei = null, gesamt = false, abgerechnet = null } = {}) {
  // « Le retour chariot et la formule passent dans le fichier comptable »
  // (02.09.2026, agents) : mêmes bords que le DATEV — le retour chariot
  // neutralisé, et un champ qui commence par « = » désamorcé.
  const esc = (x) => '"' + csvText(x).replace(/"/g, '""') + '"';
  // S15 : la Steuerklasse d'un homme parti tombait à VIDE au tirage suivant
  // — une colonne qui bouge dans un fichier que le scénario veut identique
  // au 1er tirage. `lohnStamm` la retrouve au registre des départs.
  const stkl = (name, A = null) => {   // M3.w13b · lohn:gruppe_maid_1122 : la ligne `A` — AUS, `lohnStammZeile` = `lohnStamm(sd, A.name)`
    const st = sd && Array.isArray(sd.mitarbeiter) ? (A ? lohnStammZeile(sd, A) : lohnStamm(sd, name)) : null;
    return (st && st.ma && st.ma.steuerklasse) || "";
  };
  // n°113 : les deux mêmes montants que l'écran et que le CSV du Verlauf.
  // Le commentaire de `csvVerlauf` le disait déjà — « un export qui s'arrête
  // au Brutto oblige le Steuerberater à demander le reste par téléphone » —
  // pendant que CE csv, celui de tout le mois, s'y arrêtait.
  const abz = (x) => rund2((x && x.abzuege) || 0).toFixed(2);
  // Q49 (02.09.2026, agents) : le Brutto de la colonne est le Brutto au
  // centime ; l'Auszahlung porte seule l'arrondi, et la colonne `Rundung` dit
  // de combien — sans elle, la ligne du Steuerberater ne s'additionnait pas.
  const aus = (x) => rund2(x && x.auszahlung != null ? x.auszahlung
    : ((x && x.brutto) || 0)).toFixed(2);
  const rdg = (x) => rund2((x && x.rundung) || 0).toFixed(2);
  // n°224 : la colonne AbwesenheitBezahlt (heures de catégorie payées × Grundlohn
  // nu) — sans elle, Grundlohn + Zuschlaege n'expliquait plus le Brutto.
  const kat = (x) => rund2((x && x.katBetrag) || 0).toFixed(2);
  // n°231 : chaque ligne porte l'état du mois auquel elle appartient — un
  // fichier se filtre et se recoupe, et un fragment doit rester lisible seul.
  // n°231 : chaque ligne porte l'état du MOIS auquel elle appartient — jamais
  // celui du fichier. Le vermerk se demande donc au mois entier (`res`), même
  // sur un fichier filtré : les colonnes s'appellent « Monat… », et un total
  // de clôture qui rétrécirait avec le tri ne serait plus une clôture.
  const vm = vermerkFelder(abschlussVermerk(abschluss, res));
  // Décision 27 : le tri, le total refait, et la mention — une seule autorité,
  // celle-là même que le DATEV interroge.
  const auswahl = freigabeAuswahl(res, istFrei);
  const vmk = freigabeVermerk(auswahl);
  const fg = vmk ? ";" + esc(vmk) : "";
  const S = auswahl.summe;
  // ------------------------------------------------------------
  //  BEFUND LNS-005 — LES DEUX COLONNES DU VMA, ET SEULEMENT QUAND IL EXISTE.
  //  Même forme que les colonnes de Freigabe (décision 1) : leur ABSENCE dit
  //  exactement une chose — ce mois n'a versé aucun Verpflegungsmehraufwand —
  //  et l'en-tête d'avant reste intact, à l'octet près, pour le régime par
  //  défaut. Elles se placent AVANT les cinq colonnes du n°231, qui restent
  //  les dernières. Elles sont nécessaires dès qu'il y a du VMA : sans elles,
  //  « Brutto − Abzuege » ne fait plus l'Auszahlung de la ligne.
  // ------------------------------------------------------------
  const vmaAn = auswahl.rows.some((A) => A && A.vma);
  const vmaF = (x) => (vmaAn ? [String(+(x && x.vmaTage) || 0), rund2((x && x.vma) || 0).toFixed(2)] : []); const miAn = auswahl.rows.some((A) => A && +A.mindest > 0); const miF = (x) => (miAn ? [rund2((x && x.mindest) || 0).toFixed(2)] : []); const miSumme = { mindest: auswahl.rows.reduce((s, A) => s + (+(A && A.mindest) || 0), 0) };   // R3.3 : Grundlohn + Zuschlaege + Abwesenheit + Aufstockung = Brutto
  // Décision 40 : la colonne du Nachtrag, seulement quand il en existe un
  // dans le fichier ; la Summe porte le total des journées rattrapées.
  const ntAn = nachtragAn(auswahl.rows);
  const ntF = (x) => (ntAn ? [nachtragZahl(x)] : []);
  // AUDIT 10.11.2026 · LOHN M2 — L'ARGENT DE L'AZK ÉTAIT DANS LE BRUTTO SANS COLONNE.
  // Mesuré : Dorian « Grundlohn 827,78 ; Zuschlaege 31,28 ; AbwesenheitBezahlt 0,00 ;
  // Brutto 931,06 » — les 72,00 € d'AZK-Abbau dans aucune colonne, la ligne ne se
  // recalculait pas. Deux colonnes, comme Aufstockung8h / VMA / Nachtrag : seulement
  // quand le mois en porte, l'en-tête d'avant reste intact à l'octet près. Et une
  // ligne « Hinweis » sous la Summe dit ce que la colonne contient.
  const azkAn = auswahl.rows.some((A) => A && +A.azkAuszahlung);
  const azkF = (x) => (azkAn ? [rund2(+(x && x.azkAuszahlung) || 0).toFixed(2)] : []);
  const agAn = auswahl.rows.some((A) => A && +A.ausgleich);
  const agF = (x) => (agAn ? [rund2(+(x && x.ausgleich) || 0).toFixed(2)] : []);
  const azkSumme = { azkAuszahlung: auswahl.rows.reduce((t, A) => t + (+(A && A.azkAuszahlung) || 0), 0), ausgleich: auswahl.rows.reduce((t, A) => t + (+(A && A.ausgleich) || 0), 0) };
  const ntSumme = { nachtraege: auswahl.rows.reduce((s, A) => s + (+(A && A.nachtraege) || 0), 0) };
  // Décision 42 : la case qui libère le salaire, dans le seul fichier
  // `gesamt` ; la Summe dit « x/n » — combien de lignes sont libérées.
  const abF = (A) => (gesamt ? [abgerechnetWort(abgerechnet, A)] : []);
  const abSumme = () => {
    if (!gesamt) return [];
    if (abgerechnet == null || typeof abgerechnet !== "object") return ["unbekannt"];
    const ja = auswahl.rows.filter((A) => abgerechnetWort(abgerechnet, A) === "ja").length;
    return [`${ja}/${auswahl.rows.length}`];
  };
  const mot = motiveIn(auswahl.rows), motF = (f) => mot.map((m) => f(m.id).toFixed(2));   // 24.12 : les heures Kurzarbeit / Schlechtwetter, seulement quand le mois en porte
  let out = "Mitarbeiter;Steuerklasse;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;" + mot.map((m) => `${m.name}Stunden;`).join("") + (miAn ? MINDEST_SPALTE + ";" : "") + (azkAn ? AZK_SPALTE + ";" : "") + (agAn ? AUSGLEICH_SPALTE + ";" : "") + "Brutto;Abzuege;Auszahlung;Rundung;"
    + (vmaAn ? VMA_SPALTEN + ";" : "")
    + (ntAn ? NACHTRAG_SPALTE + ";" : "")
    + (gesamt ? ABGERECHNET_SPALTE + ";" : "")
    + VERMERK_SPALTEN + (vmk ? ";" + FREIGABE_VERMERK_SPALTE : "") + "\n";
  for (const A of auswahl.rows) {
    out += [esc(A.name), stkl(A.name, A), A.count, stundenDez(A).toFixed(2), rund2(A.grund).toFixed(2),
      rund2(A.zuschlagSum).toFixed(2), kat(A), ...motF((id) => motivStunden(A, id)), ...miF(A), ...azkF(A), ...agF(A), rund2(A.brutto).toFixed(2),
      abz(A), aus(A), rdg(A), ...vmaF(A), ...ntF(A), ...abF(A), vm].join(";") + fg + "\n";
  }
  out += [esc("Summe"), "", S.count, stundenDezSumme(auswahl.rows).toFixed(2), rund2(S.grund).toFixed(2),
    rund2(S.zuschlagSum).toFixed(2), kat(S), ...motF((id) => motivSumme(auswahl.rows, id)), ...miF(miSumme), ...azkF(azkSumme), ...agF(azkSumme), rund2(S.brutto).toFixed(2),
    abz(S), aus(S), rdg(S), ...vmaF(S), ...ntF(ntSumme), ...abSumme(), vm].join(";") + fg + "\n";
  if (azkAn || agAn) out += esc("Hinweis: " + [azkAn ? AZK_SPALTE + " = AZK-Geld des Monats (Abbau + ausgezahlter Aufbau des Vormonats - einbehaltener Aufbau, Lohnarten 1007/1008/1009)" : "", agAn ? AUSGLEICH_SPALTE + " = Ausgleich des wieder geöffneten Vormonats (Lohnarten 1012/1013)" : ""].filter(Boolean).join(" · ") + " - im Brutto enthalten") + "\n";
  return csvDeutsch(out);   // E06-4 (Inhaber 28.10) : Dezimalkomma + CRLF
}

/** Lignes DATEV : Grundlohn + une ligne par Zuschlag-Art (numéros de
 *  Lohnart stables 1000 = Grundlohn, 8100+ pour les Zuschläge). */
// n°224 : une Lohnart STABLE par catégorie payée — le comptable voit d'où
// vient chaque euro. 1000 = Grundlohn Baustelle, 1010/1011 = Büro (export
// séparé, n°143) ; les absences payées du document Baustelle : 1001..1004.
// Exportée : le DATEV legacy écrit les MÊMES numéros (deux portes, une table).
/** P7-LOHN (23.12.2026) : la ligne DATEV d'une absence porte les heures PAYÉES (AUS par défaut : toutes, comme hier). */
export const DATEV_STUNDEN_BEZAHLT_SCHALTER = "lohn:datev_stunden_bezahlt_1223";
const datevStundenBezahltAn = () => { try { return schalterAn(DATEV_STUNDEN_BEZAHLT_SCHALTER) === true; } catch { return false; } };
export const KATEGORIE_LOHNART = { up: 1001, krank: 1002, urlaub: 1003, feiertag: 1004 };

/** BEFUND LNS-005 : les deux colonnes du VMA au CSV du mois, dans l'ordre de
 *  `vmaF`. Elles n'apparaissent que si le mois en verse — voir `csvMonat`. */
export const VMA_SPALTEN = "VMATage;VMA"; export const MINDEST_SPALTE = "Aufstockung8h"; export const AZK_SPALTE = "AZK"; export const AUSGLEICH_SPALTE = "AusgleichVormonat";   // audit 10.11 Lohn M2   // R3.3 : le plancher de 8 h, colonne propre seulement quand il existe (comme VMA/Nachtrag)
// Le numéro et le libellé viennent de la table des Lohnarten de la maison :
// re-exportés ici pour les lecteurs du module, comme `ABZUG_LOHNARTEN`.
export { VMA_LOHNART, VMA_BEZEICHNUNG };

// 03.09.2026 — UNE SEULE VÉRITÉ POUR LES DEUX LOHNARTEN DE RETENUE.
// `datevZeilen` écrit plus bas 2000 « Abzuege (Vorschuss/Kraftstoff) » (n°113)
// et 2001 « Rundung (Auszahlung) » (Q49). Elles ne montent PAS le brut : elles
// descendent l'Auszahlung — c'est pourquoi la sentinelle S3 les retire de sa
// somme (Q6, tranché par Proprietaire). Or `lib/sentinelle.js` les RECOPIAIT en
// littéraux : deux endroits pour un même fait, et rien pour empêcher l'un de
// dériver sans l'autre. La liste vit ICI, à côté des lignes qui l'écrivent ;
// la sentinelle l'importe.
// Les numéros restent en TOUTES LETTRES dans `datevZeilen` : ce sont les
// numéros qui partent chez le Steuerberater, et le banc ⑦ de
// `agenten-sentinelle-brutto-tuer` les y épingle — un renumérotage se voit.
// 03.09 (midi) : la constante vit dans src/lib/lohnarten.js — re-exportee ici pour les lecteurs du module.
export { ABZUG_LOHNARTEN };

// ============================================================
//  05.09.2026 · DÉCISION 1 (les 26 du matin) — LE DATEV NE SORT QUE CE QUI
//  EST FREIGEGEBEN, ET LE FICHIER LE DIT.
//
//  « Filtrer sur la Freigabe : une ligne non freigegeben ne sort pas, et le
//  fichier le dit. » (ENTSCHEIDUNGEN-26-2026-09-05.md, A/1, sur S24/S30.)
//
//  MESURÉ (24.fix.json, `offen` ①) : « `csvDatev(resA, sd, abschlussSatz)`
//  (LohnBereich.jsx l.433, appelé par le bouton DATEV l.414) exporte TOUTES
//  les lignes de `resA.rows` — il ne lit ni `state:lohnfreigabe`, ni
//  `lohnSperren`, ni les Klärungen ouvertes. Un homme au Schein périmé, dont
//  la Freigabe vient d'être refusée, sort quand même dans le fichier du
//  Steuerberater. » Le cahier S24 attend l'inverse, au compte : « 0 ligne à
//  09 h 06, 1 ligne à 11 h 52 ».
//
//  LA PORTE NE DEVINE PAS. `istFrei` est une QUESTION que l'appelant apporte
//  — l'écran la construit depuis `state:lohnfreigabe` (`istFreigegeben`), qui
//  est l'autorité et vit dans `lohn/repository.js`. Sans elle, le fichier est
//  celui d'avant, ligne pour ligne : aucun banc, aucune porte legacy, aucun
//  import ne change de comportement du seul fait de cette décision. Une porte
//  qui irait LIRE le magasin elle-même rendrait `datevZeilen` impure et
//  asynchrone — et c'est une fonction que six bancs appellent nue.
//
//  ET LE FICHIER LE DIT — deux colonnes, après les cinq du n°231, pour la
//  même raison qu'elles : « il bookait 759,91 € pour un mois clos à 709,29 €,
//  précisément unbemerkt ». Un fichier AMPUTÉ qui ne dit pas qu'il l'est fait
//  déclarer un mois court sans que personne le voie. `FreigabeGeprueft` dit
//  que la question a été posée ; `OhneFreigabe` dit COMBIEN d'hommes sont
//  restés dehors.
//
//  ELLES N'APPARAISSENT QUE SI LA QUESTION A ÉTÉ POSÉE, et c'est la forme la
//  plus honnête des deux : une colonne toujours présente et vide se lit « j'ai
//  vérifié, personne ne manque » aussi bien que « je n'ai pas regardé ». Leur
//  ABSENCE dit exactement une chose — ce fichier n'a pas été filtré — et leur
//  présence exactement l'autre. C'est aussi ce qui laisse l'en-tête d'avant
//  INTACT, à l'octet près, pour toutes les portes qui ne posent pas la
//  question : les cinq colonnes du n°231 restent les cinq dernières (banc
//  n231), et le DATEV du Büro garde le MÊME en-tête que celui du chantier
//  (« que le comptable lise les deux pareil », Wortlaut n°143 / banc n238).
//
//  CE QUI RESTAIT DEHORS LE 05.09 AU MATIN — et que le soir a tranché. Ce
//  bloc disait, quatre lignes durant, que `csvMonat` gardait toutes ses lignes
//  parce que les filtrer obligerait à RECALCULER la ligne « Summe » sur les
//  seuls hommes retenus, « un montant neuf, jamais décidé ». Il est décidé :
//  DÉCISION 27 (ENTSCHEIDUNGEN-26-2026-09-05.md, § « Les quatre décisions du
//  05.09 (16 h) », sur S24) — « Filtrer sur la Freigabe ET recalculer la ligne
//  “Summe” sur les seuls hommes retenus ; le fichier porte la mention
//  “teilweise — N von M freigegeben”. Le DATEV (décision 1) reste filtré de la
//  même façon. » Le total neuf n'est plus un inconnu : c'est la somme des
//  lignes que le fichier porte, et rien d'autre (voir `freigabeSumme`).
// ============================================================
/** Les deux colonnes de Freigabe, dans l'ordre de `freigabeFelder`. */
export const FREIGABE_SPALTEN = "FreigabeGeprueft;OhneFreigabe";

// ============================================================
//  05.09.2026 (16 h) · DÉCISION 27 — LES QUATRE AUTRES PORTES FILTRENT AUSSI,
//  ET LEUR TOTAL EST CELUI DE LEURS PROPRES LIGNES.
//
//  « Les quatre autres portes d'export de la paie (CSV du mois, PDF, Excel,
//  Verlauf-MA) — S24 : Filtrer sur la Freigabe ET recalculer la ligne
//  “Summe” sur les seuls hommes retenus ; le fichier porte la mention
//  “teilweise — N von M freigegeben”. »
//
//  UN FICHIER DE PAIE NE PORTE JAMAIS DEUX ARITHMÉTIQUES. La faute que la
//  décision 1 avait laissée ouverte n'était pas d'omettre des lignes — c'était
//  d'en omettre SANS TOUCHER AU TOTAL : un CSV à trois lignes et une ligne
//  « Summe » qui compte les sept hommes du mois se lit comme un fichier
//  complet dont quatre lignes auraient disparu au transport. C'est la faute du
//  n°231 exactement (« il bookait 759,91 € pour un mois clos à 709,29 €,
//  précisément unbemerkt »), à l'envers.
//
//  LE TOTAL EST LA SOMME DES LIGNES, JAMAIS UN SECOND CALCUL. `freigabeSumme`
//  refait, sur les seules lignes retenues, l'arithmétique EXACTE de
//  `berechneLohnMonat` puis de `mitAbzuegen` — mêmes champs, même ordre
//  d'accumulation, même arrondi. Non filtré, c'est l'objet `res.summe`
//  d'origine qui ressort, intact : aucune porte, aucun banc, aucun import ne
//  change de comportement du seul fait de cette décision.
//
//  ET LE FICHIER LE DIT — MAIS SEULEMENT QUAND IL Y A QUELQUE CHOSE À DIRE.
//  « rien quand ils le sont tous » : un mois entièrement freigegeben produit
//  le fichier du mois entier, à l'octet près, avec ou sans la question. La
//  mention ne paraît donc que sur un fichier AMPUTÉ — sa présence dit
//  exactement une chose, et son absence l'autre.
//
//  ELLE SE RÉPÈTE SUR CHAQUE LIGNE du CSV, comme les cinq colonnes du n°231
//  et les deux de la décision 1, et pour la même raison : « un fichier se
//  filtre et se recoupe, et un fragment doit rester lisible seul ».
// ============================================================
/** La colonne du CSV qui porte la mention de la décision 27. Elle n'existe
 *  QUE sur un fichier amputé — voir `freigabeVermerk`. */
export const FREIGABE_VERMERK_SPALTE = "Freigabe";

// ------------------------------------------------------------
//  LA MENTION, ET LES DEUX LANGUES QU'ELLE PARLE.
//
//  R01/A8 (banc ⑪ · « le fichier reste dans la langue du Steuerberater ») :
//  `logic.js` porte les cinq portes de FICHIER et n'a pas le droit d'importer
//  `tt` — un en-tête ou un libellé de Lohnart traduit serait un défaut, et le
//  banc l'interdit à la ligne près. Or le PDF et l'Excel, eux, sont des
//  documents LUS PAR DES GENS : leurs libellés passent tous par le
//  dictionnaire, et la mention doit suivre.
//
//  UNE SEULE PHRASE, DEUX LECTEURS : le traducteur est un ARGUMENT. Sans lui
//  (les CSV), la phrase sort en allemand, telle que la décision l'écrit. Avec
//  lui (l'écran passe `tt`), elle sort dans la langue du lecteur. Il n'y a
//  jamais deux rédactions de la même mention à tenir d'accord.
//
//  ET LES DEUX NOMBRES ENTRENT APRÈS LA TRADUCTION : une langue qui range le
//  total avant le compte (türkçe, polski) garde son ordre à elle.
// ------------------------------------------------------------
/** Le patron de la mention (décision 27) — clef du dictionnaire. */
export const FREIGABE_VERMERK_MUSTER = "teilweise — {n} von {m} freigegeben";

/** La mention : « teilweise — 3 von 7 freigegeben ». Vide quand la question
 *  n'a pas été posée, vide quand tout le monde sort. `uebersetzer` — `tt` de
 *  l'écran, absent pour un fichier comptable. */
export function freigabeVermerk(auswahl, uebersetzer = null) {
  if (!auswahl || !auswahl.gefiltert) return "";
  const draussen = (auswahl.ohneFreigabe || []).length;
  if (!draussen) return "";
  const n = (auswahl.rows || []).length;
  const muster = typeof uebersetzer === "function"
    ? String(uebersetzer(FREIGABE_VERMERK_MUSTER) || FREIGABE_VERMERK_MUSTER)
    : FREIGABE_VERMERK_MUSTER;
  return muster.replace("{n}", String(n)).replace("{m}", String(n + draussen));
}

/** La ligne « Summe » de la décision 27 : refaite sur les seules lignes
 *  retenues, avec l'arithmétique de `berechneLohnMonat` + `mitAbzuegen`. */
export function freigabeSumme(rows, res) {
  const liste = rows || [];
  const s = liste.reduce((a, A) => ({
    count: a.count + (+(A && A.count) || 0), netMin: a.netMin + (+(A && A.netMin) || 0),
    grund: a.grund + (+(A && A.grund) || 0),
    zuschlagSum: a.zuschlagSum + (+(A && A.zuschlagSum) || 0),
    brutto: a.brutto + (+(A && A.brutto) || 0),
    ausfallMin: a.ausfallMin + (+(A && A.ausfallMin) || 0),
    katStunden: rund2(a.katStunden + (+(A && A.katStunden) || 0)),
    katBetrag: rund2(a.katBetrag + (+(A && A.katBetrag) || 0)),
    // BEFUND LNS-005 : le VMA suit la MÊME arithmétique que le mois — la
    // somme des lignes retenues, jamais un second calcul (décision 27).
    vmaTage: a.vmaTage + (+(A && A.vmaTage) || 0), mindestTage: a.mindestTage + (+(A && A.mindestTage) || 0), mindest: rund2(a.mindest + (+(A && A.mindest) || 0)),
    vma: rund2(a.vma + (+(A && A.vma) || 0)),
    abzuege: a.abzuege + (+(A && A.abzuege) || 0),
    auszahlung: a.auszahlung + (+(A && A.auszahlung) || 0),
    rundung: a.rundung + (+(A && A.rundung) || 0),
    mitarbeiter: a.mitarbeiter + 1,
  }), { count: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0, ausfallMin: 0,
    katStunden: 0, katBetrag: 0, vmaTage: 0, vma: 0, mindestTage: 0, mindest: 0, abzuege: 0, auszahlung: 0, rundung: 0, mitarbeiter: 0 });
  // Une seule autorité par centime (Q49) : le total à virer est la SOMME des
  // virements, jamais un second arrondi du total.
  s.abzuege = rund2(s.abzuege); s.auszahlung = rund2(s.auszahlung);
  s.rundung = rund2(s.rundung); if (!s.mindest && !s.mindestTage) { delete s.mindest; delete s.mindestTage; } // règle datée : aucune trace avant son Stichtag
  s.bruttoGerundet = rundeBetrag(s.brutto, (res && res.rundung) || "none");
  // `mitAbzuegen` n'est pas toujours passé (une porte peut recevoir un `res`
  // nu). Alors AUCUNE ligne ne porte d'Auszahlung, et le total n'en invente
  // pas une à 0,00 € : il se tait, et les portes retombent sur le Brutto —
  // exactement ce qu'elles font déjà ligne à ligne.
  if (!liste.some((A) => A && A.auszahlung != null)) s.auszahlung = null;
  return s;
}

// ============================================================
//  05.09.2026, CONFIRMATION KONF2 DE S15 — LA FREIGABE PERDAIT L'HOMME QUI
//  VENAIT DE PARTIR, ET LE 2e FICHIER SORTAIT VIDE.
//
//  L'identité qui porte la Freigabe vivait dans l'écran (LohnBereich.jsx
//  `lohnMaId`, née le 05.09 avec les décisions 1 et 27) et ne cherchait que
//  dans `sd.mitarbeiter` — LES VIVANTS. Elle retombait sinon sur la clé de
//  nom. Or `state:lohnfreigabe` a rangé la Freigabe sous l'IDENTIFIANT le
//  jour où elle a été donnée : après `mitarbeiterEntfernen`, la question
//  « 2026-09|<id> » devenait « 2026-09|elena marin », la réponse était NON,
//  et les quatre portes de la décision 27 (+ le DATEV de la décision 1)
//  écartaient la ligne.
//
//  MESURÉ sur la troupe de S15 (Freigabe donnée AVANT le départ) :
//    · avant  `{"rows":1,"ohne":[],"teilweise":false}` ;
//    · après  `{"rows":0,"ohne":["Elena Marin"],"teilweise":true}` ;
//    · le CSV du 2e tirage ne portait plus AUCUNE ligne d'homme —
//      `"Summe";;0;0.00;…;"teilweise — 0 von 1 freigegeben"` ;
//    · `datevZeilen` rendait `[]` — un fichier DATEV VIDE.
//  C'est mot pour mot la signature d'échec que S15 nomme : « Elena absente
//  du 2e fichier · un fichier tronqué ». La réparation du matin avait fermé
//  « payée zéro » ; le tri de 16 h l'a rouverte en pire, et le tri filtre
//  aussi bien le CSV, le PDF, l'Excel et le Verlauf que le DATEV.
//
//  LA RÈGLE VIT DÉSORMAIS ICI, à côté du tri qui la consomme, et elle passe
//  par la porte unique de la paie : `lohnStamm` — fiche vivante d'abord,
//  registre des départs ensuite, clé de nom seulement si ce nom n'est ni
//  vivant ni parti (le repli d'origine, inchangé).
// ============================================================
/** L'identifiant sous lequel `state:lohnfreigabe` range un homme — y compris
 *  celui qui vient de partir. Deux « Müller » ne partagent pas une Freigabe. */
export function lohnFreigabeId(sd, name) {
  const ma = (lohnStamm(sd || {}, name) || {}).ma;
  return (ma && (ma.id || ma.maId)) || namensSchluessel(name);
}

/** Le tri de la décision 1 : les lignes qui ont le droit de sortir, et les
 *  noms restés dehors. `istFrei(name, zeile)` — absente, rien n'est filtré.
 *  Décision 27 : la sélection porte AUSSI son total et sa mention. */
export function freigabeAuswahl(res, istFrei) {
  const alle = (res && res.rows) || [];
  const gefiltert = typeof istFrei === "function";
  const ganz = (res && res.summe) || {};
  if (!gefiltert) {
    return { rows: alle, ohneFreigabe: [], gefiltert: false,
      gesamt: alle.length, teilweise: false, summe: ganz };
  }
  const rows = []; const ohneFreigabe = [];
  for (const A of alle) {
    if (istFrei(A && A.name, A)) rows.push(A);
    else ohneFreigabe.push((A && A.name) || "");
  }
  // Décision 27 : dès qu'un homme reste dehors, le total est celui des lignes
  // qui sortent. Personne dehors → l'objet d'origine, intact.
  return { rows, ohneFreigabe, gefiltert: true, gesamt: alle.length,
    teilweise: ohneFreigabe.length > 0,
    summe: ohneFreigabe.length ? freigabeSumme(rows, res) : ganz };
}

/** Les deux champs, dans l'ordre de `FREIGABE_SPALTEN`. Vides quand la
 *  question n'a pas été posée — jamais un « 0 » qui prétendrait l'avoir été.
 *  (Dans le CSV, ce cas-là n'écrit AUCUNE colonne : voir `csvDatev`.) */
export function freigabeFelder(auswahl) {
  return auswahl && auswahl.gefiltert ? `ja;${auswahl.ohneFreigabe.length}` : ";";
}

// n°292 (Wortlaut 159) : `let laNext = 8100` A DISPARU. Il donnait le numéro
// à l'ORDRE D'APPARITION DANS CET EXPORT — mesuré le 20.08 : désactiver le
// Nachtzuschlag faisait glisser le Sonntagszuschlag de 8101 à 8100. Le numéro
// vit maintenant dans la règle (`lohnart`) ; cette porte le LIT.
export function datevZeilen(res, sd, { istFrei = null } = {}) {
  // Décision 30 (05.09) : le repli par nom demande la version EN VIGUEUR au
  // mois exporté. Sans la date, un nom porté par deux versions relayées
  // (décision 3 — 25 % jusqu'en septembre, 30 % à partir d'octobre) rendait
  // toujours la PREMIÈRE écrite dans la liste, donc parfois le numéro d'une
  // version qui n'a pas payé ce mois-là.
  const laFor = (z) => (z && z.lohnart != null ? z.lohnart
    : (lohnartFuerZuschlagName(sd, z && z.name, res && res.monat) ?? ZUSCHLAG_LOHNART_BASIS));
  const zeilen = [];
  // Décision 1 (05.09) : ce qui n'est pas freigegeben ne descend pas dans le
  // fichier. Sans question posée, `auswahl.rows === res.rows`.
  for (const A of freigabeAuswahl(res, istFrei).rows) {
    // S15 : sans la fiche, `pnr` retombait sur le NOM et la Steuerklasse sur
    // du vide — le 2e tirage changeait la clé sous laquelle le Steuerberater
    // range l'homme, et il en aurait ouvert un second. `lohnStamm` lit la
    // fiche vivante d'abord, le registre des départs ensuite.
    const ma = (lohnStammZeile(sd || {}, A) || {}).ma || {};   // lohn:gruppe_maid_1122 : AN, la fiche du maId de la ligne ; AUS : lohnStamm(sd, A.name)
    const pnr = datevPnr(ma);   // EXT-06b (Koordinator #23) : NUR die DATEV-Personalnummer, kein Repli
    // n°102 : la Steuerklasse accompagne chaque ligne du Mitarbeiter.
    const stkl = ma.steuerklasse || "";
    // « Un mois sans Einsatz écrit tout de même sa ligne Grundlohn à 0,00 € »
    // (03.09.2026, agents · banc lohnkern-datev-summe). La règle du n°224 est
    // écrite quatre lignes plus bas — « Pas de ligne à 0 € — un fichier relu
    // ne porte pas de bruit » — et la ligne 1000, elle, s'en dispensait :
    // mesuré sur un mois de pures absences payées (Urlaub 8 h · 160,00 €), le
    // fichier remis au Steuerberater ouvrait par « 1000;Grundlohn;0.00;0.00 »
    // devant la seule ligne qui portait de l'argent.
    // On ne retire QUE le vide complet : dès qu'il y a un Einsatz, une heure
    // ou un euro, la ligne reste — des heures sans Stundensatz (stunden > 0,
    // betrag 0,00 €) sont un taux manquant qui doit se voir, pas du bruit.
    const grundStd = stundenDez(A);   // LOT K 4 · D-a : les heures du Stundenzettel (par Schicht, puis sommées)
    const grundEur = rund2(A.grund);
    if (A.count || grundStd || grundEur) {
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: 1000,
        bezeichnung: "Grundlohn", stunden: grundStd, betrag: grundEur });
    }
    // n°224 : les catégories PAYÉES sortent par la même porte, chacune sous
    // sa Lohnart. Pas de ligne à 0 € — un fichier relu ne porte pas de bruit.
    for (const [id, k] of Object.entries(A.katJe || {})) {
      if (!KATEGORIE_LOHNART[id] || !(k && k.summe > 0)) continue;
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat,
        lohnart: KATEGORIE_LOHNART[id], bezeichnung: k.kuerzel,
        stunden: rund2(k.stunden - (datevStundenBezahltAn() ? +k.stundenUnbezahlt || 0 : 0)), betrag: rund2(k.summe) });   // P7-LOHN : AN, seulement les heures payées
    }
    for (const m of motiveIn([A])) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: MOTIV_LOHNART[m.id], bezeichnung: `${m.name} (Stunden)`, stunden: rund2(motivStunden(A, m.id)), betrag: 0 });   // 24.12 : des heures pour le Steuerberater, aucun euro
    for (const z of Object.values(A.zuschlaege)) {
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: laFor(z),
        bezeichnung: z.name, stunden: rund2(z.h), betrag: rund2(z.eur) });
    }
    // BEFUND LNS-005 — LA LIGNE QUE LE STUNDENZETTEL ANNONÇAIT DEPUIS
    // TOUJOURS. Steuerfrei, sans Zuschlag, sans AZK : `stunden` reste à 0,00
    // (le VMA se compte en JOURS, pas en heures — les jours voyagent dans
    // `tage`, à côté, pour qui relit le fichier). Aucune ligne en régime
    // « hinweis », et aucune ligne à 0,00 € : « un fichier relu ne porte pas
    // de bruit » (n°224).
    if (A.vma) {
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat,
        lohnart: A.vmaLohnart || VMA_LOHNART, bezeichnung: VMA_BEZEICHNUNG,
        stunden: 0, tage: +A.vmaTage || 0, betrag: rund2(A.vma) });
    }
    // 22.10, ordre de Proprietaire (15 h 05) — LE PLANCHER DE 8 H : l'Aufstockung sort sous sa propre Lohnart (1006), heures de la ligne = minutes ajoutées ; la somme des lignes reste le Brutto, aucune ligne à 0 € (n°224).
    if (A.mindest) {
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: A.mindestLohnart || MINDEST_LOHNART,
        bezeichnung: MINDEST_BEZEICHNUNG, stunden: +h2(A.mindestMin || 0), tage: +A.mindestTage || 0, betrag: rund2(A.mindest) });
    } if (A.azkAbbauEuro) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: AZK_ABBAU_LOHNART, bezeichnung: AZK_ABBAU_BEZEICHNUNG, stunden: rund2(A.azkAbbauStunden || 0), betrag: rund2(A.azkAbbauEuro) }); if (A.azkVormonatEuro) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: AZK_AUFBAU_VORMONAT_LOHNART, bezeichnung: AZK_AUFBAU_VORMONAT_BEZEICHNUNG, stunden: rund2(A.azkVormonatStunden || 0), betrag: rund2(A.azkVormonatEuro) }); if (A.azkAufbauEuro) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: AZK_AUFBAU_EINBEHALT_LOHNART, bezeichnung: AZK_AUFBAU_EINBEHALT_BEZEICHNUNG, stunden: rund2(-(A.azkAufbauStunden || 0)), betrag: rund2(-A.azkAufbauEuro) }); if (A.ausgleichAzkEuro) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: AUSGLEICH_AZK_LOHNART, bezeichnung: AUSGLEICH_AZK_BEZEICHNUNG, stunden: rund2(-(A.ausgleichAzkStunden || 0)), betrag: rund2(-A.ausgleichAzkEuro) }); if (A.ausgleichNachberechnung) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: AUSGLEICH_VORMONAT_LOHNART, bezeichnung: AUSGLEICH_VORMONAT_BEZEICHNUNG, stunden: 0, betrag: rund2(A.ausgleichNachberechnung) });   // LN-ABGLEICH (Inhaber « B ») : 1012 + 1013 = Ausgleich des wieder geöffneten Vormonats · 1008 Aufbau des Vormonats ausgezahlt, 1009 Aufbau einbehalten (negativ)   // 31.10.2026 · B-13 (K1E-17) : das AZK-Geld des Abbaus, eine Lohnart-Zeile (1007, lib/lohnarten.js), Stunden × Grundlohn ; keine Zeile zu 0 € (n°224)
    // n°113 — la retenue part chez le Steuerberater avec le reste, sous une
    // Lohnart à elle (2000, stable) et en NÉGATIF : c'est un montant qu'on
    // retire, et un export qui ne le dit pas fait virer le brut entier.
    // Aucune ligne quand il n'y a rien à retenir — on n'ajoute pas des zéros
    // dans un fichier que quelqu'un doit relire.
    // ------------------------------------------------------------
    //  06.09.2026 · S52 (confirmation KONF2) — DÉCISION 2 DE PROPRIETAIRE :
    //  « LOHNART 2000 UNIQUE AU DATEV — UNE LIGNE, DOCTRINE n°113 TIENT ;
    //  LE CAHIER SE CORRIGE » (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md).
    //
    //  Le cahier de S52 réclamait « 2 postes 2000, deux transactions, deux
    //  motifs, jamais fondus en un » ; Proprietaire avait tranché l'inverse le
    //  matin même (S30), et une décision prime le cahier : UNE ligne 2000
    //  par homme et par mois, la SOMME retenue, sous son libellé stable
    //  (forme exacte du n°113).
    //
    //  Rien n'est perdu : le détail (montants, motifs signés à leur porte)
    //  voyage sur la ligne du mois (`abzugPositionen`, posé par `mitAbzuegen`)
    //  et se lit dans la colonne Abzüge du Lohn-Monat — l'ÉCRAN montre les
    //  décisions, le FICHIER comptable garde la ligne unique.
    // ------------------------------------------------------------
    if (rund2(A.abzuege - (A.pfaendung || 0))) {
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat,
        lohnart: 2000, bezeichnung: "Abzuege (Vorschuss/Kraftstoff)",
        stunden: 0, betrag: rund2(-(A.abzuege - (A.pfaendung || 0))) });
    }
    for (const p of A.pfaendungen || []) if (p.betrag) zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat, lohnart: p.lohnart,
      bezeichnung: (p.neutral ? WEITERER_ABZUG : PFAENDUNG_WORT) + (p.aktenzeichen ? ` (${p.aktenzeichen})` : ""), stunden: 0, betrag: rund2(-p.betrag) });   // 24.12 : la Pfändung a sa ligne et sa Lohnart (Konditionen)
    // Q49 (02.09.2026, agents) — « le fichier DATEV ne porte AUCUNE ligne pour
    // l'arrondi qu'il subit ». La somme des Lohnarten valait Brutto − Abzüge,
    // jamais l'euro VERSÉ : en régime « euro », le Steuerberater déclarait
    // 195,53 € pour une paie de 196,00 €. Règle retenue par Proprietaire : l'arrondi
    // ne touche que l'Auszahlung — alors il lui faut sa propre ligne (2001,
    // stable), sinon la somme du fichier n'est pas ce que la maison verse.
    if (A.rundung) {
      zeilen.push({ personalnr: pnr, name: A.name, steuerklasse: stkl, monat: res.monat,
        lohnart: 2001, bezeichnung: "Rundung (Auszahlung)",
        stunden: 0, betrag: rund2(A.rundung) });
    }
  }
  return zeilen;
}

export function csvDatev(res, sd, abschluss, { istFrei = null } = {}) {
  // « Le retour chariot et la formule passent dans le fichier comptable »
  // (02.09.2026, agents) : la classe neutralisée oubliait \r, et rien ne
  // désamorçait un champ commençant par « = ». csvText fait les deux.
  const esc = csvText;
  // n°231 : le fichier du Steuerberater dit désormais si le mois a été arrêté,
  // à quel Brutto, et de combien ces lignes s'en écartent. Sans cela, il
  // bookait 759,91 € pour un mois clos à 709,29 € — précisément « unbemerkt ».
  const vm = vermerkFelder(abschlussVermerk(abschluss, res));
  // Décision 1 (05.09) : et il dit combien d'hommes sont restés dehors — mais
  // seulement quand la question a été posée. Sinon, pas de colonne du tout :
  // l'en-tête reste celui d'avant, à l'octet près.
  const auswahl = freigabeAuswahl(res, istFrei);
  const fg = auswahl.gefiltert ? ";" + freigabeFelder(auswahl) : "";
  // Décision 40 : le Nachtrag se voit aussi au fichier du Lohnbüro — chaque
  // ligne de l'homme porte le nombre de ses journées rattrapées, et la
  // colonne n'existe que si le fichier en porte une (en-tête d'hier sinon).
  const ntAn = nachtragAn(auswahl.rows);
  let out = "Personalnummer;Name;Steuerklasse;Monat;Lohnart;Bezeichnung;Stunden;Betrag;"
    + (ntAn ? NACHTRAG_SPALTE + ";" : "")
    + VERMERK_SPALTEN + (auswahl.gefiltert ? ";" + FREIGABE_SPALTEN : "") + "\n";
  // 23.12 : le compte suit la LIGNE de paie, pas le nom (deux homonymes : le second effaçait le Nachtrag du premier).
  const paare = ntAn ? auswahl.rows.flatMap((A) => datevZeilen({ ...res, rows: [A] }, sd).map((z) => [z, nachtragZahl(A)]))
    : datevZeilen(res, sd, { istFrei }).map((z) => [z, "0"]);
  for (const [z, nt] of paare) {
    out += [esc(z.personalnr), esc(z.name), z.steuerklasse || "", z.monat, z.lohnart, esc(z.bezeichnung),
      z.stunden.toFixed(2), z.betrag.toFixed(2), ...(ntAn ? [nt] : []), vm].join(";") + fg + "\n";
  }
  return csvDeutsch(out);   // E06-4 (Inhaber 28.10) : Dezimalkomma + CRLF
}

// ============================================================
//  05.09.2026 (16 h) · DÉCISION 27 — LA QUATRIÈME PORTE : LE VERLAUF D'UN
//  SEUL HOMME.
//
//  Ici il n'y a qu'un homme, et le tri ne porte donc pas sur des PERSONNES
//  mais sur les PÉRIODES de sa série. La Freigabe, elle, se donne par mois :
//  `istFreiMonat("2026-08")` est la question, et l'appelant l'apporte comme
//  partout ailleurs (`state:lohnfreigabe` reste la seule autorité, elle vit
//  dans `lohn/repository.js`).
//
//  UNE RANGÉE NE SORT QUE SI TOUS LES MOIS QU'ELLE TOUCHE SONT LIBÉRÉS. Une
//  année, une semaine à cheval sur deux mois : la rangée agrège plusieurs
//  mois, et il n'existe aucune façon d'en sortir « la moitié freigegeben »
//  sans fabriquer un montant que personne n'a calculé. Le tout ou rien est ici
//  la seule arithmétique honnête — et `maVerlauf` donne la liste des mois de
//  chaque rangée pour que la porte n'ait rien à deviner (`g.monate`).
//
//  UNE RANGÉE SANS MOIS CONNU RESTE DEHORS quand la question est posée : on
//  ne fait pas sortir de l'argent au bénéfice du doute.
// ============================================================
/** Le tri de la décision 27 pour le Verlauf d'un Mitarbeiter : les rangées
 *  qui ont le droit de sortir, celles restées dehors, le total refait sur les
 *  premières. `istFreiMonat(monat)` — absente, rien n'est filtré. */
export function verlaufFreigabeAuswahl(verlauf, istFreiMonat) {
  const alle = (verlauf && verlauf.rows) || [];
  const gefiltert = typeof istFreiMonat === "function";
  const ganz = (verlauf && verlauf.summe) || {};
  if (!gefiltert) {
    return { rows: alle, ohneFreigabe: [], gefiltert: false,
      gesamt: alle.length, teilweise: false, summe: ganz };
  }
  const rows = []; const ohneFreigabe = [];
  for (const g of alle) {
    const monate = (g && g.monate) || [];
    if (monate.length && monate.every((m) => istFreiMonat(m))) rows.push(g);
    else ohneFreigabe.push((g && g.titel) || "");
  }
  return { rows, ohneFreigabe, gefiltert: true, gesamt: alle.length,
    teilweise: ohneFreigabe.length > 0,
    summe: ohneFreigabe.length ? verlaufSumme(rows) : ganz };
}

/** La ligne « Summe » du Verlauf, refaite sur les rangées retenues — même
 *  arithmétique et même ordre d'accumulation que `maVerlauf`. */
export function verlaufSumme(rows) {
  const s = (rows || []).reduce((a, g) => ({
    n: a.n + (+(g && g.n) || 0), netMin: a.netMin + (+(g && g.netMin) || 0),
    grund: a.grund + (+(g && g.grund) || 0),
    zuschlagSum: a.zuschlagSum + (+(g && g.zuschlagSum) || 0),
    brutto: a.brutto + (+(g && g.brutto) || 0),
    katStunden: rund2(a.katStunden + (+(g && g.katStunden) || 0)),
    katBetrag: rund2(a.katBetrag + (+(g && g.katBetrag) || 0)),
    abzuege: a.abzuege + (+(g && g.abzuege) || 0),
    auszahlung: a.auszahlung + (+(g && g.auszahlung) || 0), azkAuszahlung: rund2(a.azkAuszahlung + (+(g && g.azkAuszahlung) || 0)), vma: rund2(a.vma + (+(g && g.vma) || 0)),
  }), { n: 0, netMin: 0, grund: 0, zuschlagSum: 0, brutto: 0, katStunden: 0,
    katBetrag: 0, abzuege: 0, auszahlung: 0, azkAuszahlung: 0, vma: 0 }); if (!s.azkAuszahlung) delete s.azkAuszahlung; if (!s.vma) delete s.vma;   // paie A4
  s.abzuege = rund2(s.abzuege); s.auszahlung = rund2(s.auszahlung);
  return s;
}

/** CSV du Verlaufs d'un Mitarbeiter (Tag/Woche/Monat) — base d'export §24. */
// 05.09.2026 · DÉCISION 27 : `istFreiMonat` filtre les rangées et refait la
// ligne « Summe ». Sans elle, ce fichier est celui d'avant, à l'octet près.
export function csvVerlauf(verlauf, { istFreiMonat = null } = {}) {
  // « Le retour chariot et la formule passent dans le fichier comptable »
  // (02.09.2026, agents) : mêmes bords que le DATEV — le retour chariot
  // neutralisé, et un champ qui commence par « = » désamorcé.
  const esc = (x) => '"' + csvText(x).replace(/"/g, '""') + '"';
  // 11.08 : le CSV porte les MEMES deux montants que l'ecran — le Brutto et
  // ce qui reste apres retenues. Un export qui s'arrete au Brutto oblige le
  // Steuerberater a demander le reste par telephone.
  // n°225 : meme colonne AbwesenheitBezahlt que csvMonat (n°224), meme place —
  // sans elle, Grundlohn + Zuschlaege n'expliquait plus le Brutto d'une
  // periode qui porte des categories payees.
  // Décision 27 : le tri, le total refait, et la mention — mêmes règles que
  // le CSV du mois, écrites une seule fois (`freigabeVermerk`).
  const auswahl = verlaufFreigabeAuswahl(verlauf, istFreiMonat);
  const vmk = freigabeVermerk(auswahl);
  const fg = vmk ? ";" + esc(vmk) : "";
  const S = auswahl.summe; const miAn = auswahl.rows.some((g) => g && +g.mindest > 0); const miF = (x) => (miAn ? [rund2((x && x.mindest) || 0).toFixed(2)] : []); const miS = { mindest: auswahl.rows.reduce((s, g) => s + (+(g && g.mindest) || 0), 0) };   // R3.3 : la colonne du plancher, comme au CSV du mois
  const azkAn = auswahl.rows.some((g) => g && +g.azkAuszahlung), vmaAn = auswahl.rows.some((g) => g && +g.vma); const azkF = (x) => (azkAn ? [rund2(+(x && x.azkAuszahlung) || 0).toFixed(2)] : []), vmaF = (x) => (vmaAn ? [rund2(+(x && x.vma) || 0).toFixed(2)] : []); const geldS = { azkAuszahlung: auswahl.rows.reduce((t, g) => t + (+(g && g.azkAuszahlung) || 0), 0), vma: auswahl.rows.reduce((t, g) => t + (+(g && g.vma) || 0), 0), ausgleich: auswahl.rows.reduce((t, g) => t + (+(g && g.ausgleich) || 0), 0) }; const agAn = auswahl.rows.some((g) => g && +g.ausgleich), agF = (x) => (agAn ? [rund2(+(x && x.ausgleich) || 0).toFixed(2)] : []);   /* LOT K 5 : la colonne « AusgleichVormonat », comme au CSV du mois, seulement quand la période en porte */   /* paie A4 : AZK (dans le Brutto) et VMA (hors Brutto, dans l'Auszahlung) — colonnes seulement quand la période en porte, comme au CSV du mois */ let out = "Mitarbeiter;Zeitraum;Einsaetze;NettoStunden;Grundlohn;Zuschlaege;AbwesenheitBezahlt;" + (miAn ? MINDEST_SPALTE + ";" : "") + (azkAn ? AZK_SPALTE + ";" : "") + (agAn ? AUSGLEICH_SPALTE + ";" : "") + "Brutto;" + (vmaAn ? "VMA;" : "") + "Abzuege;Auszahlung"
    + (vmk ? ";" + FREIGABE_VERMERK_SPALTE : "") + "\n";
  for (const g of auswahl.rows) {
    out += [esc(verlauf.name), esc(g.titel), g.n, stundenDez(g).toFixed(2), rund2(g.grund).toFixed(2),
      rund2(g.zuschlagSum).toFixed(2), rund2(g.katBetrag || 0).toFixed(2), ...miF(g), ...azkF(g), ...agF(g),
      rund2(g.brutto).toFixed(2), ...vmaF(g),
      rund2(g.abzuege || 0).toFixed(2),
      rund2(g.auszahlung != null ? g.auszahlung : g.brutto).toFixed(2)].join(";") + fg + "\n";
  }
  out += [esc(verlauf.name), esc("Summe"), S.n, stundenDezSumme(auswahl.rows).toFixed(2),
    rund2(S.grund).toFixed(2), rund2(S.zuschlagSum).toFixed(2),
    rund2(S.katBetrag || 0).toFixed(2), ...miF(miS), ...azkF(geldS), ...agF(geldS),
    rund2(S.brutto).toFixed(2), ...vmaF(geldS),
    rund2(S.abzuege || 0).toFixed(2),
    rund2(S.auszahlung != null ? S.auszahlung : S.brutto).toFixed(2)].join(";") + fg + "\n";
  return csvDeutsch(out);   // E06-4 (Inhaber 28.10) : Dezimalkomma + CRLF
}

// ============================================================
//  22.10.2026 · ORDRE DE PROPRIETAIRE (15 h 05) — LE PLANCHER DE 8 H, PAR JOURNÉE.
//
//  L'arithmétique d'une journée vit dans `lib/lohn.js#mindestAufstockung`
//  (comme `vmaTagesSatz`) ; ICI vit le REGROUPEMENT par jour et la carte des
//  SONDERFAELLE — le réglage manuel que l'ordre exige (« on doit avoir un
//  reglage manuel pour manuellement parametrer les sonderfall »). La carte
//  (`state:lohnsonderfall`, porte `sonderfallRepository`, sonderfall.js) se
//  passe en argument ; sans argument, le drapeau de module posé par l'écran
//  répond — le MÊME motif que `setPausenregel` (lib/lohn.js) et
//  `setAusfallBezahltZuschlaege` (n°233) : tous les consommateurs qui n'ont
//  pas la carte en main lisent la même vérité, aucun lecteur ne diverge.
// ============================================================
let LOHN_SONDERFAELLE = null;
/** Posé par l'écran/le chargement quand `state:lohnsonderfall` est lu. */
export function setLohnSonderfaelle(karte) {
  LOHN_SONDERFAELLE = karte && typeof karte === "object" ? karte : null;
}
/** La clé d'un Sonderfall : l'identité de la paie (n°321, `namensSchluessel`)
 *  et le jour ISO — une seule fabrique, jamais recopiée. */
export const lohnSonderfallKey = (name, tagIso) => `${namensSchluessel(name)}|${String(tagIso || "").slice(0, 10)}`;
/** L'entrée Sonderfall d'un homme et d'un jour — `null` sans entrée. `karte`
 *  non passée (`undefined`) = le drapeau de module ; `null` explicite = « pas
 *  de carte », donc aucun Sonderfall. */
export function lohnSonderfall(name, tagIso, karte = undefined) {
  const k = karte === undefined ? LOHN_SONDERFAELLE : karte;
  if (!k || typeof k !== "object") return null;
  const e = k[lohnSonderfallKey(name, tagIso)];
  return e || null;
}
/** Le plancher d'un LOT de lignes de paie `[{ date, L }]` (celles d'UN homme,
 *  déjà filtrées par `zaehltMit`) : groupe par jour ISO, demande
 *  `mindestAufstockung` pour chaque journée, saute les Sonderfaelle. Rend
 *  `{ tage: [{tag, minuten, satz, eur}], minuten, eur, sonder }` — `eur`
 *  EXACT, l'arrondi tombe une fois sur la ligne du mois (n°230). */
export function mindestJeTag(rows, { name = "", sonderfaelle = undefined, sd = null } = {}) {   // LN-KONFORMITÄT : `sd` — der Stichtag `mindestAusAb` der Stammdaten (ohne sd : der Standard)
  const jeTag = {}; const gearbeitet = {}; const lmTag = {}; const krankRest = {};
  for (const r of rows || []) {
    const L = r && r.L; if (!L) continue;
    // `date` arrive en Date (la paie) ou déjà en jour ISO (le Nachweis) — les
    // deux formes légitimes, comme `tagIsoVon` (zeitbefund/leser.js).
    const roh = r.date instanceof Date ? isoDay(r.date) : String(r.date || "").slice(0, 10);
    const tag = /^\d{4}-\d{2}-\d{2}$/.test(roh) ? roh : ""; if (!tag) continue;
    (jeTag[tag] || (jeTag[tag] = [])).push({ netMin: +(L.netMin != null ? L.netMin : L.net) || 0, rate: +L.rate || 0 });   // R3.3 : `lohnVoll` rend `net` (les écrans du Lohn-Monat, du Verlauf et du PDF), `lohnEinsatz` `netMin`
    if (L.lmEntschieden === true || r.lmEntschieden === true) lmTag[tag] = true; if (r.krankRest === true || krankRestZeile(r, L.netMin != null ? L.netMin : L.net, L.ist === true)) krankRest[tag] = true;   // A6 1224 : krank gegangen, le reste de la Schicht est payé en Krank
    // rmh0 (Proprietaire 09.11.2026) : à partir de MINDEST_V2_AB, seul un jour TRAVAILLÉ
    // ouvre le plancher — une ligne qui n'est ni Ausfall ni à 0 minute.
    if (!mindestZeileIstAusfall(r) && (+(L.netMin != null ? L.netMin : L.net) || 0) > 0
        && (!MINDEST_NUR_BAUSTELLE || !mindestZeileIstBuero(r))) gearbeitet[tag] = true;   // j1r1 : seule une Schicht de CHANTIER ouvre le plancher
  }
  const tage = []; let minuten = 0, eur = 0, sonder = 0;
  const minijob = mindestOhneMinijob() && mindestIstMinijob(sd, name);   // T47 d) : AN (lohn:minijob_baustelle_mindest), le Minijob de chantier a le plancher ; AUS, la garde j1r1 d'aujourd'hui (contrat geringfügig sans plancher)
  for (const tag of Object.keys(jeTag).sort()) {
    // Le plancher est DATÉ (MINDEST_PFLICHT_AB) : une journée d'avant l'ordre
    // garde la paie d'avant — un mois déjà payé ne se réécrit pas.
    if (tag < MINDEST_PFLICHT_AB) continue;
    const v2 = tag >= MINDEST_V2_AB;   // rmh0 : la décision du 09.11 remplace LN-KONFORMITÄT (mindestAusAb) à partir de ce jour
    if (!v2 && lnAbgleichGilt(sd, "mindestAusAb", tag)) continue;   // 05.11.2026 · LN-KONFORMITÄT : die Lohnnachweise kennen keinen 8-h-Boden (2-h-Schichten mit 2 h bezahlt) — ab sd.mindestAusAb (Standard 01.09.2026) aus
    if (v2 && !gearbeitet[tag]) continue;   // Ausfall seul, absence, Urlaub, Krank : rien
    if (v2 && minijob) continue; if (krankRest[tag]) continue;   // A6 1224 : pas d'Aufstockung en plus du reste en Krank
    if (v2 && LOHN_MANAGER_IST_VOR_BODEN && lmTag[tag]) continue;   // rmh0 L2 : le Lohn-Manager a tranché ce jour — sa valeur est finale, même sous 8 h
    { const sfN = lohnSonderfallName(sd, name); if (sfN != null && lohnSonderfall(sfN, tag, sonderfaelle)) { sonder += 1; continue; } }   // M3.w13b · lohn:gruppe_maid_1122 : AUS ou nom non partagé = `name` ; AN et nom partagé, « #<maId> » de la fiche de la ligne (null : la ligne sans fiche)
    const a = mindestAufstockung(jeTag[tag], { mindestMin: lohnEinstellungWert("mindest.tagMinuten", tag, MINDEST_TAG_MINUTEN) });   // P1 P49 · A14 : le plancher réglé « gültig ab » au jour ; AUS = 480
    if (!a) continue;
    tage.push({ tag, ...a });
    minuten += a.minuten; eur += a.eur;
  }
  return { tage, minuten, eur, sonder };
}

// ============================================================
//  22.10.2026 · A17, EXIGENCE (2) — « TOUS LES COÛTS REMONTENT » :
//  LE COÛT SALARIAL PAR BAUSTELLE ET PÉRIODE, DEPUIS LE CALCUL CENTRAL.
//
//  Règle de Proprietaire (CONSIGNES-SIM5.md §0 bis, 21 h 12) : « la somme des
//  coûts par Baustelle = la somme des paies + frais sur la période » — le
//  banc de rapprochement du lot A doit LIRE ce chiffre, pas le recalculer.
//  Cette fonction est donc UNE PROJECTION de `berechneLohnMonat` : les MÊMES
//  arbitres (`zaehltMit`, `lohnEinsatz` — donc la carte des Zeitbefunde et
//  les heures CONSTATÉES, n°275 —, `mindestJeTag`, `kategorienLohn`), le
//  même euro par Einsatz, GROUPÉ par `e.baustelle` au lieu de l'être par
//  homme. Aucun second calcul : si la paie change, ce chiffre change avec
//  elle, par construction.
//
//  CE QUI N'A PAS DE CHANTIER NE DISPARAÎT PAS ET N'EST PAS RÉPARTI EN
//  SILENCE : les absences payées (kategorien, décision 29/n°277 — une
//  absence n'a pas de Baustelle) et le plancher 8 h (volet 4 : l'Aufstockung
//  n'est PAS attribuée par chantier tant que Proprietaire n'a pas tranché)
//  sortent dans des SEAUX NOMMÉS (`ohneBaustelle`), et `summe.gesamt` =
//  Σ Baustellen + seaux — le rapprochement se ferme sans trou ni doublon.
//
//  L'ARRONDI suit le n°230 : les euros par Einsatz s'accumulent EXACTS,
//  chaque ligne PUBLIÉE (un chantier, un seau) passe UNE fois par
//  `geldLinie` — exactement la discipline de la ligne de paie d'un homme.
//
//  `kategorienJeMa` : la coupe du mois de l'appelant (même contrat que
//  `berechneLohnMonat`) ; une journée datée HORS période est écartée ici,
//  pour qu'une période d'un mois dans une coupe plus large ne compte pas
//  l'absence d'un autre mois.
// ============================================================
export function lohnkostenJeBaustelle({ einsaetze = [], sd, konfig = null, ist = {}, befund = null,
  vonMonat = null, bisMonat = null, statusMap = null, kategorienJeMa = null, sonderfaelle = undefined } = {}) {
  const K = normLohnKonfig(konfig);
  const karte = karteOder(befund, { ist });
  const inPeriode = (m) => (!vonMonat || m >= vonMonat) && (!bisMonat || m <= bisMonat);
  const baustellen = {};
  const jeMann = {}; const teile = {}; const teil = (u, linie, b, eur) => { const t = teile[u] || (teile[u] = { linie, t: {} }); t.t[b] = (t.t[b] || 0) + eur; }; // clé mois + n°321 (namensSchluessel) → { name, rows } pour le plancher — par MOIS, comme la paie · B : l'euro EXACT de chaque ligne de paie, par chantier
  for (const e of einsaetze) {
    if (!e || !e.date) continue;
    if (!inPeriode(monthKey(e.date))) continue;
    if (!zaehltMit(e, K, statusMap)) continue;
    if (konstatOffen(e, karte.istFuer(e), e.date)) continue; const L = lohnEinsatz(sd, K, e, karte.istFuer(e));   // D2
    const b = String(e.baustelle == null ? "" : e.baustelle).trim() || "(ohne Baustelle)"; const k = monthKey(e.date) + "|" + namensSchluessel(e.name);
    const g = baustellen[b] || (baustellen[b] = { baustelle: b, count: 0, minuten: 0, grund: 0, zuschlagSum: 0, zuschlaege: {}, gesamt: 0 });
    g.count += 1; g.minuten += L.netMin; g.grund += L.grund; g.zuschlagSum += L.zuschlaege.sum; teil(k + "|G", null, b, L.grund);
    for (const z of L.zuschlaege.list || []) {
      const zz = g.zuschlaege[z.name] || (g.zuschlaege[z.name] = { name: z.name, lohnart: z.lohnart, h: 0, eur: 0 });
      if (zz.lohnart == null && z.lohnart != null) zz.lohnart = z.lohnart;
      zz.h += z.h; zz.eur += z.eur; teil(k + "|Z|" + z.name, z.name, b, z.eur);
    }
    // la clé `k` (mois + homme) est posée avec le chantier, plus haut
    const A = jeMann[k] || (jeMann[k] = { name: e.name, rows: [] });
    A.rows.push({ ...e, L });
  }
  // le seau du plancher — par homme, la MÊME porte datée que la paie
  let mindest = 0, mindestMin = 0, mindestTage = 0;
  for (const A of Object.values(jeMann)) {
    const mi = mindestJeTag(A.rows, { name: A.name, sonderfaelle, sd });
    if (mi.tage.length) { mindest += geldLinie(mi.eur); mindestMin += mi.minuten; mindestTage += mi.tage.length; }
  }
  // le seau des absences payées — la MÊME porte (lohnStamm + kategorienLohn)
  let kategorien = 0, kategorienStunden = 0;
  if (kategorienJeMa instanceof Map) {
    const imZeitraum = (x) => !x.datum || inPeriode(String(x.datum).slice(0, 7));
    for (const [name, kats] of kategorienJeMa) {
      const st = lohnStamm(sd || {}, name);
      const kl = kategorienLohn((st && st.sd) || sd, (st && st.ma) || { name }, (kats || []).filter((x) => x && imZeitraum(x)));
      kategorien += geldLinie(kl.betrag); kategorienStunden += kl.stunden;
    }
  }
  let summeBaustellen = 0; const cent = {}; for (const { linie, t } of Object.values(teile)) { const bs = Object.keys(t).sort(); const ex = bs.reduce((s, x) => s + t[x], 0); const tot = Math.round(geldLinie(ex) * 100); const sh = bs.map((x) => (ex ? tot * t[x] / ex : 0)); const fl = sh.map(Math.floor); let rest = tot - fl.reduce((s, x) => s + x, 0); bs.map((x, i) => i).sort((i, j) => (sh[j] - fl[j]) - (sh[i] - fl[i]) || i - j).forEach((i) => { if (rest > 0) { fl[i] += 1; rest -= 1; } }); bs.forEach((x, i) => { const c = cent[x] || (cent[x] = { G: 0, Z: {} }); if (linie == null) c.G += fl[i]; else c.Z[linie] = (c.Z[linie] || 0) + fl[i]; }); }   // B, 26.10.2026 : la PAIE arrondit (homme × mois × Lohnart, n°230), le chantier RÉPARTIT ses centimes au prorata exact, plus forts restes — Σ chantiers = Σ bulletins
  for (const g of Object.values(baustellen)) { const c = cent[g.baustelle] || { G: 0, Z: {} };
    for (const z of Object.values(g.zuschlaege)) z.eur = geldLinie((c.Z[z.name] || 0) / 100);
    g.grund = geldLinie(c.G / 100);
    g.zuschlagSum = geldLinie(Object.values(g.zuschlaege).reduce((s, z) => s + z.eur, 0));
    g.gesamt = geldLinie(g.grund + g.zuschlagSum);
    summeBaustellen += g.gesamt;
  }
  const ohneBaustelle = { mindest: geldLinie(mindest), mindestMin, mindestTage,
    kategorien: geldLinie(kategorien), kategorienStunden };
  return { vonMonat, bisMonat, baustellen, ohneBaustelle,
    summe: { baustellen: geldLinie(summeBaustellen),
      gesamt: geldLinie(summeBaustellen + ohneBaustelle.mindest + ohneBaustelle.kategorien) } };
}

// ============================================================
//  A — 26.10.2026 · AUDIT LOHN : LE PLANCHER 8 H DANS LES EUROS DE `buildGeld`.
//
//  Statistik (et son export DATEV-Lohn) et GF-Cockpit additionnent les
//  `lohnBy` d'Einsatz de `lib/geld.js#buildGeld`. L'Aufstockung n'a pas
//  d'Einsatz : c'est une ligne par homme et par JOUR (`mindestJeTag`). Elle
//  n'arrivait donc jamais à ces écrans — mesuré 111,52 € dans le monde de
//  démo, 1 339,79 € dans le monde mis à l'échelle.
//
//  Ce lecteur relit les minutes et le taux que `buildGeld` a déjà calculés
//  (une seule paie, aucun second moteur), par homme et par MOIS comme la
//  paie, à travers la MÊME porte datée et la MÊME carte des Sonderfaelle.
//  `imZeitraum(date)` filtre sur le jour de l'Aufstockung. Le chantier n'en
//  reçoit rien : l'attribution reste la décision ouverte du volet 4 (seau
//  `ohneBaustelle.mindest` de `lohnkostenJeBaustelle`).
// ============================================================
export function mindestAusGeld(G, { imZeitraum = null, sonderfaelle = undefined, sd = null } = {}) {   // AUDIT m7 (ECR-4) : `sd` — le Stichtag `sd.mindestAusAb` de la paie, lu ici aussi (repli : G.sd)
  const jeMannMonat = {};
  for (const e of (G && G.all) || []) {
    if (!e || !e.date || !G.rateBy || !(e.id in G.rateBy)) continue;
    const k = monthKey(e.date) + "|" + namensSchluessel(e.name);
    const A = jeMannMonat[k] || (jeMannMonat[k] = { name: e.name, rows: [] });
    A.rows.push({ date: e.date, e, lmEntschieden: !!(G.lohnEntschieden && G.lohnEntschieden.has(e.id)), L: { netMin: +G.netBy[e.id] || 0, rate: +G.rateBy[e.id] || 0 } });   // L12 (M1.ba-03b) : l'Einsatz voyage — `mindestZeileIstBuero` / `mindestZeileIstAusfall` lisent `r.e.funktion` / `r.e.status`, comme la paie
  }
  const jeName = {}; let summe = 0;
  for (const A of Object.values(jeMannMonat)) {
    const mi = mindestJeTag(A.rows, { name: A.name, sonderfaelle, sd: sd || (G && G.sd) || null });
    const tage = imZeitraum ? mi.tage.filter((t) => imZeitraum(new Date(t.tag + "T00:00:00"))) : mi.tage;
    if (!tage.length) continue;
    const eur = geldLinie(tage.reduce((s, t) => s + t.eur, 0));
    jeName[A.name] = geldLinie((jeName[A.name] || 0) + eur);
    summe += eur;
  }
  return { summe: geldLinie(summe), jeName };
}

// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 2 — « 0 h bei 9 897,60 € ».
//  Combien de Schichten du mois attendent leur constat de Durchführung (D2) :
//  passées, confirmées, sans constat et sans Ist-Zeit, donc non payées tant
//  que ce n'est pas tranché. La MÊME porte que la paie (`zaehltMit`, la carte
//  des Ist-Zeiten, `konstatOffen`) : le Prüfassistent dit le nombre que la
//  paie a retenu, il ne le recompte pas autrement.
// ============================================================
export function konstatOffenImMonat({ einsaetze = [], konfig = null, ist = {}, befund = null, monat = null, statusMap = null } = {}) {
  const K = normLohnKonfig(konfig);
  const karte = karteOder(befund, { ist });
  let n = 0;
  for (const e of einsaetze || []) {
    if (!e || !e.date) continue;
    if (monat && monthKey(e.date) !== monat) continue;
    if (!zaehltMit(e, K, statusMap)) continue;
    if (konstatOffen(e, karte.istFuer(e), e.date)) n += 1;
  }
  return n;
}

// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 3 — « Einsätze 0 bei ALLEN
//  MA », sans un mot. Deux comptes pour le Prüfassistent : les Schichten du
//  mois que la porte de confirmation tient dehors (`unbestaetigt`, posé par
//  lib/woche.js — on ne rejuge pas), et les confirmations d'une semaine dont
//  le nom n'est porté par AUCUN Einsatz du plan (renommage, saisie hors app) :
//  la trace qui mène à la cause. Une clef présente dans `conf` ET `conf2`
//  compte une fois.
// ============================================================
export function fremdeBestaetigungenJeWoche(weeks = [], einsaetze = [], conf = {}, conf2 = {}) {
  const namen = (weeks || []).map(() => new Set());
  for (const e of einsaetze || []) if (e && namen[e.wi]) namen[e.wi].add(namensSchluessel(e.name));
  //  HF 19.11 (homonym-lesen, PAIE — M3) : sous A22, une entrée neuve vit sous « <tag>_<maId> » avec le nom
  //  inscrit dedans. Elle n'est pas « fremd » si cette maId, ou ce nom, porte un Einsatz de la semaine.
  //  AUS : la partie nom de la clé seule, comme hier.
  const a22 = a22LesenAn();
  const ids = a22 ? (weeks || []).map(() => new Set()) : null;
  if (a22) for (const e of einsaetze || []) if (e && ids[e.wi] && e.maId) { ids[e.wi].add(String(e.maId).trim()); ids[e.wi].add(namensSchluessel(e.maId)); }
  const eigen = (wi, k, rest) => {
    if (namen[wi].has(rest)) return true;
    if (!a22) return false;
    if (ids[wi].has(rest)) return true;
    const ev = (conf2 || {})[k];
    return !!(ev && typeof ev === "object" && ev.name && namen[wi].has(namensSchluessel(ev.name)));
  };
  const schluessel = [...new Set([...Object.keys(conf || {}), ...Object.keys(conf2 || {})])];
  return (weeks || []).map((w, wi) => {
    const vor = `${(w && w.tag) || ""}_`;
    if (vor === "_") return 0;
    return schluessel.filter((k) => k.startsWith(vor) && !eigen(wi, k, k.slice(vor.length))).length;
  });
}
export function bestaetigungsStandImMonat({ einsaetze = [], monat, fremdJeWoche = [], konfig = null, statusMap = null } = {}) {   // DÉFAUT 1 : `abweichung` = au planning bestätigt, à la paie non (zweiRichterAbweichung)
  const im = (einsaetze || []).filter((e) => e && e.date && monthKey(e.date) === monat);
  const wochen = new Set(im.map((e) => e.wi));
  let fremd = 0;
  for (const wi of wochen) fremd += +(fremdJeWoche || [])[wi] || 0;
  const K = konfig ? normLohnKonfig(konfig) : null; return { unbestaetigt: im.filter((e) => e.unbestaetigt).length, fremd, ...(K ? { abweichung: im.filter((e) => zweiRichterAbweichung(e, K, statusMap)).length } : {}) };
}

// ============================================================
//  30.10.2026 · W2-e LOHN-MONATSENDE, AUDIT 15-M6 — LES SCHICHTEN QUI
//  ATTENDENT LEUR CONSTAT, PAR HOMME. `konstatOffenImMonat` dit le total au
//  Prüfassistent ; la ligne de l'homme ne disait rien, et sa somme était plus
//  basse sans un mot. Même porte (`zaehltMit`, la carte des Ist-Zeiten,
//  `konstatOffen`), même clé que la paie (`namensSchluessel`) : la somme des
//  valeurs EST le nombre du Prüfassistent. Rend `{ [namensSchluessel]: n }`.
// ============================================================
export function konstatOffenJeName({ einsaetze = [], konfig = null, ist = {}, befund = null, monat = null, statusMap = null } = {}) {
  const K = normLohnKonfig(konfig);
  const karte = karteOder(befund, { ist });
  const je = {};
  for (const e of einsaetze || []) {
    if (!e || !e.date) continue;
    if (monat && monthKey(e.date) !== monat) continue;
    if (!zaehltMit(e, K, statusMap)) continue;
    if (!konstatOffen(e, karte.istFuer(e), e.date)) continue;
    const k = namensSchluessel(e.name);
    je[k] = (je[k] || 0) + 1;
  }
  return je;
}

// ============================================================
//  rmh0 (Proprietaire, 09.11.2026) — « MINIMUM 8 H PAR JOUR TRAVAILLÉ ».
//  Le plancher du 22.10 (mindestAufstockung, Lohnart 1006, minutes réelles
//  intactes) avait été ÉTEINT par LN-KONFORMITÄT (mindestAusAb, 05.11 : « les
//  Nachweise payent 2-h-Schichten mit 2 h »). Proprietaire le rallume à partir du
//  jour du déploiement : MINDEST_V2_AB. Avant ce jour, RIEN ne change (la paie
//  de septembre, octobre et du début de novembre reste à l'octet). Le 01.11
//  est une question posée à Proprietaire : si oui, cette constante change, rien
//  d'autre.
//  Jour TRAVAILLÉ = au moins une ligne payée qui n'est pas un Ausfall
//  (« Ausfallschicht bezahlt » se paie à sa propre règle et ne déclenche pas
//  le plancher — c'est le contraire du choix du 22.10, tranché par A le 09.11).
//  Urlaub, Krank et absences ne sont pas des lignes : rien.
// ============================================================
export const MINDEST_V2_AB = "2026-11-09"; /** audit 10.11 Lohn B1 — la ligne que `mindestJeTag` doit recevoir partout : l'Einsatz ENTIER (statut → Ausfall, fonction → Büro 999) + sa paie `L` + le décompte du Lohn-Manager (rmh0 L2), comme le Lohn-Monat. Le Verlauf, le Monats-Detail et la Lohnabrechnung legacy passaient `{ date, L }` et `sd` manquait (Minijob) : ils ajoutaient le plancher là où le Lohn-Monat et le DATEV ne l'ajoutent pas. */ export const mindestZeile = (e, L, istRec) => ({ ...e, L, ...(istRec !== undefined && istEinsatz(e, istRec).abrechnung ? { lmEntschieden: true } : {}) });
/** Une ligne de paie d'Ausfall (statut du plan ou de la ligne). */
export function mindestZeileIstAusfall(r) {
  if (r && (r.ausfall === true || (r.L && (r.L.ausfall === true || r.L.ausfallBezahlt === true)))) return true;   // la ligne du Nachweis le dit en drapeau · audit 10.11 Lohn B1 : `lohnEinsatz` pose `ausfallBezahlt`
  const st = String((r && (r.status || (r.e && r.e.status) || (r.L && r.L.status))) || "").toLowerCase();
  return st.startsWith("ausfall");
}
// rmh0 L2 (choix provisoire de A, dit à Proprietaire, 09.11.2026) — L'IST DU
// LOHN-MANAGER L'EMPORTE SUR LE PLANCHER. Un jour dont une ligne porte un
// décompte du Lohn-Manager (istEinsatz → abrechnung : la case state:ist de
// l'Einsatz, « dernière saisie gagne ») ne reçoit PAS d'Aufstockung : 6 h
// saisies → 6 h payées. Basculer (le plancher par-dessus le décompte) =
// passer cette constante à false, rien d'autre.
export const LOHN_MANAGER_IST_VOR_BODEN = true;

// j1r1 (A, 09.11.2026, mesuré sur les 117 Nachweise réels de Proprietaire, pseudonymisés) — DEUX GARDES.
//  ① Les jours BÜRO (code de fonction 999) : 1 089 lignes de 2 h payées 2 h ; les relever à 8 h ferait
//    ≈ 29 k€ sur sept.–oct. — ce n'est pas l'intention (« un MA qui a travaillé sur une Schicht »).
//    Le plancher ne s'ouvre qu'avec au moins une Schicht de CHANTIER (code ≠ 999) ce jour-là ; une fois
//    ouvert, il porte le jour entier (Büro 2 h + chantier 4 h → 8 h).
//  ② MINIJOB (geringfügig) : le plancher pourrait faire dépasser 603 € ; les fichiers paient les GF à
//    36/40 h exactement. Pas de plancher pour un contrat geringfügig tant que Proprietaire n'a pas tranché.
export const MINDEST_NUR_BAUSTELLE = true;
export const MINDEST_OHNE_MINIJOB = true;
/** T47 d) (propriétaire 12.11 13:00Z) : la garde Minijob ne vaut que sous AUS de `lohn:minijob_baustelle_mindest` (minijobMindest.js). */
export const mindestOhneMinijob = () => MINDEST_OHNE_MINIJOB && !minijobBaustelleMindest();
export const MINDEST_BUERO_CODE = "999";
/** Une ligne de Büro (code de fonction 999), lue du plan, de la ligne ou du Nachweis. */
export function mindestZeileIstBuero(r) {
  if (r && (r.buero === true || (r.L && r.L.buero === true))) return true;   // la ligne du Nachweis le dit en drapeau
  const fn = String((r && (r.code || r.funktion || (r.e && r.e.funktion) || (r.L && r.L.code))) || "").trim();
  return fn.slice(0, 3) === MINDEST_BUERO_CODE && !/^\d{4}/.test(fn);
}
/** Le contrat de l'homme est-il geringfügig ? (Stammdaten ; sans fiche : non.) */
export function mindestIstMinijob(sd, name) {
  if (!sd || !name) return false;
  let st; try { st = lohnStamm(sd, name); } catch { st = null; }
  const v = String((st && st.ma && st.ma.vertrag) || "");
  return /^geringfuegig/.test(v);
}
import { krankRestZeile } from "../../lib/krankTagAntwort1224.js"; import { berlinTag } from "../../lib/dates.js";   // M9 L4 (30.11) : en fin de fichier, pour ne décaler aucune ligne citée (abgelehntMitIst, l.501)
