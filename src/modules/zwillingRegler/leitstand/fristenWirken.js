// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LES FRISTEN AGISSENT (clé zwilling:fristen_wirken_1213 ; concept ch. 4
//  « Aucun délai n'est figé dans le code »).
//  `fristWirkt(art, element, hier, opt)` rend la valeur RÉGLÉE (zwilling_frist, la portée la plus précise : profil, puis
//  projet, puis firma) quand la clé est allumée et que la Frist existe dans la bonne unité ; sinon `hier`, la valeur codée
//  d'hier — à l'identique. Les Fristen sont lues une fois (zwilling_fristen_wirksam) puis gardées 10 minutes ; tant
//  qu'elles ne sont pas lues, la valeur d'hier vaut (jamais un délai inventé).
//  Lecteurs branchés : le moteur des Abläufe (tagesbericht/ablauf.js, échéance d'une étape : sorte « schritt »,
//  élément « <modèle>#<n° d'étape> », jours ouvrés) et la file de décisions (lib/entscheidungen.js, fenêtre d'urgence avant
//  le départ d'une Schicht : sorte « vorwarnung », élément « abfahrt », heures). Les objectifs du ch. 11 lisent les
//  Fristen « objektiv » (leitstand/ziele.js).
// ============================================================
import { vorabRpc, REGEL } from "../../../lib/refusVorab1218.js"; import { fristenWirkenAn } from "./schalter.js"; import { schalterAn } from "../../../data/backendFlag.js"; import { fristDesKunden } from "../../../lib/fristKunde1222.js"; import { fristLeserSetzen } from "../../../lib/warnFristen1225.js";   // Z1-HF4 (13.12) : clé zwilling:fristen_portee_1213

export const FRISTEN_HALTEN_MS = 10 * 60 * 1000;
let FRISTEN = null;
let GELESEN_AM = 0;
let LAEUFT = null;
let VERWEIGERT = false;
/** La session ouverte par l'onglet « Mitarbeiter » (choix rangé par AuthGate, josan:anmelde-welt) : zwilling_fristen_wirksam
 *  est une porte du bureau (zwilling_leitstand_garde) — elle y répond 403. Sans choix rangé : comme avant. */
function maWelt() {
  try { const w = JSON.parse(globalThis.localStorage?.getItem("josan:anmelde-welt") || "null"); return !!(w && w.welt === "mitarbeiter"); } catch { return false; }
}
export function _fristenVerweigertZuruecksetzen() { VERWEIGERT = false; }

/** Pose les Fristen lues (bancs, ou après une lecture) ; null les oublie. */
export function fristenSetzen(liste, jetzt = Date.now()) {
  FRISTEN = Array.isArray(liste) ? liste.filter((f) => f && f.art && f.element) : null;
  GELESEN_AM = FRISTEN ? jetzt : 0;
}
export const fristenStand = () => FRISTEN;
/** Une Frist vient d'être réglée ici : la prochaine demande la relit (la valeur gardée vaut jusque-là) ; avant, l'ancienne valait encore jusqu'à 10 minutes. */
export function fristenVeraltet() { GELESEN_AM = 0; fristenAuffrischen(); }

async function lesen() {
  try {
    const { supabase } = await import("../../../supabase.js");
    const { data, error } = await vorabRpc("zwilling_fristen_wirksam", REGEL.BUERO, () => supabase.rpc("zwilling_fristen_wirksam", {}), { warten: true });
    if (!error && data && Array.isArray(data.fristen)) fristenSetzen(data.fristen);
    else if (error && !error.vorab && (error.code === "42501" || Number(error.status) === 403)) VERWEIGERT = true;   // N2 13.12 : la porte du bureau a dit non — on ne redemande plus (la valeur d'hier reste)
  } catch { /* la valeur d'hier reste */ }
  finally { LAEUFT = null; }
}

/** Lance une lecture en arrière-plan si la clé est allumée et que le cache est vide ou trop vieux. */
export function fristenAuffrischen(jetzt = Date.now()) {
  if (!fristenWirkenAn() || LAEUFT || VERWEIGERT || maWelt()) return;   // N2 13.12 (passe ÉCRANS pose 2) : la vue Mitarbeiter ne lit jamais la porte du bureau (403 à chaque onglet)
  if (FRISTEN && jetzt - GELESEN_AM < FRISTEN_HALTEN_MS) return;
  if (typeof window === "undefined") return;
  LAEUFT = lesen();
}

/** La Frist réglée qui vaut, ou null. */
export function fristGefunden(art, element, { projekt = null, profil = null } = {}, liste = FRISTEN) {
  const l = (Array.isArray(liste) ? liste : []).filter((f) => f.art === art && f.element === element && f.aktiv !== false);
  // Q1 #67 : `projekt` peut être une liste de clés (id, titre, Baustelle) — la Frist du projet est posée en texte libre
  const pk = (Array.isArray(projekt) ? projekt : [projekt]).map((x) => (x == null ? "" : String(x).trim())).filter(Boolean);
  return (profil && l.find((f) => f.portee === "profil" && f.portee_ref === profil))
    || (pk.length && l.find((f) => f.portee === "projekt" && pk.includes(f.portee_ref))) || (pk.length && fristDesKunden(l, pk))
    || l.find((f) => f.portee === "firma") || null;
}

/**
 * @param hier   la valeur codée d'hier (rendue telle quelle clé AUS, Frist absente, unité différente)
 * @param opt    { einheit: "werktage" | "tage" | "stunden" (attendue), projekt, profil }
 */
export function fristWirkt(art, element, hier, { einheit = "werktage", projekt = null, profil = null } = {}) {
  if (!fristenWirkenAn()) return hier;
  fristenAuffrischen();
  const f = fristGefunden(art, element, { projekt, profil });
  if (!f) return hier;
  if (f.einheit !== einheit) {   // VERNETZUNG V6.netz.3 (frist.einheit) : clé AUS → la valeur d'hier, comme avant
    const u = fristEinheitAn() ? fristUmrechnen(Number(f.wert), f.einheit, einheit) : null;
    return u != null && u > 0 ? u : hier;
  }
  const w = Number(f.wert);
  return Number.isFinite(w) && w > 0 ? w : hier;
}

fristLeserSetzen(fristWirkt);   // REGLER-100 n° 1 : TÜV, Führerschein et Nachweis, partout la même valeur

// ============================================================
//  VERNETZUNG V6.netz.3 (17.12.2026, LOT 31) — « frist.einheit » : une Frist réglée dans une autre unité que celle du
//  catalogue retombait SANS BRUIT sur la valeur du code. Clé vernetzung:frist_einheit_1217 (AUS : rien ne change) :
//   · fristWirkt convertit quand la conversion est exacte : Tage → Std. (× 24), Std. → Tage (multiple de 24 seulement).
//     Werktage ↔ Tage : jamais (un Werktag n'est pas un nombre fixe de jours) — la valeur d'hier reste ;
//   · l'onglet « Fristen » n'offre, pour un élément du catalogue, que l'unité du catalogue, et l'enregistre dans celle-ci.
// ============================================================
export const FRIST_EINHEIT_SCHALTER = "vernetzung:frist_einheit_1217";
export const fristEinheitAn = () => { try { return schalterAn(FRIST_EINHEIT_SCHALTER) === true; } catch { return false; } };
/** La valeur `wert` de l'unité `von` dans l'unité `nach`, si la conversion est exacte ; sinon null. */
export function fristUmrechnen(wert, von, nach) {
  if (!Number.isFinite(wert) || wert <= 0) return null;
  if (von === nach) return wert;
  if (von === "tage" && nach === "stunden") return wert * 24;
  if (von === "stunden" && nach === "tage") return Number.isInteger(wert / 24) ? wert / 24 : null;
  return null;
}
/** L'unité du catalogue pour (art, element), ou null (élément libre, inconnu). */
export function fristKatalogEinheit(art, element) {
  const e = typeof element === "string" ? element.trim() : "";
  const f = e ? fristenKatalog().find((x) => x.art === art && x.element === e) : null;
  return f && f.einheit ? f.einheit : null;
}
/** Les unités que l'écran offre. Clé AUS ou élément hors catalogue : toutes (`alle`, même objet). */
export function fristEinheitenFuer(art, element, alle) {
  if (!fristEinheitAn()) return alle;
  const k = fristKatalogEinheit(art, element);
  return k ? alle.filter(([x]) => x === k) : alle;
}
/** L'unité à enregistrer. Clé AUS ou élément hors catalogue : celle choisie, comme avant. */
export function fristEinheitZumSpeichern(art, element, gewaehlt) {
  if (!fristEinheitAn()) return gewaehlt;
  return fristKatalogEinheit(art, element) || gewaehlt;
}

// Z1-HF4 (13.12) — audit A l. 210 : les portées projet et profil AGISSENT, clé NEUVE zwilling:fristen_portee_1213 (AUS).
// Hier, les deux lecteurs (Abläufe, file de décisions) n'appelaient fristWirkt qu'avec l'unité : seule la portée firma
// pouvait jouer. `fristOrt` rend { projekt, profil } (chantier de l'objet, profil qui porte l'étape ou la règle) quand la
// clé est allumée, sinon {} — l'appel d'hier, à l'identique. La correspondance reste exacte (texte réglé = nom du chantier).
export const FRISTEN_PORTEE_SCHALTER = "zwilling:fristen_portee_1213";
export const fristenPorteeAn = () => { try { return schalterAn(FRISTEN_PORTEE_SCHALTER) === true; } catch { return false; } };
const ortTxt = (v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
export function fristOrt({ projekt = null, profil = null } = {}) {
  if (!fristenPorteeAn()) return {};
  const o = {};
  if (ortTxt(projekt)) o.projekt = ortTxt(projekt);
  if (ortTxt(profil)) o.profil = ortTxt(profil);
  return o;
}

/** Les Fristen connues (sorte, élément, unité attendue, valeur d'hier, où elles agissent) — l'onglet « Fristen » du Regler. */
export const FRISTEN_KATALOG = Object.freeze([
  { art: "schritt", element: "<modell>#<nr>", einheit: "werktage", hier: null, wo: "Abläufe: Frist eines Schritts in der App und im Netz (sonst die des Modells)" },
  { art: "vorwarnung", element: "abfahrt", einheit: "stunden", hier: 72, wo: "Entscheidungen: Dringlichkeit vor Schichtbeginn" },
  { art: "objektiv", element: "entscheidung_2t", einheit: "werktage", hier: 2, wo: "Ziel Geschäftsführung: Entscheidungen" },
  { art: "objektiv", element: "blockiert_2t", einheit: "tage", hier: 2, wo: "Ziel Teamleiter: blockierte Aufgaben" },
  { art: "objektiv", element: "plan_bestaetigt", einheit: "tage", hier: 2, wo: "Ziel Einsatzleitung: Plan vor Wochenbeginn" },
  { art: "objektiv", element: "abwesenheit_tag", einheit: "tage", hier: 1, wo: "Ziel Einsatzleitung: Abwesenheit qualifiziert" },
  { art: "objektiv", element: "vorschuss_2t", einheit: "werktage", hier: 2, wo: "Ziel Lohn: Vorschüsse" },
  { art: "objektiv", element: "ln_3t", einheit: "werktage", hier: 3, wo: "Ziel LN: Versand nach der Woche" },
  { art: "objektiv", element: "ruecklauf_2t", einheit: "werktage", hier: 2, wo: "Ziel LN: Rücklauf geprüft" },
  { art: "objektiv", element: "beleg_48h", einheit: "stunden", hier: 48, wo: "Ziel Kraftstoff: Tankbeleg geprüft" },
  { art: "objektiv", element: "nk_5t", einheit: "werktage", hier: 5, wo: "Ziel QM: Nichtkonformität bewertet" },
]);

// ------------------------------------------------------------
//  Z1 · HF2 · Q1 CHANTIER ② « FRISTEN » (zwilling:q1_konzept_1213, AUS par défaut) — PARTIEL #65, #66, #70.
//  Les sortes « relance », « veraltet » et l'avance d'alerte des documents reçoivent leur Frist connue ET leur lecteur ;
//  la valeur codée d'hier reste le Standard. Clé AUS : le catalogue et chaque lecteur d'hier, à l'identique.
// ------------------------------------------------------------
import { q1KonzeptAn } from "../q1Konzept/q1Konzept.js"; import { SIGNAL_FRISTEN, SIGNAL_FRISTEN_SCHALTER } from "../../signale1216/signalStandard.js";

// ------------------------------------------------------------
//  HF3 (décision Z1, 13.12) — les Fristen de F2B (celles que le SERVEUR lit aussi, migration 20261213700000 : relances du
//  Netz, « Aufgabe eskaliert », confirmations, paliers TÜV / Führerschein) sous leur clé propre zwilling:f2b_fristen_1213
//  (fiche docs/schalter/zwilling-f2b-fristen-1213.md ; à allumer avec zwilling:fristen_wirken_1213, qui pose les greffes).
//  Clé AUS : le catalogue d'hier (les 11), à l'identique.
//  TÜV / Führerschein : UNE source — le palier « dringend » (#2, 30 jours) de F2B ; Q1 le lit (fuhrparkHorizontTage).
// ------------------------------------------------------------
export const F2B_FRISTEN_SCHALTER = "zwilling:f2b_fristen_1213";
export const f2bFristenAn = () => { try { return schalterAn(F2B_FRISTEN_SCHALTER) === true; } catch { return false; } };
export const F2B_FRISTEN = Object.freeze([
  { art: "relance", element: "netz:erinnerung", einheit: "werktage", hier: 1, wo: "Netz: Erinnerung nach Fristablauf" },
  { art: "relance", element: "netz:vertretung", einheit: "werktage", hier: 2, wo: "Netz: an die Vertretung" },
  { art: "relance", element: "netz:leitung", einheit: "werktage", hier: 3, wo: "Netz: an die Leitung" },
  { art: "relance", element: "netz:gf", einheit: "werktage", hier: 5, wo: "Netz: an die Geschäftsführung" },
  { art: "relance", element: "aufgabe_eskalation", einheit: "stunden", hier: 24, wo: "Aufgaben: „Aufgabe eskaliert“ ohne Rückmeldung" },
  { art: "relance", element: "bestaetigung:1", einheit: "tage", hier: 1, wo: "Bestätigung: erste Erinnerung" },
  { art: "relance", element: "bestaetigung:2", einheit: "tage", hier: 3, wo: "Bestätigung: zweite Erinnerung" },
  { art: "relance", element: "bestaetigung_einsatzplanung:1", einheit: "tage", hier: 1, wo: "Einsatzplanung bestätigen: erste Erinnerung" },
  { art: "relance", element: "bestaetigung_einsatzplanung:2", einheit: "tage", hier: 3, wo: "Einsatzplanung bestätigen: zweite Erinnerung" },
  { art: "vorwarnung", element: "fahrzeug_tuev_laeuft_ab#1", einheit: "tage", hier: 60, wo: "Fuhrpark: TÜV, erste Vorwarnung" },
  { art: "vorwarnung", element: "fahrzeug_tuev_laeuft_ab#2", einheit: "tage", hier: 30, wo: "Fuhrpark: TÜV, zweite Vorwarnung" },
  { art: "vorwarnung", element: "fahrzeug_tuev_laeuft_ab#3", einheit: "tage", hier: 7, wo: "Fuhrpark: TÜV, letzte Vorwarnung" },
  { art: "vorwarnung", element: "fuehrerschein_laeuft_ab#1", einheit: "tage", hier: 60, wo: "Fuhrpark: Führerschein, erste Vorwarnung" },
  { art: "vorwarnung", element: "fuehrerschein_laeuft_ab#2", einheit: "tage", hier: 30, wo: "Fuhrpark: Führerschein, zweite Vorwarnung" },
  { art: "vorwarnung", element: "fuehrerschein_laeuft_ab#3", einheit: "tage", hier: 7, wo: "Fuhrpark: Führerschein, letzte Vorwarnung" },
]);
/** Le palier « dringend » de F2B : l'avance d'alerte du TÜV et du Führerschein lue par l'app (Q1 #65/#70). */
export const FUHRPARK_FRIST_ELEMENT = Object.freeze({ tuev: "fahrzeug_tuev_laeuft_ab#2", fuehrerschein: "fuehrerschein_laeuft_ab#2" });

/** Les Fristen connues ajoutées par Q1 (chacune a son lecteur dans l'app — nommé dans « wo »). */
export const Q1_FRISTEN = Object.freeze([
  { art: "vorwarnung", element: "nachweis", einheit: "tage", hier: 30, wo: "Vorschau: Nachweise vor Ablauf melden (ohne Einstellung: Stammdaten, sonst 30 Tage)" },
  { art: "relance", element: "nachtrag", einheit: "tage", hier: 14, wo: "Projekte: Nachtrag ohne Entscheidung nachfassen (ohne Einstellung im Projekt)" },
  { art: "veraltet", element: "messung", einheit: "stunden", hier: 24, wo: "Zwilling: Messung gilt als veraltet" },
  // REGLER-100 n° 1 (25.12.) : un délai qui n'était que dans le code (lecteur : lib/warnFristen1225.js)
  { art: "relance", element: "ohne_antwort", einheit: "tage", hier: 7, wo: "Kommunikation: Nachrichten ohne Antwort" },
]);

/** C2-NICHT-GELESEN P9 (22.12.2026) — l'échéance d'un Leistungsnachweis après la Schicht (Tafel der Lage, « Nachweis im Zeitraum »),
 *  montrée et réglable ici sous la clé fix:v2_tafel_nachweis_1221 (AUS : absente du catalogue). Lue par src/lib/v2Zufuhr.js#v2LnNachweisLaden. */
export const LN_NACHWEIS_SCHALTER = "fix:v2_tafel_nachweis_1221";
export const LN_NACHWEIS_TAGE = 7;
export const LN_FRISTEN = Object.freeze([
  { art: "relance", element: "ln_nachweis", einheit: "tage", hier: LN_NACHWEIS_TAGE, wo: "Lage: Leistungsnachweis fällig nach der Schicht (Nachweis im Zeitraum)" },
]);
/** C2-STUFE4 (23.12.2026) — les délais standard des Störungen (signale1216/signalStandard.js), réglables ici sous leur clé (AUS : absents, le standard vaut). */
export const signalFristenAn = () => { try { return schalterAn(SIGNAL_FRISTEN_SCHALTER) === true; } catch { return false; } };
/** Les Fristen réglées, lues pour de vrai si elles manquent ou ont plus de 10 minutes ; null si elles ne se lisent pas (le standard vaut). */
export async function fristenGelesen(jetzt = Date.now()) {
  if (!fristenWirkenAn() || VERWEIGERT || maWelt()) return FRISTEN;
  if (!FRISTEN || jetzt - GELESEN_AM >= FRISTEN_HALTEN_MS) { if (!LAEUFT) LAEUFT = lesen(); await LAEUFT; }
  return FRISTEN;
}
/** REGLER-100 (25.12.) : après un changement ; une lecture déjà partie peut encore porter l'ancienne valeur : on l'attend, puis on relit. */
export async function fristenNeuLesen() { if (LAEUFT) await LAEUFT; GELESEN_AM = 0; return fristenGelesen(); }
export const lnFristAn = () => { try { return schalterAn(LN_NACHWEIS_SCHALTER) === true; } catch { return false; } };

/** Le catalogue montré par le Regler : celui d'hier, plus les Fristen de F2B et de Q1, chacune sous sa clé (toutes
 *  éteintes : FRISTEN_KATALOG lui-même). */
export const fristenKatalog = () => {
  const f2b = f2bFristenAn(), q1 = q1KonzeptAn(), ln = lnFristAn(), sig = signalFristenAn();
  return f2b || q1 || ln || sig ? [...FRISTEN_KATALOG, ...(f2b ? F2B_FRISTEN : []), ...(q1 ? Q1_FRISTEN : []), ...(ln ? LN_FRISTEN : []), ...(sig ? SIGNAL_FRISTEN : [])] : FRISTEN_KATALOG;
};

/** fristWirkt, seulement sous la clé Q1 (les lecteurs ajoutés par Q1) : AUS, la valeur d'hier telle quelle. */
export function q1FristWirkt(art, element, hier, opt = {}) {
  if (!q1KonzeptAn()) return hier;
  return fristWirkt(art, element, hier, opt);
}

/** Q1 #67 · la portée (profil, projet) qu'un lecteur passe à fristWirkt — seulement sous la clé Q1 ; AUS : {} (firma seule, comme hier). */
export function q1Portee({ profil = null, projekt = null } = {}) {
  if (!q1KonzeptAn()) return {};
  const pk = (Array.isArray(projekt) ? projekt : [projekt]).map((x) => (x == null ? "" : String(x).trim())).filter(Boolean);
  return { ...(profil ? { profil: String(profil) } : {}), ...(pk.length ? { projekt: [...new Set(pk)] } : {}) };
}

/** HF1 ligne 12 (13.12) : la Stellschraube des huit conditions — combien de jours à l'avance elles bloquent des heures.
 *  Hors de FRISTEN_KATALOG (la liste de l'onglet Fristen reste celle d'hier) ; montrée sur la page des Glieder, réglée par
 *  la même porte (l'onglet Fristen, élément libre). */
export const BEDINGUNG_FRISTEN = Object.freeze([
  { art: "vorwarnung", element: "bedingung_vorlauf", einheit: "tage", hier: 28, wo: "Bedingungen: Vorlauf der Prüfung (alle acht)" },
]);

/** HF1 ligne 12 : le Vorlauf des conditions en jours (Frist « vorwarnung / bedingung_vorlauf », 1 à 90) ; clé AUS : 28. */
export const BEDINGUNG_VORLAUF_HIER = 28;
export function bedingungVorlauf() {
  const w = fristWirkt("vorwarnung", "bedingung_vorlauf", BEDINGUNG_VORLAUF_HIER, { einheit: "tage" });
  return Math.min(90, Math.max(1, Math.round(w)));
}
