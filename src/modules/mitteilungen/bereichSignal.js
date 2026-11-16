// ============================================================
//  04.11.2026 · AUD-D05-G2-006 (Audit, Lot A2 perf) — LE CHAT SE LIT À
//  L'OUVERTURE DU BEREICH « Nachrichten », PAS AU MONTAGE DE LA VUE.
//
//  Mesure (g2, Einsatzleiter, staging) : Mitteilungen à froid 4,1 s médiane,
//  7,0 s p95. Les trois bausteine du Bereich « Nachrichten » restent MONTÉS
//  sous « Anfragen » (styles/mitteilungen.js les masque seulement, pour garder
//  le fil ouvert et le brouillon) — et le Baustellen-Chat lisait au montage les
//  badges de TOUS les fils de la semaine (useSchichtUnread : un fil entier par
//  fil en KV, ou chat_faden_bilanz), pour un écran que personne ne regardait.
//
//  Ce signal dit si le Bereich « Nachrichten » a été OUVERT depuis le montage
//  de la Zentrale (une fois ouvert, il reste lu : revenir aux Anfragen ne jette
//  rien). Avant que la Zentrale ne parle, il lit le Bereich mémorisé sur
//  l'appareil — la même clef que la Zentrale. Seul un baustein monté DANS la
//  Zentrale le consulte (prop `imZentrum`) : ailleurs, rien ne change.
// ============================================================
import { useSyncExternalStore } from "react";

export const BEREICH_SPEICHER = "josan-mitteilungen-bereich";

/** Le Bereich mémorisé sur l'appareil (« anfragen » par défaut). */
export const leseBereich = () => {
  try { const v = globalThis.localStorage && globalThis.localStorage.getItem(BEREICH_SPEICHER); return v === "nachrichten" ? v : "anfragen"; }
  catch { return "anfragen"; }
};

let offen = null;   // null = la Zentrale n'a pas encore parlé
const hoerer = new Set();
const melden = () => { for (const f of [...hoerer]) { try { f(); } catch { /* un auditeur ne bloque rien */ } } };

/** La Zentrale annonce son Bereich (effet), ou `null` à son démontage. */
export function mzBereichMelden(bereich) {
  const neu = bereich == null ? null : (offen === true || bereich === "nachrichten");
  if (neu === offen) return;
  offen = neu; melden();
}

/** Le Bereich « Nachrichten » a-t-il été ouvert (ou est-il mémorisé ouvert) ? */
export function nachrichtenOffen() { return offen != null ? offen : leseBereich() === "nachrichten"; }

export function useNachrichtenOffen(an = true) {
  const ist = useSyncExternalStore((f) => { hoerer.add(f); return () => hoerer.delete(f); }, nachrichtenOffen, nachrichtenOffen);
  return !an || ist;
}

/** Banc : comme au chargement de la page. */
export function _bereichSignalFuerBank() { offen = null; hoerer.clear(); }
