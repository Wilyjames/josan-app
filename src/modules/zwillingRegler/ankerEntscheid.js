// ============================================================
//  MESURE (Z1, 13.12.2026) — LES TROIS RATTACHEMENTS INCERTAINS, TRANCHÉS AVEC LEUR PREUVE (demande de Z1 après la ligne 183).
//  anker.js et ses copies SQL (20261213030000, 20261213110000) restent tels qu'ils ont été posés (les bancs les comparent à
//  l'octet) ; la décision s'ajoute ici et dans public.zwilling_anker_entscheid (migration 20261213631300), jumelles.
//  AUCUN destinataire ne bouge : fahrzeug_bedarf et rechnung_fehlt sont des règles (le drapeau « sicher » n'y route rien) ;
//  chat_nachricht prend le chemin « destinataire nommé par l'acte » (le fil, l'Abteilung — ceux de la propriétaire, 12.09).
//  La preuve cite le catalogue (docs/ZWILLING-1213/KATALOG-1213.json) ou le code, mot pour mot.
// ============================================================
export const ANKER_ENTSCHEID = Object.freeze([
  Object.freeze({ art: "regel", element: "fahrzeug_bedarf", id: "0aa9c4414f", sicher: true, weg: null,
    beweis: "Die Zeile 0aa9c4414f nennt die Regel im Auslöser: „Plan: Auto-Bedarf ohne passendes Fahrzeug (Regel fahrzeug_bedarf, Glocke fz_bedarf)“. 76bd9e971d ist die Zeile der Glocke fz_bedarf („Meldung typ „fz_bedarf““), dort schon als Glocke verankert — keine zweite Zeile der Regel." }),
  Object.freeze({ art: "regel", element: "rechnung_fehlt", id: "8e2257e6bd", sicher: true, weg: null,
    beweis: "Die Zeile 8e2257e6bd nennt die Regel im Auslöser: „Regel rechnung_fehlt (C2-Schalter)“. bc748aacbf („aktive Baustelle ohne Rechnung“) nennt keine Regel: Doppel, nie zusammengelegt." }),
  Object.freeze({ art: "glocke", element: "chat_nachricht", id: "ca24cb7af2", sicher: true, weg: "vom_akt",
    beweis: "Code notifications/ereignisse.js (CHAT_NACHRICHT_TYP): ein Typ für beide Richtungen des Fadens, Empfänger = empfaengerRollen / empfaengerMaIds des Fadens, der Absender ausgenommen — der Empfänger kommt aus dem Akt. Die Zeile ca24cb7af2 („Mitarbeiter-Nachricht wartet“) ist die wartende Nachricht, die die Glocke meldet. Weg: vom Akt (Empfänger der Eigentümerin vom 12.09 bleiben)." }),
]);

/** Les rattachements effectifs : ceux d'anker.js, sûrs après décision. */
export function entschiedeneUnsicher(art) {
  return new Set(ANKER_ENTSCHEID.filter((e) => e.art === art && e.sicher).map((e) => e.element));
}
