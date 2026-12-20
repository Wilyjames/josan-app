// ============================================================
//  M10-B4 · 04.12.2026 — INTERRUPTEUR `rechte:rt_wieder_lesen_1204` (AUS par défaut).
//
//  Transmis par B5 (B/echtzeit-nav.md ligne 3) ; décision de la propriétaire
//  relayée par M10 : la relecture des droits au RETOUR du canal « rechte_rt »
//  est un comportement neuf, donc sous une clé neuve AUS.
//  Un droit changé pendant que le canal était refusé ou fermé (CHANNEL_ERROR,
//  TIMED_OUT, CLOSED non voulu) n'arrivait jamais : rien ne le relisait au
//  retour (SUBSCRIBED), et le profil gardait l'ancien droit jusqu'au
//  rechargement. Sous « an », le retour après un trou relit la table par le
//  même chemin que l'événement temps réel (débounce compris).
//  AUS (absente, toute autre valeur que « an », carte illisible) : aucune
//  lecture de plus — le comportement d'avant, à l'identique.
//  Lecteur pur de la carte (lib/schalterKarte.js) : rechte.js n'importe pas
//  backendFlag (cycle de modules).
//  Fiche : docs/schalter/rechte-rt-wieder-lesen-1204.md.
// ============================================================
import { readFromKarte } from "./schalterKarte.js";

export const RECHTE_RT_WIEDER_LESEN_SCHALTER = "rechte:rt_wieder_lesen_1204";

/** `true` seulement si read_from["rechte:rt_wieder_lesen_1204"] vaut exactement "an". */
export function rechteRtWiederLesenAn() {
  try { return readFromKarte()[RECHTE_RT_WIEDER_LESEN_SCHALTER] === "an"; } catch { return false; }
}
