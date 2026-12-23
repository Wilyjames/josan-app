// ============================================================
//  CLAUSES 416 ET 419 (07.10.2026) . LA CONSOMMATION ESTIMEE DE LA SEMAINE,
//  ET CE QUI S EN DEFALQUE.
//
//  « on doit egalement avoir une estimation de la consommation de chaque
//  mitarbeiter par semaine et par jour en fonction du wochenplan [...] les
//  decaissement fais par rapport a un schicht journalier doit defalquer sur
//  l estimation de la semaine [...] si le motif est autre que son planning
//  ( comme material abholung usw....) il est compté a part » (Proprietaire, CEO).
//
//  Les cinq reponses (419) : ① trajets du plan fois vehicule attribue,
//  sinon la moyenne de la flotte, et l estimation le dit ; ② la Schicht du
//  jour proposee, le Mitarbeiter confirme ; ③ liste fermee plus
//  « Sonstiges » avec texte ; ④ alerte au dela d un seuil reglable (defaut
//  20 %), et ligne du Pruefassistent, rien n est bloque ; ⑤ une table par
//  semaine dans le profil Kraftstoff, et la ligne du Mitarbeiter sur son
//  profil.
//
//  CE FICHIER EST PUR : ni horloge, ni magasin, ni reseau. Il lit les juges
//  qui existent deja et n en ecrit pas un second :
//   . le plan            : `weekEinsaetze` (lib/woche.js), la colonne
//                          « mit Auto » dit qui conduit, `schichtWaehlbar`
//                          dit quelle Schicht declenche des frais ;
//   . la distance        : `planungsDistanz` (einsatzsteuerung), jamais 0
//                          muet, « nicht berechnet » quand la matrice ne sait
//                          pas ;
//   . le lit du soir     : `maUnterkunftAm` (unterkunft), le depart suit le
//                          lit comme dans le repere du Wochenplan ;
//   . le vehicule        : la liste du Fuhrpark (`listeFuerAnfrage`), son
//                          `mitarbeiterId` et son Verbrauch deja resolu ;
//   . l argent           : `istGenehmigt` et `betragDerAnfrage`.
// ============================================================
import { weekEinsaetzeGemerkt as weekEinsaetze } from "../../lib/weekEinsaetzeCache.js";   // 23.12 : la semaine lue une fois, pas une fois par demande
import { dayDate, berlinTag } from "../../lib/dates.js";
import { clean, gleicherName, euro } from "../../lib/format.js"; import { VERBRAUCH_SCHWELLE_STANDARD } from "./schwelle.js";
import { planungsDistanz, MATRIX_ART, DISTANZ_GRUND } from "../einsatzsteuerung/logic.js";
import { maUnterkunftAm } from "../unterkunft/logic.js";
import { ficheDesEinsatzes } from "../maHeute/nurIch1219.js";   // I156 (ma:sicht_nur_ich_1219, AUS : la règle d'avant, id ou nom)
import { istGenehmigt, betragDerAnfrage, schichtKoordinaten, schichtWaehlbar, betragVorschlag } from "./logic.js";

/** D ou vient la consommation d une estimation. `keine` : rien ne la dit. */
export const VERBRAUCH_QUELLE = Object.freeze({ FAHRZEUG: "fahrzeug", FLOTTE: "flotte", KEINE: "keine" });

/** Les mots que l ecran passe a `tt`. Une estimation ne s ecrit jamais 0
 *  quand elle ne sait pas : elle dit pourquoi. */
export const SCHAETZ_WORT = Object.freeze({
  flotte: "Flottendurchschnitt",
  fahrzeug: "Fahrzeug",
  nichtBerechnet: "nicht berechnet",
  adresseFehlt: "Adresse fehlt",
  keinVerbrauch: "kein Verbrauch bekannt",
  preisFehlt: "Kraftstoffpreis fehlt",
});

/** Le seuil d alerte par defaut (reponse ④, « défaut 20 % »). */
export { VERBRAUCH_SCHWELLE_STANDARD };

// ------------------------------------------------------------
//  ③ LES MOTIFS HORS PLANNING : une liste fermee. « Sonstiges » exige un
//  mot. L id est ce qui se range ; le mot est ce qui se lit (et se traduit).
// ------------------------------------------------------------
export const FAHRT_MOTIVE = Object.freeze([
  Object.freeze({ id: "materialabholung", wort: "Materialabholung", textPflicht: false }),
  Object.freeze({ id: "werkstatt", wort: "Werkstatt", textPflicht: false }),
  Object.freeze({ id: "buero", wort: "Fahrt für das Büro", textPflicht: false }),
  Object.freeze({ id: "sonstiges", wort: "Sonstiges", textPflicht: true }),
]);
const MOTIV_IDS = new Set(FAHRT_MOTIVE.map((m) => m.id));

export const motivInfo = (id) => FAHRT_MOTIVE.find((m) => m.id === id) || null;

/** Le motif d une demande. Une demande ecrite AVANT la liste fermee n a pas
 *  de `motiv` : son texte libre commencant par « Material » se lit
 *  Materialabholung (c etait le bouton d avant), tout autre texte se lit
 *  Sonstiges. Une demande liee a une Schicht n a pas de motif hors planning. */
export function motivDerAnfrage(a) {
  if (!a || !a.besonderheit) return null;
  if (MOTIV_IDS.has(a.motiv)) return a.motiv;
  return clean(a.besonderheitGrund).toLowerCase().startsWith("material") ? "materialabholung" : "sonstiges";
}

/** La porte du motif, pour l ecran ET le magasin. `null` = valide, sinon le
 *  motif du refus (allemand, passe a `tt` au rendu). Un motif absent est
 *  tolere (demande ancienne, rejeu) : le doute ne refuse pas. */
export function motivFehler({ besonderheit, motiv, besonderheitGrund } = {}) {
  if (!besonderheit) return null;
  // Sans motif : la regle d avant (`schrittFehler` exige deja le Grund a
  // l ecran) ; la porte ne refuse pas ce qu elle ne refusait pas hier.
  if (motiv == null || motiv === "") return null;
  if (!MOTIV_IDS.has(motiv)) return "Unbekannter Grund — bitte aus der Liste wählen";
  if (motivInfo(motiv).textPflicht && !clean(besonderheitGrund)) return "Sonstiges: ein Wort zum Grund ist Pflicht";
  return null;
}

// ------------------------------------------------------------
//  ② LA SCHICHT DU JOUR. Parmi les Schichten proposees a la demande
//  (`useMeineSchichten`), celle d aujourd hui ; une confirmee d abord. Le
//  Mitarbeiter confirme, rien ne se choisit a sa place.
// ------------------------------------------------------------
// ------------------------------------------------------------
//  BUGS-947 · periodenKey / isoDay (16.10.2026) — LE JOUR D UN INSTANT SE LIT
//  A BERLIN, PAS SUR LA MACHINE.
//
//  LA RACINE N EST PAS ICI. `lib/dates.js#isoDay` lit `getFullYear`/
//  `getMonth`/`getDate`, donc l horloge DU POSTE : un jour du plan, stocke a
//  minuit UTC, se relit comme la VEILLE a l ouest de Greenwich. Mesure, sous
//  TZ=America/Los_Angeles : `isoDay(dayDate("2026-08-31", 0))` rend
//  « 2026-08-30 ». Le correctif d un seul mot vit dans `lib/dates.js`, qui
//  n est pas dans le perimetre de ce lot — il est route a la coordination.
//
//  CE QUI EST FAIT ICI : les lectures de CE module nomment Europe/Berlin
//  (`berlinTag`, deja exporte par `lib/dates.js`), de sorte que les jours du
//  plan et les clefs de periode de ce module disent tous la meme chose sous
//  n importe quel fuseau. C est ce qui rend vert, sous les trois fuseaux, le
//  banc `w416-verbrauch-schaetzung` (« le depart suit le lit du soir ») —
//  rouge sur la base sous Los Angeles — et les cinq clauses de
//  `agenten-bauE-kachel-beleg-fehlt`.
// ------------------------------------------------------------
export function schichtDesTages(schichten = [], heuteIsoTag = "") {
  const h = String(heuteIsoTag || "").slice(0, 10);
  if (!h) return null;
  const heute = (schichten || []).filter((s) => s && berlinTag(s.datum instanceof Date ? s.datum : new Date(s.datum)) === h);
  if (!heute.length) return null;
  return heute.find((s) => s.bestaetigt) || heute[0];
}

// ------------------------------------------------------------
//  ① LE VEHICULE ET SA CONSOMMATION
// ------------------------------------------------------------
const r1 = (x) => Math.round(x * 10) / 10;
const r2 = (x) => Math.round(x * 100) / 100;

/** La moyenne de la flotte (l/100 km) sur les vehicules qui en disent une.
 *  `null` quand la flotte est vide : on n invente pas un chiffre. */
export function flottenDurchschnitt(fahrzeuge = []) {
  const werte = (fahrzeuge || []).map((f) => f && +f.verbrauch).filter((v) => v > 0);
  if (!werte.length) return null;
  return r2(werte.reduce((s, v) => s + v, 0) / werte.length);
}

/** La consommation d un Mitarbeiter : le vehicule que le Fuhrpark lui
 *  attribue, sinon la moyenne de la flotte, et la source le dit. */
export function verbrauchDesMitarbeiters(fahrzeuge = [], maId = "") {
  const fz = maId ? (fahrzeuge || []).find((f) => f && f.mitarbeiterId === maId && +f.verbrauch > 0) : null;
  if (fz) return { l100: +fz.verbrauch, quelle: VERBRAUCH_QUELLE.FAHRZEUG, fahrzeug: fz.kennzeichen || fz.name || fz.id };
  const fl = flottenDurchschnitt(fahrzeuge);
  if (fl != null) return { l100: fl, quelle: VERBRAUCH_QUELLE.FLOTTE, fahrzeug: null };
  return { l100: null, quelle: VERBRAUCH_QUELLE.KEINE, fahrzeug: null };
}

// ------------------------------------------------------------
//  ① LES TRAJETS DU PLAN, un par Schicht conduite. Aller et retour, depuis
//  le lit du soir quand il y en a un, sinon depuis le domicile.
// ------------------------------------------------------------
/** `mitarbeiter` : la liste des Stammdaten ({ id, name, start }).
 *  `unterkuenfte` : la liste du module Unterkunft, ou `null` si non lue. */
export function planFahrten({ week, mitarbeiter = [], unterkuenfte = null } = {}) {
  if (!week) return [];
  const out = [];
  for (const e of weekEinsaetze(week)) {
    if (!e || !e.auto || !schichtWaehlbar(e)) continue;
    const m = ficheDesEinsatzes(mitarbeiter, e);
    const datum = dayDate(week.monday, e.tag);
    const datumIso = datum ? berlinTag(datum) : "";
    const b = (week.blocks || [])[e.block] || {};
    const bett = Array.isArray(unterkuenfte) && datumIso
      ? maUnterkunftAm(unterkuenfte, (m && m.id) || e.name, datumIso) : null;
    const lit = bett && clean(bett.unterkunft && bett.unterkunft.adresse);
    out.push({
      schichtId: e.id, weekTag: week.tag, tag: e.tag, datumIso,
      maId: (m && m.id) || e.maId || "", name: (m && m.name) || e.name,
      baustelle: e.baustelle, nach: clean(b.addr),
      von: lit || clean(m && m.start), vonQuelle: lit ? "unterkunft" : "wohnort",
    });
  }
  return out;
}

/** Un trajet chiffre : km aller et retour, litres, euros. Ce qui manque
 *  reste `null` AVEC son motif.
 *
 *  ORDRE DE PROPRIETAIRE (24.10, suite) : la Weg-Toleranz du Vorschlag s'applique
 *  AUSSI à l'estimation — même fabricant (`betragVorschlag`), même règle lue
 *  (`verbrauchRegeln().wegToleranzProzent`, portée par l'appelant), jamais un
 *  second chiffre. Ainsi l'écart mesuré par l'alarme (ausgezahlt ↔ Schätzung)
 *  redevient ce qu'il était à tolérance égale. Les LITRES restent physiques
 *  (km réels × l/100) : la tolérance majore l'argent du trajet, pas le moteur. */
export function fahrtSchaetzen(fahrt, { matrix = {}, verbrauch = null, preisEurL = null, wegToleranzProzent = 0 } = {}) {
  const d = planungsDistanz(matrix, { art: MATRIX_ART.MA_BAU, von: fahrt && fahrt.von, nach: fahrt && fahrt.nach });
  if (d.km == null) {
    const grund = d.grund === DISTANZ_GRUND.ADRESSE_FEHLT || !clean(fahrt && fahrt.von) || !clean(fahrt && fahrt.nach)
      ? SCHAETZ_WORT.adresseFehlt : SCHAETZ_WORT.nichtBerechnet;
    return { ...fahrt, km: null, liter: null, eur: null, grund };
  }
  const km = r1(d.km * 2);
  const l100 = verbrauch && verbrauch.l100;
  if (!(l100 > 0)) return { ...fahrt, km, liter: null, eur: null, grund: SCHAETZ_WORT.keinVerbrauch };
  const liter = r2(km * l100 / 100);
  const eur = preisEurL > 0 ? betragVorschlag(km, l100, preisEurL, wegToleranzProzent) : null;
  return { ...fahrt, km, liter, eur, grund: eur == null ? SCHAETZ_WORT.preisFehlt : "" };
}

// ------------------------------------------------------------
//  L ARGENT DE LA SEMAINE. Lie a une Schicht de la semaine : il se
//  defalque. Hors planning dans la semaine : il compte a part, sous son
//  motif. Une demande refusee ou encore a decider ne coute rien.
// ------------------------------------------------------------
// BUGS-947 S153-5 — DEUX HOMMES, UN MEME NOM. Le OU laissait le nom
// l emporter sur l identite : une demande portant un maId DIFFERENT mais le
// meme nom se rangeait sous le premier homonyme rencontre, et son argent
// changeait de proprietaire dans la semaine. Quand les DEUX cotes portent un
// id, c est l id qui tranche — il est unique, le nom non. Le nom ne sert que
// la ou il est seul : une piece sans id (import, saisie a la main) doit
// continuer a trouver son homme, c est tout le propos de ce lecteur.
const gleicheMa = (a, maId, name) => {
  const aId = a && a.maId;
  if (maId && aId) return aId === maId;
  return !!gleicherName(a && (a.name || a.maName), name);
};

function tagDerAnfrage(a) {
  const d = new Date(a && a.createdAt);
  return isNaN(d) ? "" : berlinTag(d);
}

// ------------------------------------------------------------
//  Q13b (04.11.2026, décision du propriétaire · AUD-D11-411) — « AVERTIR À
//  L'ANNAHME SI AUCUN VÉHICULE N'EST PLANIFIÉ (SANS BLOQUER) ».
//  Mesuré en KW 45 : deux Tankgelder de Schicht versés, puis découverts dans
//  le Verbrauch sous « AUSGEZAHLT (OHNE AUTO) · keine Fahrt im Plan ». La
//  question se pose AVANT l'argent : ce Mitarbeiter a-t-il, CE jour-là, une
//  Schicht dont la case « Auto » du Wochenplan est cochée ? C'est la MÊME
//  donnée que la ventilation du Verbrauch (`mitAuto`, `e.auto`).
//  @returns {{ geplant: true|false|null, datumIso: string }} — `null` quand on
//  ne sait pas (plan non lu, semaine absente, jour illisible) : on ne crie
//  pas sur une inconnue.
// ------------------------------------------------------------
export function fahrzeugGeplant(anfrage, weeks = []) {
  const unbekannt = { geplant: null, datumIso: "" };
  if (!anfrage || !Array.isArray(weeks) || !weeks.length) return unbekannt;
  let datumIso = "";
  const k = !anfrage.besonderheit ? schichtKoordinaten(anfrage.schichtId) : null;
  if (k) {
    const w = weeks.find((x) => x && x.tag === k.tag);
    const d = w ? dayDate(w.monday, k.d) : null;
    datumIso = d ? berlinTag(d) : "";
  } else datumIso = tagDerAnfrage(anfrage);
  if (!datumIso) return unbekannt;
  const woche = weeks.find((w) => w && wochenTage(w).includes(datumIso));
  if (!woche) return unbekannt;
  const tag = wochenTage(woche).indexOf(datumIso);
  const geplant = weekEinsaetze(woche).some((e) => e && e.tag === tag && e.auto
    && (e.id === anfrage.schichtId || gleicheMa(anfrage, e.maId, e.name)));
  return { geplant, datumIso };
}

/** Les sept jours ISO d une semaine du plan, ou [] si la semaine n a pas de lundi. */
const WOCHENTAGE_MERK = new Map();   // 23.12 (C2) : 405 demandes × les semaines du plan relisaient les mêmes sept jours ; une liste neuve à chaque appel, comme avant
export function wochenTage(week) {
  const mo = week && week.monday, k = typeof mo === "string" && /^\d{4}-\d{2}-\d{2}/.test(mo) ? mo : null;
  if (k && WOCHENTAGE_MERK.has(k)) return [...WOCHENTAGE_MERK.get(k)];
  const out = [];
  for (let t = 0; t < 7; t++) { const d = dayDate(week && week.monday, t); if (d) out.push(berlinTag(d)); }
  const r = out.length === 7 ? out : []; if (k) { if (WOCHENTAGE_MERK.size >= 500) WOCHENTAGE_MERK.clear(); WOCHENTAGE_MERK.set(k, r); } return [...r];
}

// ------------------------------------------------------------
//  LE RESTE (decision Inhaber, lot kraftstoff-rest, 07.11.2026).
//  « le reste c est l argent qu il a recu - l argent qu il a reellement
//  depense pour la transaction dont il a fait l Anfrage » (Proprietaire).
//  Pour chaque Anfrage PAYEE (une transaction existe, montant non nul) :
//   . avec Tankbeleg (statut autre que « fehlt », belegBetrag lisible) :
//     ausgezahlt - belegBetrag entre dans la somme ; negatif si le plein a
//     coute plus que l argent recu, et on l affiche tel quel ;
//   . sans Tankbeleg : hors de la somme, listee dans `ohneBeleg`
//     (« Tankbeleg fehlt »). Un reste ne se devine pas.
//  Une Anfrage non payee n entre nulle part. `rest` vaut `null` quand
//  aucune Anfrage avec Beleg ne le porte (semaine vide, ou tout manque).
//  ausgezahlt = transaktion.betrag, sinon betragFreigegeben (le meme juge
//  que `auszahlungOhneBeleg`).
// ------------------------------------------------------------
export function restDerAnfragen(anfragen = []) {
  let restCt = 0, mitBeleg = 0;
  const ohneBeleg = [];
  for (const a of anfragen || []) {
    if (!a || !a.transaktion) continue;
    const t = a.transaktion.betrag != null ? +a.transaktion.betrag
      : a.betragFreigegeben != null ? +a.betragFreigegeben : NaN;
    if (!Number.isFinite(t)) continue;
    const b = a.beleg;
    const belegDa = b && b.status && b.status !== "fehlt" && b.belegBetrag != null
      && Number.isFinite(+b.belegBetrag);
    if (belegDa) { restCt += Math.round(t * 100) - Math.round(+b.belegBetrag * 100); mitBeleg++; continue; }
    if (t === 0) continue;   // 0,00 EUR verse : rien a justifier (n 108)
    ohneBeleg.push({ id: a.id || null, ausgezahlt: Math.round(t * 100) / 100 });
  }
  return { rest: mitBeleg ? restCt / 100 : null, mitBeleg, ohneBeleg };
}

// ------------------------------------------------------------
//  LA LIGNE DE LA SEMAINE, par Mitarbeiter.
// ------------------------------------------------------------
/**
 *  @returns {{ weekTag, tage: string[], zeilen: Array }} ; chaque ligne :
 *   { maId, name, verbrauch: { l100, quelle, fahrzeug },
 *     tage: [7 x { km, liter, eur, fahrten, offen }],
 *     schaetzung: { km, liter, eur, offen, vollstaendig },
 *     ausgezahlt, rest, restSchaetzung, abweichungPz, ueberSchwelle,
 *     ohneAuto (Tankgeld d une Schicht du plan sans la case « Auto », a part),
 *     ausserhalb: { materialabholung, werkstatt, buero, sonstiges, summe },
 *     fahrten: [...] }
 *  `restSchaetzung` (defalque 416 ③ / 419 ④ = Schaetzung - Ausgezahlt) et
 *  `abweichungPz` sont `null` quand l estimation n est pas complete.
 *  `rest` (decision Inhaber, lot kraftstoff-rest) = somme, sur les Anfragen
 *  payees de la semaine, de (ausgezahlt - Tankbeleg) ; `restOhneBeleg` liste
 *  les payees sans Beleg, hors de la somme. Voir `restDerAnfragen`.
 */
export function wochenVerbrauch({ week, mitarbeiter = [], unterkuenfte = null, matrix = {},
  fahrzeuge = [], preisEurL = null, anfragen = [], schwelleProzent = VERBRAUCH_SCHWELLE_STANDARD,
  // Ordre du 24.10 : la Weg-Toleranz de la règle Kraftstoff, portée par
  // l'appelant (ce fichier est PUR — il ne lit aucun magasin). 0 = hier.
  wegToleranzProzent = 0 } = {}) {
  const tage = wochenTage(week);
  const weekTag = week ? week.tag : null;
  const schwelle = +schwelleProzent > 0 ? +schwelleProzent : VERBRAUCH_SCHWELLE_STANDARD;
  const jeMa = new Map();
  const zeileVon = (maId, name) => {
    const k = maId || ("n:" + clean(name).toLowerCase());
    if (!jeMa.has(k)) jeMa.set(k, { maId, name, fahrten: [], anfragen: [] });
    return jeMa.get(k);
  };
  for (const f of planFahrten({ week, mitarbeiter, unterkuenfte })) zeileVon(f.maId, f.name).fahrten.push(f);

  // L argent : Schicht de CETTE semaine, ou hors planning date dans la semaine.
  const tagSet = new Set(tage);
  // Ordre de Proprietaire, 22.10 : « ceux que le einsatzleiter n a pas cocher mit
  // auto est egalement a part ». L estimation ne compte que les Schichten
  // dont la case « Auto » du Baustellenkasten est cochee ; ce qui s en
  // defalque doit etre de la meme espece. Les ids portent la meme forme que
  // `schichtId` (tag_bi_d_pi), c est la MEME donnee, lue une seule fois.
  const mitAuto = new Set();
  for (const e of weekEinsaetze(week)) if (e && e.auto) mitAuto.add(e.id);
  for (const a of anfragen || []) {
    if (!a || !istGenehmigt(a.status)) continue;
    if (a.besonderheit) { if (!tagSet.has(tagDerAnfrage(a))) continue; }
    else {
      const k = schichtKoordinaten(a.schichtId);
      if (!k || k.tag !== weekTag) continue;
    }
    // Rattachement a la ligne d un Mitarbeiter deja planifie, sinon ligne neuve.
    const vorhanden = [...jeMa.values()].find((z) => gleicheMa(a, z.maId, z.name));
    (vorhanden || zeileVon(a.maId || "", a.name || a.maName || "")).anfragen.push(a);
  }

  const zeilen = [...jeMa.values()].map((z) => {
    const verbrauch = verbrauchDesMitarbeiters(fahrzeuge, z.maId);
    const fahrten = z.fahrten.map((f) => fahrtSchaetzen(f, { matrix, verbrauch, preisEurL, wegToleranzProzent }));
    const tagZeilen = tage.map((iso) => {
      const fs = fahrten.filter((f) => f.datumIso === iso);
      const offen = fs.filter((f) => f.eur == null).length;
      return {
        datumIso: iso, fahrten: fs.length, offen,
        km: fs.length && fs.every((f) => f.km != null) ? r1(fs.reduce((s, f) => s + f.km, 0)) : (fs.length ? null : 0),
        liter: fs.length && fs.every((f) => f.liter != null) ? r2(fs.reduce((s, f) => s + f.liter, 0)) : (fs.length ? null : 0),
        eur: fs.length && !offen ? r2(fs.reduce((s, f) => s + f.eur, 0)) : (fs.length ? null : 0),
      };
    });
    const offen = fahrten.filter((f) => f.eur == null).length;
    const bekannt = fahrten.filter((f) => f.eur != null);
    const schaetzung = {
      fahrten: fahrten.length, offen, vollstaendig: offen === 0,
      km: r1(fahrten.reduce((s, f) => s + (f.km || 0), 0)),
      liter: r2(fahrten.reduce((s, f) => s + (f.liter || 0), 0)),
      eur: r2(bekannt.reduce((s, f) => s + f.eur, 0)),
      grund: offen ? (fahrten.find((f) => f.grund) || {}).grund || SCHAETZ_WORT.nichtBerechnet : "",
    };
    const ausserhalb = { materialabholung: 0, werkstatt: 0, buero: 0, sonstiges: 0, summe: 0 };
    let ausgezahltCt = 0, ohneAutoCt = 0;
    for (const a of z.anfragen) {
      const ct = Math.round(betragDerAnfrage(a) * 100);
      const motiv = motivDerAnfrage(a);
      if (motiv) { ausserhalb[motiv] = r2(ausserhalb[motiv] + ct / 100); ausserhalb.summe = r2(ausserhalb.summe + ct / 100); }
      else if (!mitAuto.has(a.schichtId)) ohneAutoCt += ct;
      else ausgezahltCt += ct;
    }
    const ausgezahlt = ausgezahltCt / 100;
    const ohneAuto = ohneAutoCt / 100;
    const vergleichbar = schaetzung.vollstaendig && fahrten.length > 0;
    // Decision Inhaber (lot kraftstoff-rest) : le reste n est plus
    // « Schaetzung - Ausgezahlt », c est l argent recu moins l argent
    // reellement depense, Anfrage par Anfrage (voir `restDerAnfragen`).
    const restStand = restDerAnfragen(z.anfragen);
    const rest = restStand.rest;
    // Verdict C.rel-cet 20261107T122132Z-C_rel-cet-B_krest-8qwd (B-1) : la
    // defalque des clauses 416 ③ / 419 ④ reste, sous son propre nom. Elle est
    // `null` quand l estimation n est pas complete : un reste calcule sur une
    // moitie de semaine mentirait. Le negatif se voit.
    const restSchaetzung = vergleichbar ? r2(schaetzung.eur - ausgezahlt) : null;
    const abweichungPz = vergleichbar && schaetzung.eur > 0
      ? Math.round(((ausgezahlt - schaetzung.eur) / schaetzung.eur) * 1000) / 10 : null;
    return {
      maId: z.maId, name: z.name, verbrauch, tage: tagZeilen, schaetzung,
      ausgezahlt, rest, restSchaetzung, abweichungPz,
      // Les Anfragen payees sans Tankbeleg : hors du reste, affichees « Tankbeleg fehlt ».
      restOhneBeleg: restStand.ohneBeleg,
      // Tankgeld d une Schicht du plan SANS la case « Auto » : a part, sous
      // son propre nom, ni sur l estimation ni parmi les motifs hors plan.
      ohneAuto,
      ueberSchwelle: abweichungPz != null && abweichungPz > schwelle,
      // Une Schicht payee sans aucune Schicht conduite au plan : l argent est
      // parti hors estimation. Ce n est pas un depassement chiffrable, c est
      // un fait a voir.
      ohnePlan: !fahrten.length && ausgezahlt > 0,
      ausserhalb, fahrten,
    };
  }).sort((a, b) => (b.ueberSchwelle - a.ueberSchwelle) || String(a.name).localeCompare(String(b.name), "de"));
  return { weekTag, tage, schwelle, wegToleranzProzent: +wegToleranzProzent > 0 ? +wegToleranzProzent : 0, zeilen };
}

// ------------------------------------------------------------
//  ④ L ALERTE ET LE PRUEFASSISTENT. Rien n est bloque : la ligne est de
//  gravite « mittel », la cloture du mois ne l attend pas.
// ------------------------------------------------------------
export const VERBRAUCH_PRUEF_TYP = "kraftstoff_ueber_schaetzung";

/** Les alertes d une ou plusieurs semaines calculees. */
export function verbrauchAlarme(wochen = []) {
  const out = [];
  for (const w of wochen || []) {
    for (const z of (w && w.zeilen) || []) {
      if (!z.ueberSchwelle) continue;
      out.push({ weekTag: w.weekTag, maId: z.maId, name: z.name, schaetzung: z.schaetzung.eur,
        ausgezahlt: z.ausgezahlt, abweichungPz: z.abweichungPz, schwelle: w.schwelle });
    }
  }
  return out;
}

/** Les points du Pruefassistent pour un mois `YYYY-MM` : une semaine compte
 *  pour le mois de son lundi (la meme coupe que la semaine du plan). */
export function verbrauchPruefPunkte(wochen = [], monat = "") {
  const m = String(monat || "");
  return verbrauchAlarme((wochen || []).filter((w) => w && w.tage && String(w.tage[0] || "").slice(0, 7) === m))
    .map((a) => ({
      typ: VERBRAUCH_PRUEF_TYP, name: clean(a.name), maId: a.maId || null, schwere: "mittel",
      text: "Kraftstoff über der Wochenschätzung",
      weekTag: a.weekTag, abweichungPz: a.abweichungPz,
      ziel: { view: "fuel" },
    }));
}

// ------------------------------------------------------------
//  LA CLOCHE DU DEPASSEMENT (decision de la coordination, lot G du 455).
//
//  Le seuil se franchit au moment ou un Tankgeld est LIBERE (porte
//  `annehmen` du magasin) : la ligne de la semaine se recalcule alors avec
//  la demande acceptee, et si l ecart passe le seuil, le profil Kraftstoff
//  l apprend dans la file des cloches, pas seulement en ouvrant l ecran.
//  Rien n est bloque (reponse ④ du 419) : c est un avis, jamais un refus.
//
//  UNE SEMAINE, UNE PERSONNE, UN IDENTIFIANT : `ks-schaetzung:<semaine>:<maId>`
//  (l identifiant de la personne, jamais son nom qui peut en designer deux).
//  Rejouer le calcul remplace l avis ; quand l ecart repasse sous le seuil
//  (une Freigabe corrigee, une demande rouverte), l id sort du soll et la
//  cloche part (§11.1). Une ligne SANS identifiant de personne ne sonne pas
//  et se compte dans `ohneId` : l ecran la montre, la cloche ne la devine pas.
// ------------------------------------------------------------
export const KS_SCHAETZ_PRAEFIX = "ks-schaetzung:";
export const KS_SCHAETZ_EMPFAENGER = Object.freeze(["kraftstoff"]);

/** Le prefixe d UNE semaine : le balayage ne touche qu a elle. */
export const ksSchaetzPraefixDerWoche = (weekTag) => `${KS_SCHAETZ_PRAEFIX}${weekTag}:`;

export const ksSchaetzGlockenId = (weekTag, maId, drole = KS_SCHAETZ_HISTORISCH) => (drole === KS_SCHAETZ_HISTORISCH ? `${ksSchaetzPraefixDerWoche(weekTag)}${maId}` : `${ksSchaetzPraefixDerRolle(weekTag, drole)}${maId}`); // 27.10.2026 (audit, défaut 7) : le rôle entre dans l'id — voir `ksSchaetzPraefixDerRolle` en fin de fichier

const zahlDe = (x) => String(Math.round(x * 10) / 10).replace(".", ",");
// 08.10.2026 · n°91 : aucun euro ne se compose a la main ; la porte de format.js.
const euroDe = (x) => euro(Math.round(x * 100) / 100);

/**
 * Les cloches d une ou plusieurs semaines calculees.
 * @returns {{ lot: Array, jeWoche: Array<{ weekTag, praefix, sollIds }>, ohneId: number }}
 *  `jeWoche` porte UNE entree par semaine LUE (meme sans alerte) : la sortie
 *  ne balaie que les semaines qu elle a effectivement regardees.
 */
export function verbrauchAlarmGlocken(wochen = [], { tt = (x) => x, empfaenger = KS_SCHAETZ_EMPFAENGER } = {}) {
  const lot = [], jeWoche = [];
  let ohneId = 0;
  for (const w of wochen || []) {
    if (!w || !w.weekTag) continue;
    const sollIds = [];
    for (const z of w.zeilen || []) {
      if (!z.ueberSchwelle) continue;
      if (!z.maId) { ohneId += 1; continue; }
      for (const drole of empfaenger) {
        const id = ksSchaetzGlockenId(w.weekTag, z.maId, drole);
        sollIds.push(id);
        lot.push({
          id, an: "dispo:" + drole, typ: VERBRAUCH_PRUEF_TYP, prioritaet: "warnung",
          titel: tt("Kraftstoff über der Wochenschätzung"),
          text: `${clean(z.name)} · ${w.weekTag}: ${euroDe(z.ausgezahlt)} ${tt("ausgezahlt")}, `
            + `${tt("Schätzung")} ${euroDe(z.schaetzung.eur)} (+${zahlDe(z.abweichungPz)} %, `
            + `${tt("Schwelle")} ${zahlDe(w.schwelle)} %)`,
          ziel: { view: "fuel" },
        });
      }
    }
    jeWoche.push({ weekTag: w.weekTag, praefix: ksSchaetzPraefixDerWoche(w.weekTag), sollIds });
  }
  return { lot, jeWoche, ohneId };
}

/** La semaine du plan qui contient `heuteIsoTag`, sinon `null`. */
export function aktuelleWoche(weeks = [], heuteIsoTag = "") {
  const h = String(heuteIsoTag || "").slice(0, 10);
  if (!h) return null;
  return (weeks || []).find((w) => w && wochenTage(w).includes(h)) || null;
}

/** La ligne d un Mitarbeiter dans une semaine calculee (par id, sinon nom). */
export function zeileDesMitarbeiters(woche, { maId = "", name = "" } = {}) {
  return ((woche && woche.zeilen) || []).find((z) =>
    (maId && z.maId === maId) || (name && gleicherName(z.name, name))) || null;
}

// ------------------------------------------------------------
//  27.10.2026 · AUDIT KRAFTSTOFF (défaut 7, F1 latent) — UN ID PAR
//  DESTINATAIRE. La boucle sur `KS_SCHAETZ_EMPFAENGER` fabriquait le MÊME
//  id pour chaque profil : au premier rôle ajouté, `sendeAlle` (qui remplace
//  par id) n'aurait gardé que la cloche du dernier. Le rôle entre donc dans
//  l'id, sous son propre préfixe `ks-schaetzung:<semaine>:<rôle>:` (un
//  balayage par rôle reste possible).
//  COMPATIBILITÉ : le profil historique « kraftstoff » garde l'id d'hier
//  (`ks-schaetzung:<semaine>:<maId>`) — aucune cloche vivante ne change
//  d'identifiant, donc aucune ne repart « neuve » au déploiement. Le
//  balayage de la semaine (`jeWoche[].praefix`, le préfixe de la SEMAINE)
//  couvre les deux formes : un ancien id hors soll s'en va comme avant.
// ------------------------------------------------------------
const KS_SCHAETZ_HISTORISCH = "kraftstoff";
export function ksSchaetzPraefixDerRolle(weekTag, drole) {
  return `${ksSchaetzPraefixDerWoche(weekTag)}${drole}:`;
}
