// ============================================================
//  PROJEKTIERUNG · L'ABGLEICH DER BESETZUNG AVANT LA SCHICHT (calcul pur)
//
//  Demande du propriétaire, 17.11.2026 (« Abgleich mit dem Sicherungsplan ») :
//  « Vor Schichtbeginn wird geprüft, ob die eingeteilte Besetzung zum
//  Sicherungsplan passt: Anzahl, Funktionen (Sipo, Sakra) und gültige
//  Qualifikationen. Bei Abweichung Warnung an Einsatzleitung, bevor jemand
//  ins Gleis geht. »
//
//  Ce fichier ne juge rien lui-même : il lit le thème « Personal » du contrôle
//  de la planification (planKontrolle.js, lui-même sur besetzung.js) pour les
//  Schichten des PROCHAINS JOURS, et en tire :
//    · un état par Schicht : passt · abweichung · nicht_besetzt · offen ;
//    · les phrases de l'écart, mot pour mot celles du contrôle ;
//    · les cloches à envoyer (`besetzungMeldungen`), dans la forme des
//      sentinelles de la maison : `{ meldungen, soll }`, identifiants calculés.
//
//  Le jugement est une RÈGLE, pas un modèle : le même plan et la même équipe
//  donnent toujours le même verdict, et chaque écart cite sa source
//  (besetzung.js). C'est ce qu'il faut à un avertissement de sécurité. La KI
//  de la maison reste une option à part (kiHilfe.js) ; elle ne décide pas ici.
//
//  Ce qui ne se décide pas ne s'affirme pas : registre des titres non lu, ou
//  besoin que le plan ne chiffre pas → « offen », jamais de cloche.
//  Une Schicht où personne n'est encore posé n'est pas un écart tant qu'il
//  reste du temps : la cloche ne part que la veille et le jour même.
//
//  La fenêtre (2 jours) est une valeur de ce module, à confirmer par le
//  propriétaire ; aucune règle officielle ne la fixe.
//
//  Banc : __tests__/besetzungAbgleich.test.js
// ============================================================
import { MELDUNG_PRAEFIX, MELDUNG_TYP, tagDe, tagPlus } from "./meldungen.js";
import { kontrolleSatz } from "./hinweisTextKontrolle.js";
import { schichtenZumPlan } from "./wochenplan.js";
import { dossierZurNummer } from "./verbindung.js";
import { nummerKanon } from "./siplaNummer.js";

/**
 * La fenêtre (ordre du propriétaire, 17.11.2026 : « 7 jours, pour chaque KW ») : aujourd'hui,
 * les 7 jours suivants, puis jusqu'au dimanche de cette semaine-là. La Kalenderwoche en cours
 * et la suivante sont donc toujours jugées en entier, quel que soit le jour où l'on planifie.
 */
export const ABGLEICH_VORLAUF_TAGE = 7;
/** La cloche devient « kritisch » (à accuser) à partir de ce nombre de jours. */
export const ABGLEICH_KRITISCH_TAGE = 1;
export const ABGLEICH_ART = "besetzung";
export const ABGLEICH_STAND = Object.freeze({ PASST: "passt", ABWEICHUNG: "abweichung", NICHT_BESETZT: "nicht_besetzt", OFFEN: "offen" });
export const ABGLEICH_WORT = Object.freeze({ passt: "Besetzung passt", abweichung: "Besetzung weicht ab", nicht_besetzt: "noch nicht besetzt", offen: "nicht prüfbar" });

/** Ce qui laisse le verdict ouvert : le contrôle n'a pas pu se faire jusqu'au bout. */
const OFFEN_CODES = new Set(["qualis_nicht_gelesen", "rolle_offen", "kein_personal_aus_plan", "bedarf_offen", "datum_der_schicht_fehlt"]);
const LEER_CODES = new Set(["rolle_nicht_eingetragen", "kein_personal_gesetzt"]);
const ISO_TAG = /^\d{4}-\d{2}-\d{2}$/;
const istTag = (v) => typeof v === "string" && ISO_TAG.test(v);
const tage = (von, bis) => Math.round((Date.parse(`${bis}T12:00:00Z`) - Date.parse(`${von}T12:00:00Z`)) / 86400000);

/** Le dernier jour de la fenêtre : `heute` + N jours, porté au dimanche de sa Kalenderwoche. */
export function abgleichBis(heute, vorlaufTage = ABGLEICH_VORLAUF_TAGE) {
  const ziel = istTag(heute) ? tagPlus(heute, vorlaufTage) : null;
  if (!ziel) return null;
  return tagPlus(ziel, (7 - new Date(`${ziel}T12:00:00Z`).getUTCDay()) % 7);
}

/** La Kalenderwoche (ISO 8601) d'un jour ISO ; null si illisible. */
export function abgleichKw(isoTag) {
  if (!istTag(isoTag)) return null;
  const x = new Date(`${isoTag}T12:00:00Z`);
  x.setUTCDate(x.getUTCDate() + 3 - ((x.getUTCDay() + 6) % 7));
  const w1 = new Date(Date.UTC(x.getUTCFullYear(), 0, 4, 12));
  return 1 + Math.round(((x - w1) / 86400000 - 3 + ((w1.getUTCDay() + 6) % 7)) / 7);
}

/**
 * L'Abgleich d'un dossier : ses Schichten des prochains jours, chacune avec son état.
 * @param {object} p
 * @param {object} p.kontrolle      rendu par `planKontrolle()` (toutes les Schichten qui citent le plan)
 * @param {string} p.heute          le jour courant, ISO
 * @param {number} [p.vorlaufTage]  la fenêtre, en jours
 * @param {string} [p.dossierId]
 * @returns {{nummer:string|null, dossierId:string|null, schichten:Array, zaehler:{geprueft:number, passt:number, abweichung:number, nichtBesetzt:number, offen:number}}}
 */
export function besetzungAbgleich({ kontrolle, heute, vorlaufTage = ABGLEICH_VORLAUF_TAGE, dossierId = null } = {}) {
  const leer = { nummer: (kontrolle && kontrolle.nummer) || null, dossierId, schichten: [], zaehler: { geprueft: 0, passt: 0, abweichung: 0, nichtBesetzt: 0, offen: 0 } };
  if (!kontrolle || !Array.isArray(kontrolle.schichten) || !istTag(heute)) return leer;
  const bis = abgleichBis(heute, vorlaufTage);
  const schichten = [];
  for (const s of kontrolle.schichten) {
    if (s.entfaellt || !istTag(s.datum) || s.datum < heute || s.datum > bis) continue;
    const zeilen = ((s.themen || []).find((t) => t.thema === "personal") || { zeilen: [] }).zeilen;
    const abweichungen = zeilen.filter((z) => z.stufe === "abweichung");
    const nichtGesetzt = zeilen.filter((z) => LEER_CODES.has(z.code));
    const offen = zeilen.filter((z) => OFFEN_CODES.has(z.code));
    const stand = abweichungen.length ? ABGLEICH_STAND.ABWEICHUNG : nichtGesetzt.length ? ABGLEICH_STAND.NICHT_BESETZT : offen.length ? ABGLEICH_STAND.OFFEN : ABGLEICH_STAND.PASST;
    const rollen = zeilen.filter((z) => typeof z.code === "string" && z.code.startsWith("rolle_"))
      .map((z) => ({ rolle: z.rolle, soll: z.soll ?? null, ist: z.ist ?? 0, fehlt: z.fehlt ?? 0, mindestens: z.mindestens === true, qualifikation: z.qualifikation || "", gedeckt: z.code === "rolle_gedeckt" }));
    const erklaert = stand === ABGLEICH_STAND.ABWEICHUNG ? abweichungen : stand === ABGLEICH_STAND.NICHT_BESETZT ? nichtGesetzt.filter((z) => z.code === "rolle_nicht_eingetragen") : stand === ABGLEICH_STAND.OFFEN ? offen : [];
    schichten.push({
      schluessel: s.schluessel, datum: s.datum, kw: abgleichKw(s.datum), tageBis: tage(heute, s.datum), uhrzeit: s.uhrzeit || "", baustelle: s.baustelle || "", ziel: s.ziel || null,
      nummer: kontrolle.nummer || null, dossierId, stand, rollen,
      saetze: erklaert.map(kontrolleSatz).filter(Boolean),
      nachweise: abweichungen.filter((z) => z.code === "person_ohne_qualifikation" || z.code === "person_nachweis_abgelaufen").length,
    });
  }
  schichten.sort((a, b) => a.datum.localeCompare(b.datum) || String(a.uhrzeit).localeCompare(String(b.uhrzeit)) || String(a.schluessel).localeCompare(String(b.schluessel)));
  const zahl = (stand) => schichten.filter((s) => s.stand === stand).length;
  return {
    nummer: kontrolle.nummer || null, dossierId, schichten,
    zaehler: { geprueft: schichten.length, passt: zahl(ABGLEICH_STAND.PASST), abweichung: zahl(ABGLEICH_STAND.ABWEICHUNG), nichtBesetzt: zahl(ABGLEICH_STAND.NICHT_BESETZT), offen: zahl(ABGLEICH_STAND.OFFEN) },
  };
}

/** Au plus tant de dossiers chargés par passage : la sentinelle reste légère. Au-delà, l'écran dit combien ne sont pas contrôlés. */
export const ABGLEICH_MAX_DOSSIERS = 60;

/**
 * Les dossiers à charger : ceux dont le Sicherungsplan est cité par une Schicht de la fenêtre.
 * @param {object} p  weeks, eintraege (lignes d'index des dossiers), heute, vorlaufTage
 * @returns {Array<{id:string, nummer:string, version:number|null, naechste:string}>}  le plus proche d'abord
 */
export function abgleichKandidaten({ weeks, eintraege, heute, vorlaufTage = ABGLEICH_VORLAUF_TAGE, hoechstens = ABGLEICH_MAX_DOSSIERS } = {}) {
  if (!istTag(heute)) return [];
  const bis = abgleichBis(heute, vorlaufTage);
  const zeilen = (Array.isArray(eintraege) ? eintraege : []).filter((e) => e && typeof e.id === "string" && e.nummer);
  const aus = [];
  for (const nummer of [...new Set(zeilen.map((e) => nummerKanon(e.nummer)))]) {
    const { eintrag } = dossierZurNummer(zeilen, nummer);
    if (!eintrag) continue;
    const nah = schichtenZumPlan(Array.isArray(weeks) ? weeks : [], { nummer }).schichten.filter((s) => istTag(s.datum) && s.datum >= heute && s.datum <= bis).map((s) => s.datum).sort();
    if (nah.length) aus.push({ id: eintrag.id, nummer, version: eintrag.version ?? null, naechste: nah[0] });
  }
  return aus.sort((a, b) => a.naechste.localeCompare(b.naechste) || a.nummer.localeCompare(b.nummer)).slice(0, hoechstens);
}

/** Plusieurs Abgleiche en un : les Schichten dans l'ordre des jours, les compteurs additionnés. */
export function abgleichGesamt(abgleiche) {
  const liste = (Array.isArray(abgleiche) ? abgleiche : []).filter((a) => a && Array.isArray(a.schichten));
  const schichten = liste.flatMap((a) => a.schichten).sort((a, b) => a.datum.localeCompare(b.datum) || String(a.uhrzeit).localeCompare(String(b.uhrzeit)) || String(a.nummer).localeCompare(String(b.nummer)));
  const zaehler = { geprueft: 0, passt: 0, abweichung: 0, nichtBesetzt: 0, offen: 0 };
  for (const a of liste) for (const k of Object.keys(zaehler)) zaehler[k] += (a.zaehler && a.zaehler[k]) || 0;
  return { schichten, zaehler };
}

/** La phrase du verdict d'ensemble. */
export function abgleichSatz(z) {
  const n = (z && z.geprueft) || 0;
  if (!n) return "In dieser und der nächsten Kalenderwoche nennt keine Schicht einen Sicherungsplan mit Projektierung.";
  const wort = (k) => (k === 1 ? "1 Schicht" : `${k} Schichten`);
  if (z.abweichung) return `${z.abweichung} von ${wort(n)} ${z.abweichung === 1 ? "passt" : "passen"} nicht zum Sicherungsplan.`;
  if (z.nichtBesetzt) return `${z.nichtBesetzt} von ${wort(n)} ${z.nichtBesetzt === 1 ? "ist" : "sind"} noch nicht besetzt.`;
  if (z.offen) return `${z.offen} von ${wort(n)} ${z.offen === 1 ? "ist" : "sind"} hier nicht vollständig prüfbar.`;
  return `${wort(n)} dieser und der nächsten Kalenderwoche ${n === 1 ? "ist" : "sind"} nach Sicherungsplan besetzt.`;
}

const SCHLUSS = "Bitte vor Schichtbeginn klären: Niemand geht ins Gleis, bevor die Besetzung dem Sicherungsplan entspricht.";
const sauber = (s) => String(s || "").replace(/[^A-Za-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "");

/**
 * Les cloches de l'Abgleich : une par Schicht en écart (et par Schicht encore vide la veille
 * ou le jour même), à chaque profil qui écrit le Wochenplan. Jamais pour « offen ».
 * @param {object} p
 * @param {Array}  p.abgleiche    rendus de `besetzungAbgleich()`
 * @param {Array}  [p.weeks]      les semaines (pour la cible du clic, si la Schicht ne la porte pas)
 * @param {string[]} p.empfaenger adresses de cloche (`meldungEmpfaenger`, meldungen.js)
 * @param {string} p.heute
 * @returns {{meldungen:Array, soll:string[], hinweise:Array<{code:string}>}}
 */
export function besetzungMeldungen({ abgleiche, empfaenger, heute } = {}) {
  const meldungen = [];
  const soll = [];
  if (!istTag(heute)) return { meldungen, soll, hinweise: [{ code: "meldung_heute_fehlt" }] };
  const an = (Array.isArray(empfaenger) ? empfaenger : []).filter((a) => typeof a === "string" && a.startsWith("dispo:") && a.length > 6);
  if (!an.length) return { meldungen, soll, hinweise: [{ code: "meldung_ohne_empfaenger" }] };
  for (const s of abgleichGesamt(abgleiche).schichten) {
    const abweichung = s.stand === ABGLEICH_STAND.ABWEICHUNG;
    const leer = s.stand === ABGLEICH_STAND.NICHT_BESETZT && s.tageBis <= ABGLEICH_KRITISCH_TAGE;
    if (!abweichung && !leer) continue;
    const wann = `Schicht am ${tagDe(s.datum)}${s.uhrzeit ? `, ${s.uhrzeit}` : ""}${s.baustelle ? ` (${s.baustelle})` : ""}`;
    const gezeigt = s.saetze.slice(0, 3);
    const rest = s.saetze.length - gezeigt.length;
    const text = `${wann}: ${gezeigt.join(" ")}${rest > 0 ? ` Und ${rest} weitere ${rest === 1 ? "Abweichung" : "Abweichungen"}.` : ""} ${SCHLUSS}`.replace(/\s+/g, " ").trim();
    const titel = abweichung ? `Besetzung passt nicht zum Sicherungsplan ${s.nummer || ""}`.trim() : `Schicht noch nicht besetzt: Sicherungsplan ${s.nummer || ""}`.trim();
    const ziel = { view: "plan", ...(s.ziel && s.ziel.weekTag ? { weekTag: s.ziel.weekTag, bi: s.ziel.bi } : {}), nummer: s.nummer, ...(s.dossierId ? { dossierId: s.dossierId } : {}) };
    for (const adresse of an) {
      const id = `${MELDUNG_PRAEFIX}${ABGLEICH_ART}:${sauber(s.dossierId || s.nummer)}:${sauber(s.schluessel)}:${adresse.slice(6)}`;
      soll.push(id);
      meldungen.push({ id, an: adresse, typ: MELDUNG_TYP, prioritaet: s.tageBis <= ABGLEICH_KRITISCH_TAGE ? "kritisch" : "wichtig", titel, text, ziel });
    }
  }
  return { meldungen, soll, hinweise: [] };
}
