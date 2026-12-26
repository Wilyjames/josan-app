// ============================================================
//  H3 · contrôle de la prod (06.11.2026) — UN MOIS QU'ON N'A PAS PU LIRE
//  N'EST PAS UN MOIS OUVERT.
//
//  Trois portes de geste (durchfuehrung `korrekturKontext`, zeitbefund
//  `abschlussKontext`, ln dossier `monatGeschlossen`) lisaient le
//  Monatsabschluss avec la même indulgence : `sGet` ne jette pas, une lecture
//  tombée rend le repli `{}`, et le mois passait pour ouvert — une correction
//  d'un mois payé passait sans le droit ni le motif. Décision (b) du
//  coordinateur : « inconnu » applique AUX GESTES la règle du mois clos (le
//  rôle et un motif, exactement comme pour un mois fermé), et le message dit
//  la vérité : « nicht lesbar … wie geschlossen behandelt », jamais
//  « geschlossen ». La certitude se lit à la porte du magasin, comme H1.3 du
//  hotfix : `frischGelesen` (le serveur a répondu) et `leseFehlerFuer` (la
//  lecture est tombée). Les écrivains de fond de la Fahrgemeinschaft gardent
//  leur option `{ hintergrund }` (fahrgemeinschaft/repository.js:54).
// ============================================================
import { frischGelesen } from "../../lib/storage.js"; import * as speicher from "../../lib/storage.js"; import { monatUngelesenAn, standFehlt, UNGELESEN_SATZ } from "../../lib/monatUngelesen1224.js";
import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { berlinTag } from "../../lib/dates.js";

export const ABSCHLUSS_SCHLUESSEL = "state:monatsabschluss";   // = ABSCHLUSS_KEY (./repository.js), sans importer le dépôt (pas de cycle)

export const MONAT_UNLESBAR = "Stand des Monatsabschlusses nicht lesbar — wie geschlossen behandelt";

/** Vrai quand la dernière lecture du Monatsabschluss a abouti au serveur. */
export function monatSicherGelesen() {
  return frischGelesen(ABSCHLUSS_SCHLUESSEL) && !leseFehlerFuer(ABSCHLUSS_SCHLUESSEL);
}

// M1.ba-04 (11.11, geste terrain « Durchführung hors ligne », ba04-9) — la même règle que M1.ba-01 pour
// zeitbefund (abschlussKontext) : l'APPAREIL se dit hors ligne, le mois est le mois EN COURS (il ne se clôt
// qu'une fois terminé) et la lecture a rendu une réponse (la dernière valeur connue dit « pas clos ») →
// le mois n'est pas « illisible » : le constat part en file comme toute saisie hors ligne. Mois passé, ou
// lecture tombée appareil EN LIGNE : décision (b) inchangée.
const geraetOffline = () => { try { if (typeof navigator !== "undefined" && navigator.onLine === false) return true; } catch { return false; } try { return speicher.netzStummJetzt() === true; } catch { return false; } };   // Z3 26.12 : der Tunnel zählt wie « kein Netz » (netz:nicht_warten_1226)

/** Vrai quand un mois « pas sûrement lu » peut quand même passer pour ouvert : mois en cours, appareil hors ligne. */
export function laufenderMonatOffline(monat, { gelesen = true, heute = berlinTag(new Date()) } = {}) {
  return !!gelesen && /^\d{4}-\d{2}$/.test(String(monat || "")) && String(monat) === String(heute || "").slice(0, 7) && geraetOffline();
}

/** Le résultat de `korrekturPruefen` d'un mois traité comme clos parce
 *  qu'illisible : mêmes exigences, mais chaque refus dit pourquoi. */
const PROFIL_NEIN = /^dieses Profil darf /;   // durchfuehrung/abschluss.js#korrekturPruefen
export function alsGeschlossenUnlesbar(unlesbar, kontext, monat = "") {
  // 24.12 : mois pas lu, donc peut-être ouvert, où ce profil a le droit d'écrire. Le refus dit la panne, pas « dieses Profil darf … nicht ».
  if (kontext && (unlesbar || standFehlt(monat)) && !monatUngelesenAn() && (kontext.fehler || []).some((f) => PROFIL_NEIN.test(f)))
    return { ...kontext, monatUnlesbar: true, fehler: [`${MONAT_UNLESBAR} — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann.`] };
  if (!unlesbar || !kontext) return kontext; if (monatUngelesenAn()) return { ...kontext, monatUnlesbar: true, fehler: (kontext.fehler || []).length ? [UNGELESEN_SATZ] : [], ...(kontext.hinweis ? { hinweis: UNGELESEN_SATZ } : {}) };   // 24.12 : pas de « Grund ist Pflicht » sur un mois pas lu
  return { ...kontext, monatUnlesbar: true,
    fehler: (kontext.fehler || []).map((f) => `${MONAT_UNLESBAR}: ${f} — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann.`),   // P012-3 (11.11) : le refus dit aussi quoi faire (hors ligne, la ligne n'a pas de champ Grund)
    // tour 2 : le texte montré AVANT de valider (befehle.metier.js) ne dit pas « abgeschlossen » non plus
    // tour 4 : et il ne renvoie pas au Nachtrag, que la même panne ferme (zeitbefund, abrechnungNachtragen)
    ...(kontext.hinweis ? { hinweis: `${MONAT_UNLESBAR} — bitte erneut versuchen, sobald der Monatsabschluss gelesen werden kann.` } : {}) };
}
