// ============================================================
//  LES MOTS DE CHAQUE CHAÎNE — à part du composant, et pour la même raison
//  que `anker.js` juste à côté.
//
//  `react-refresh/only-export-components` refuse qu'un fichier de composant
//  exporte autre chose qu'un composant : le rechargement à chaud ne sait pas
//  quoi faire d'une constante, et il remonte tout le module, ce qui fait
//  perdre l'état de l'écran sous les doigts de qui travaille. La maison a
//  déjà sorti ses ancres pour ce motif (`modules/ketten/anker.js`,
//  `modules/pflichten/anker.js`, `nachweisAnker.js`) ; cette table suit.
//
//  UNE SEULE TABLE, DEUX LECTEURS : le bloc qui peint et le banc qui mesure
//  ce qu'il peint. Un titre recopié dans le banc n'aurait prouvé que
//  lui-même.
//
//  CE SONT DES CLÉS DE TRADUCTION, pas des phrases. Elles sont nues, sans
//  nombre et sans nom propre : ce qui change d'une chaîne à l'autre voyage
//  à côté, jamais dans la clé.
// ============================================================
import { KETTE_NEUER_AUFTRAG } from "../../lib/ketten/neuerAuftrag.js";
import { KETTE_AUFNAHME } from "../../lib/ketten/aufnahme.js";
import { KETTE_AUDIT_PROBE } from "../../lib/ketten/auditProbe.js";

/** Le titre et les deux gestes de chaque chaîne (clés de traduction).
 *
 *  UNE CHAÎNE ABSENTE DE CETTE TABLE N'EST PAS UNE CHAÎNE SANS MOTS : c'est
 *  une chaîne que le catalogue ne connaît pas. Le bloc qui la reçoit se
 *  refuse et le dit, au lieu de peindre son code en toutes lettres. */
export const AUFGABEN_KETTE_TEXT = Object.freeze({
  [KETTE_NEUER_AUFTRAG]: { titel: "Neue Baustelle aus dem Auftrag", knopf: "Baustelle aus dem Auftrag anlegen", oeffnen: "Kette vorbereiten" },
  [KETTE_AUFNAHME]: { titel: "Aufnahme einer Person", knopf: "Aufnahme starten", oeffnen: "Kette vorbereiten" },
  [KETTE_AUDIT_PROBE]: { titel: "Audit-Probe als Kette", knopf: "Audit-Probe als Kette vorbereiten", oeffnen: "Kette vorbereiten" },
});
