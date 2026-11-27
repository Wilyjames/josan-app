// ============================================================
//  TAGESBERICHT · F4b — LA DICTÉE EN LIGNE DU NAVIGATEUR (clé CLIENT `tagesbericht:diktat_online`, EN PLUS de
//  `tagesbericht:modul` et de `tagesbericht:diktat` ; fiche docs/schalter/tagesbericht-diktat-online.md).
//
//  DÉCISION DE LA GESCHÄFTSFÜHRUNG DU 27.11.2026, en connaissance de cause : « un micro visible partout ». Quand la
//  reconnaissance SUR L'APPAREIL n'est pas prête (Chrome et Edge au PC ne la proposent pas), la dictée passe par la
//  reconnaissance EN LIGNE du navigateur (`SpeechRecognition` / `webkitSpeechRecognition` SANS processLocally) :
//  l'audio part alors chez le fournisseur du navigateur (Google pour Chrome, Microsoft pour Edge). Josan n'envoie
//  rien elle-même : aucune requête propre, aucun enregistrement, aucune transcription stockée.
//
//  LE CHEMIN LOCAL RESTE PRÉFÉRÉ : `diktatWeg()` (au clic seulement) rend « lokal » si diktat.lokalBereitEinmal()
//  répond vrai, sinon « online » si la classe existe, sinon null (Firefox : aucun micro, rien ne casse).
//
//  ACCORD DISTINCT, par personne et par appareil, retirable : `localStorage["tagesbericht:diktat_online"] = "ja"`
//  (l'accord local `tagesbericht:diktat` ne vaut PAS pour le mode en ligne). Sans lui, aucun objet de reconnaissance
//  n'est créé, aucun son ne part.
//
//  SÉCURITÉ (r3) : rien ici ne s'exécute au montage. `onlineMoeglich()` lit seulement si la classe existe (aucun appel) ;
//  l'objet de reconnaissance n'est créé que par `onlineDiktieren()`, appelé au clic sur le micro.
// ============================================================
import { erkennerKlasse, lokalBereitEinmal, DIKTAT_SPRACHE } from "./diktat.js";
import { tagesberichtDiktatOnlineAn } from "./schalter.js";

/** La clé de l'accord au mode en ligne sur cet appareil (même nom que la clé de read_from, comme N9 pour la dictée locale). */
export const DIKTAT_ONLINE_ZUSTIMMUNG_KEY = "tagesbericht:diktat_online";
/** Le texte de l'accord (proposition validée par la GF, 27.11.2026). */
export const DIKTAT_ONLINE_ZUSTIMMUNG_TEXT = "Diktat über den Browser: Ihre Sprache wird zur Erkennung an den Anbieter Ihres Browsers (z. B. Google bei Chrome, Microsoft bei Edge) übertragen. Josan speichert keine Aufnahme — nur den Text, den Sie übernehmen. Sie können das jederzeit hier widerrufen.";

const fenster = () => (typeof window === "undefined" ? null : window);

/** ZUSTIMMUNG IM TEAM (décision de la Geschäftsleitung du 27.11.2026) : sous la clé `tagesbericht:diktat_online`,
 *  l'accord est donné pour toute l'équipe — aucun dialogue par personne (ni en ligne, ni local), aucune Leiste de
 *  retrait. Clé éteinte : faux, l'accord par appareil d'hier s'applique tel quel. */
export function teamZustimmung() {
  try { return tagesberichtDiktatOnlineAn() === true; } catch { return false; }
}

/** Le navigateur a-t-il une classe de reconnaissance ? Lecture d'une propriété, AUCUN appel (pas de sonde). */
export function onlineMoeglich(w = fenster()) {
  return typeof erkennerKlasse(w) === "function";
}

/** Le chemin à prendre, AU CLIC seulement : « lokal » (préféré), « online », ou null (aucune API). */
export async function diktatWeg({ w = fenster() } = {}) {
  let lokal = false;
  try { lokal = (await lokalBereitEinmal({ w })) === true; } catch { lokal = false; }
  if (lokal) return "lokal";
  return onlineMoeglich(w) ? "online" : null;
}

/** L'accord au mode en ligne : true / false ; null quand le stockage ne répond pas. */
export function onlineZustimmungLesen(speicher) {
  if (!speicher || typeof speicher.getItem !== "function") return null;
  try { return speicher.getItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY) === "ja"; } catch { return null; }
}

const zuhoerer = new Set();
/** S'abonner aux changements de l'accord en ligne (tous les micros de l'écran). Rend le désabonnement. */
export function onlineZustimmungAbonnieren(fn) {
  if (typeof fn !== "function") return () => {};
  zuhoerer.add(fn);
  return () => { zuhoerer.delete(fn); };
}

/** Donner (ja) ou retirer l'accord en ligne. Rend vrai si le stockage l'a pris ; prévient alors tous les micros. */
export function onlineZustimmungSetzen(speicher, ja) {
  if (!speicher || typeof speicher.setItem !== "function") return false;
  try { if (ja) speicher.setItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY, "ja"); else speicher.removeItem(DIKTAT_ONLINE_ZUSTIMMUNG_KEY); } catch { return false; }
  for (const fn of [...zuhoerer]) { try { fn(); } catch { /* un micro ne casse pas les autres */ } }
  return true;
}

/**
 *  UNE DICTÉE EN LIGNE (reconnaissance du navigateur). Même contrat que diktat.lokalDiktieren : `{ stop, verwerfen }`,
 *  `onText(text, endgueltig)`, `onEnde(grund)` — « ende », « nicht_verfuegbar », « nicht_erlaubt » (pas d'accord en
 *  ligne et pas de `team` — teamZustimmung() — : RIEN n'est créé), « verworfen », « fehler:<code> » (network, not-allowed, no-speech, …).
 *  processLocally n'est JAMAIS posé ici ; lang de-DE ; interimResults pour l'aperçu ; continuous false (arrêt après
 *  un silence, ou au clic).
 */
export function onlineDiktieren({ w = fenster(), speicher = null, onText, onEnde, team = false } = {}) {
  const nichts = { stop: () => {}, verwerfen: () => {} };
  const sag = (g) => { if (typeof onEnde === "function") { try { onEnde(g); } catch { /* l'écran ne casse pas la dictée */ } } };
  const Rek = erkennerKlasse(w);
  if (typeof Rek !== "function") { sag("nicht_verfuegbar"); return nichts; }
  if (team !== true && onlineZustimmungLesen(speicher) !== true) { sag("nicht_erlaubt"); return nichts; }
  let erkenner;
  try { erkenner = new Rek(); } catch { sag("fehler:start"); return nichts; }
  erkenner.lang = DIKTAT_SPRACHE;
  erkenner.interimResults = true;
  erkenner.continuous = false;
  erkenner.maxAlternatives = 1;
  let fertig = false, still = false;
  const ende = (g) => { if (fertig) return; fertig = true; erkenner.onresult = null; erkenner.onerror = null; erkenner.onend = null; sag(g); };
  erkenner.onresult = (ev) => {
    if (fertig || still) return;
    let text = "", endgueltig = false;
    const res = (ev && ev.results) || [];
    for (let i = (ev && ev.resultIndex) || 0; i < res.length; i++) {
      const x = res[i];
      text += (x && x[0] && x[0].transcript) || "";
      if (x && x.isFinal) endgueltig = true;
    }
    if (typeof onText === "function") { try { onText(text, endgueltig); } catch { /* idem */ } }
  };
  erkenner.onerror = (ev) => ende("fehler:" + String((ev && ev.error) || "unbekannt"));
  erkenner.onend = () => ende("ende");
  try { erkenner.start(); } catch { ende("fehler:start"); return nichts; }
  const stop = () => { if (fertig) return; try { erkenner.stop(); } catch { ende("ende"); } };
  const verwerfen = () => { if (fertig) return; still = true; try { erkenner.abort(); } catch { /* fin quand même */ } ende("verworfen"); };
  return { stop, verwerfen };
}

/** Le texte dicté inséré AU CURSEUR (`stelle` = [début, fin] de la sélection, bornée) ; sans stelle, à la fin.
 *  Une espace de part et d'autre si le texte voisin n'en a pas. Pur. */
export function textEinsetzen(alt, neu, stelle) {
  const a = String(alt == null ? "" : alt), t = String(neu == null ? "" : neu).trim();
  if (!t) return a;
  let s = a.length, e = a.length;
  if (Array.isArray(stelle) && Number.isFinite(stelle[0])) {
    s = Math.max(0, Math.min(a.length, stelle[0]));
    e = Math.max(s, Math.min(a.length, Number.isFinite(stelle[1]) ? stelle[1] : s));
  }
  const vor = a.slice(0, s), nach = a.slice(e);
  const links = vor && !/\s$/.test(vor) ? " " : "";
  const rechts = nach && !/^\s/.test(nach) ? " " : "";
  return vor + links + t + rechts + nach;
}
