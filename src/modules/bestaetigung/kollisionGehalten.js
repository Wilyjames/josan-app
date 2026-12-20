// ============================================================
//  M8.planung · nuit 21.11.2026 · lot n°72 — LA RÉPONSE GARDÉE N'EST PAS UN ÉCHEC.
//
//  MESURE n°66 (C) : un Mitarbeiter répond à deux Schichten dans un tunnel, même onglet. La 2e réponse lève
//  « Kollision (veraltet): state:conf2 » (lib/storage.js, sSet, garde n°428) — mais la saisie est GARDÉE dans
//  la file (grund « kollision »), sGet ressert les deux réponses, et au retour du réseau une écriture pose
//  les deux au serveur. L'écran, lui, annonçait un échec (toast d'erreur) et remettait la Schicht « offen ».
//
//  A. SANS clé — le toast : quand la réponse est gardée (`antwortGehalten`), l'écran dit la phrase d'attente
//     de la maison (WARTET_TEXT, lib/ehrlicheRueckmeldung.js). Toute autre erreur garde sa phrase.
//  B. SOUS CLÉ `read_from["bestaetigung:kollision_gehalten_1121"] = "an"` (AUS par défaut, carte illisible
//     comprise) — l'affichage : hooks.js ne remet pas l'affichage d'avant quand la réponse est gardée.
//     Fiche : docs/schalter/bestaetigung-kollision-gehalten-1121.md
//
//  Ce module ne fait que LIRE la file (ausstehendeSchreibungen, ausstandEintrag) : aucun keying, aucune écriture.
// ============================================================
import { tt } from "../../i18n.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";
import { WARTET_TEXT } from "../../lib/ehrlicheRueckmeldung.js";
import { schalterAn } from "../../lib/schalterKarte.js";
import { ausstandEintrag, ausstehendeSchreibungen } from "../../lib/storage.js";
import { eintragLesen } from "./homonymSchluessel.js";
import { sKey } from "./logic.js";

export const KOLLISION_GEHALTEN_SCHALTER = "bestaetigung:kollision_gehalten_1121";
const CONF2 = "state:conf2";

/** AUS par défaut ; une carte illisible vaut AUS. Seule la valeur « an » allume. */
export function kollisionGehaltenAn() {
  try { return schalterAn(KOLLISION_GEHALTEN_SCHALTER) === true; } catch { return false; }
}

/** La Schicht GARDÉE dans la file pour la réponse `status` de la personne (`name`, `maId`) à `schichtKey`, semaine
 *  `tag`, que la porte vient de refuser par `err` — ou null. Rendue seulement si : l'erreur est une Kollision ; la
 *  saisie de state:conf2 est en file avec le grund « kollision », sans attendre une décision (pas garée) ; et elle
 *  PORTE cette réponse (la ligne de la personne, la Schicht, le statut). Tout doute vaut null. */
export function gehalteneSchicht(err, tag, name, maId, schichtKey, status) {
  if (!err || err.kollision !== true || !tag || !schichtKey || !status) return null;
  try {
    const zeile = ausstehendeSchreibungen().find((x) => x && x.key === CONF2);
    if (!zeile || zeile.grund !== "kollision" || zeile.wartetAufBestaetigung) return null;
    const eintrag = ausstandEintrag(CONF2);
    if (!eintrag || eintrag.grund !== "kollision" || typeof eintrag.json !== "string") return null;
    const woche = eintragLesen(JSON.parse(eintrag.json), tag, name, maId || null);
    const schicht = woche && woche.schichten && woche.schichten[schichtKey];
    return schicht && schicht.st === status ? schicht : null;
  } catch { return null; }
}

/** La réponse `status` à la Schicht `e` de la semaine `week`, que la porte vient de refuser par `err`,
 *  est-elle GARDÉE dans la file ? Le juge est `gehalteneSchicht` (le même pour la cloche du n°96). */
export function antwortGehalten(err, week, e, status) {
  if (!week || !week.tag || !e) return false;
  try { return !!gehalteneSchicht(err, week.tag, e.name, e.maId || null, (err && typeof err.schichtKey === "string" && err.schichtKey && err.gesteSchichtKey === sKey(e) && err.schichtKey) || sKey(e), status); } catch { return false; }   // n°235 (joint à CONF2-1) : la clé où la porte a écrit — seulement pour le geste de CETTE Schicht — sinon celle de l'écran
}

// n°98 (21.11, voie 2) — LES TEXTES DE LA PORTE, DITS AU TRAVAILLEUR. Aux points d'appel du travailleur seulement
// (carte du plan, « Ganze Woche bestätigen », cloche) : tutoiement, aucune clé technique, une consigne utile.
// lib/fehlerKlartext.js (règles communes au bureau) n'est pas touché. Toute autre erreur garde son texte.
export const ANTWORT_PLAN_GEAENDERT = "Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.";
export const ANTWORT_EINTRAG_GEAENDERT = "Deine Antwort wurde nicht übernommen, weil dein Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen.";
export const ANTWORT_FREMDE_SCHICHT = "Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen.";
export const ANTWORT_NICHT_GESPEICHERT = "Deine Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten.";
// n°256 (M3, 22.11.2026) — LE VOUVOIEMENT. Règle du propriétaire : on vouvoie le travailleur. Sous la clé
// `read_from["bestaetigung:gehalten_sie_1122"] = "an"` (AUS par défaut, carte illisible comprise), antwortFehlerText
// rend les textes en « Sie » ; AUS : les 4 constantes ci-dessus, au caractère près. Fiche :
// docs/schalter/bestaetigung-gehalten-sie-1122.md
export const GEHALTEN_SIE_SCHALTER = "bestaetigung:gehalten_sie_1122";
export function gehaltenSieAn() {
  try { return schalterAn(GEHALTEN_SIE_SCHALTER) === true; } catch { return false; }
}
export const ANTWORT_PLAN_GEAENDERT_SIE = "Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen.";
export const ANTWORT_EINTRAG_GEAENDERT_SIE = "Ihre Antwort wurde nicht übernommen, weil Ihr Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen.";
export const ANTWORT_FREMDE_SCHICHT_SIE = "Keine Berechtigung — diese Schicht gehört nicht zu Ihnen. Bitte die Einsatzplanung fragen.";
export const ANTWORT_NICHT_GESPEICHERT_SIE = "Ihre Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten.";
/** Le texte d'une erreur de la porte de la réponse, pour le travailleur. */
export function antwortFehlerText(err) {
  const t = String((err && err.message) || ""), sie = gehaltenSieAn();   // n°256 : AUS = les textes d'avant
  if (/^Kollision \(mehrdeutig\): /.test(t)) return tt(sie ? ANTWORT_EINTRAG_GEAENDERT_SIE : ANTWORT_EINTRAG_GEAENDERT);
  if (/^Kollision(?: \(veraltet\))?: \S+$/.test(t)) return tt(sie ? ANTWORT_PLAN_GEAENDERT_SIE : ANTWORT_PLAN_GEAENDERT);
  if (/^Keine Berechtigung — .*fremder Eintrag\b/.test(t)) return tt(sie ? ANTWORT_FREMDE_SCHICHT_SIE : ANTWORT_FREMDE_SCHICHT);
  if (/^Nicht gespeichert: \S+ — der Server hat die Änderung nicht übernommen\./.test(t)) return tt(sie ? ANTWORT_NICHT_GESPEICHERT_SIE : ANTWORT_NICHT_GESPEICHERT);
  return tt(fehlerKlartext(err));   // J2 (13.12, Z1 d) : l'erreur ordinaire en allemand clair (lib/fehlerKlartext.js), jamais le rohtext
}

/** n°97 — « Ganze Woche bestätigen » : TOUTES les Schichten du clic (`liste`) sont-elles portées « bestaetigt » par la
 *  saisie gardée ? Une seule qui manque, une liste vide : faux. */
export function wocheGehalten(err, week, liste) {
  return Array.isArray(liste) && liste.length > 0 && liste.every((e) => antwortGehalten(err, week, e, "bestaetigt"));
}
/** n°97 — les arguments du toast de la semaine : le crochet (hooks.js) a marqué l'erreur `wocheGehalten` quand la
 *  semaine est gardée ; sinon le texte de l'erreur, en toast d'erreur — exactement l'appel d'avant. */
export function wocheFehlerMeldung(err) {
  return err && err.wocheGehalten === true ? [tt(WARTET_TEXT)] : [antwortFehlerText(err), "err"];
}

/** Les arguments du toast après un refus de la porte : la phrase d'attente (toast neutre) si la réponse est
 *  gardée ; sinon le texte de l'erreur, en toast d'erreur — exactement l'appel d'avant. */
export function antwortFehlerMeldung(err, week, e, status) {
  return antwortGehalten(err, week, e, status) ? [tt(WARTET_TEXT)] : [antwortFehlerText(err), "err"];
}

// n°198 (21.11.2026) — LA LIGNE DE CHAT « ✕ ABGELEHNT » DU REFUS GARDÉ. MaPlan.jsx (`antworte`) l'ajoute dans le
// `try`, après l'écriture réussie ; pour un refus GARDÉ en file (Kollision veraltet), le `catch` l'ajoute aussi sous
// cette clé (AUS = aujourd'hui) : la Disposition a le message « à traiter » au Postfach. Seule « an » allume.
export const GEHALTEN_CHATZEILE_SCHALTER = "bestaetigung:gehalten_chatzeile_1121";
export function gehaltenChatzeileAn() {
  try { return schalterAn(GEHALTEN_CHATZEILE_SCHALTER) === true; } catch { return false; }
}
