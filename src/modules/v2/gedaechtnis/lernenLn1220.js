// ============================================================
//  V2 · GEDÄCHTNIS · lernenLn1220.js (compte 3, 20.12.2026) — LES PIÈCES POUR L'APPRENTISSAGE : SEMAINE DE PRESTATION ET
//  DATE DE RÉCEPTION. Concept V2 §15.1, « Correction de conception » point 1 (garder pour chaque observation le lundi de la
//  semaine ISO avec son année) et point 5 (l. 1148, RESTE-CONCEPT-1220 ref 15-12) : « Relier les pièces à la semaine de
//  prestation lorsque cette identité existe. Garder la date de réception pour mesurer les délais. »
//  Clé concept:v2_lernen_ln_1220, AUS par défaut : `lernenLn` ne calcule rien et rend « nicht gelesen ».
//  LECTURE SEULE, sur les données DÉJÀ LUES : la réponse de la lecture du retour des Leistungsnachweise (rpc
//  v2_ln_ruecklauf_lesen, clé concept:v2_ln_ruecklauf_1219 : par pièce le jour de la Schicht, la version, la date de remise) et,
//  quand un lecteur les fournit, les justificatifs dans la même forme. Aucun lecteur de justificatifs avec un jour de prestation
//  n'existe aujourd'hui : « nicht gelesen ». Aucun appel, aucune écriture, aucun identifiant, aucune personne, aucun montant.
//  Par semaine de prestation et par sorte de pièce : pièces, reçues, sans réception (« nicht gelesen », jamais une date
//  inventée), chaque date de réception GARDÉE (jour de Berlin), le délai en jours, la médiane sur la première remise.
//  Aucun fichier de l'app n'importe ce module (banc). Importe seulement la carte des clés et le kern (pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { isoWoche, istIsoTag, berlinTeile, MS_JE_MINUTE } from "../kern/zeit.js";

export const LERNEN_LN_SCHALTER = "concept:v2_lernen_ln_1220";
export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
export const BELEGE_OHNE_LESER = "Belege: nicht gelesen (kein Leser mit Leistungstag)";
export const ARTEN = Object.freeze({ ln: "Leistungsnachweis", beleg: "Beleg" });

/** La clé : seul « an » allume. */
export const lernenLnAn = (karte = schalterAn) => { try { return karte(LERNEN_LN_SCHALTER) === true; } catch { return false; } };

const TAG_MS = 86400000;
const datum = (iso) => `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}`;   // TT.MM.JJJJ
const tage = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / TAG_MS);

/** La semaine de prestation d'un jour ISO : lundi, année ISO, numéro ; illisible → null. */
export function leistungswoche(tag) {
  if (!istIsoTag(tag)) return null;
  const w = isoWoche(tag);
  return { montag: w.montag, jahr: w.jahr, woche: w.woche, text: `KW ${String(w.woche).padStart(2, "0")}/${w.jahr} (ab ${datum(w.montag)})` };
}
/** Le jour de réception (Berlin) d'un instant ISO ; absent ou illisible → null. */
export function empfangTag(iso) {
  const t = Date.parse(typeof iso === "string" ? iso : "");
  return Number.isFinite(t) ? berlinTeile(Math.floor(t / MS_JE_MINUTE)).tag : null;
}
function median(xs) {
  if (!xs.length) return NICHT_GEMESSEN;
  const s = [...xs].sort((a, b) => a - b); const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

/**
 * Les pièces lues → une observation par semaine de prestation. PUR.
 * @param roh  { zeilen: [{ tag, eingereicht_am, version? }] } — la réponse déjà lue ; autre chose → « nicht gelesen »
 * @param art  libellé allemand de la sorte de pièce
 */
export function stueckeJeWoche(roh, art) {
  if (!roh || !Array.isArray(roh.zeilen)) return { gelesen: false, art, text: NICHT_GELESEN };
  const je = new Map(); let ohneWoche = 0;
  for (const z of roh.zeilen) {
    const w = z && typeof z === "object" ? leistungswoche(z.tag) : null;
    if (!w) { ohneWoche += 1; continue; }
    if (!je.has(w.montag)) je.set(w.montag, { ...w, stuecke: 0, empfangen: 0, ohneEmpfang: 0, empfaenge: [], erst: [] });
    const o = je.get(w.montag);
    o.stuecke += 1;
    const e = empfangTag(z.eingereicht_am);
    if (!e) { o.ohneEmpfang += 1; continue; }
    const version = Number.isInteger(z.version) && z.version >= 1 ? z.version : 1;
    const verzug = tage(z.tag, e);
    o.empfangen += 1;
    o.empfaenge.push({ leistungstag: z.tag, empfangen: e, text: datum(e), verzugTage: verzug, korrigiert: version > 1 });
    if (version === 1 && verzug >= 0) o.erst.push(verzug);   // première remise seulement : une pièce corrigée garde la date de sa dernière remise
  }
  const wochen = [...je.values()].sort((a, b) => (a.montag < b.montag ? -1 : 1)).map(({ erst, ...o }) => ({
    ...o,
    empfaenge: o.empfaenge.sort((a, b) => (a.empfangen < b.empfangen ? -1 : a.empfangen > b.empfangen ? 1 : 0)),
    medianTage: median(erst),
    ohneEmpfangText: o.ohneEmpfang ? `${o.ohneEmpfang} ohne Eingang: Eingangsdatum ${NICHT_GELESEN}` : null,
  }));
  return { gelesen: true, art, wochen, ohneWoche, ohneWocheText: ohneWoche ? `${ohneWoche} ohne Leistungstag: Leistungswoche ${NICHT_GELESEN}` : null };
}

/**
 * L'entrée de l'apprentissage. `ln` = la réponse DÉJÀ LUE du retour des LN ; `belege` = celle d'un lecteur de justificatifs
 * (aucun aujourd'hui). Clé AUS → « nicht gelesen », rien n'est calculé. Jamais d'appel, jamais d'écriture.
 */
export function lernenLn(eingabe = {}, { karte = schalterAn } = {}) {
  if (!lernenLnAn(karte)) return { gelesen: false, text: NICHT_GELESEN, schreibt: false };   // la clé d'abord : AUS, l'entrée n'est pas lue
  const { ln = null, belege = null } = eingabe && typeof eingabe === "object" ? eingabe : {};
  const b = belege && Array.isArray(belege.zeilen) ? stueckeJeWoche(belege, ARTEN.beleg) : { gelesen: false, art: ARTEN.beleg, text: BELEGE_OHNE_LESER };
  return { gelesen: true, ln: stueckeJeWoche(ln, ARTEN.ln), belege: b, schreibt: false };
}
