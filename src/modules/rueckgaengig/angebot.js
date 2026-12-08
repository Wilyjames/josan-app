// ============================================================
//  T29 · 12.11.2026 — « RÜCKGÄNGIG » SUR LE TOAST, 8 SECONDES.
//
//  Constat (prod @bcf6e6d236) : `toast()` (App.jsx:1197-1199) ne porte QUE du
//  texte. Un geste qui retire quelque chose — une Schicht supprimée, une
//  Baustelle archivée, une ligne retirée — ne se reprend donc nulle part, sauf
//  à retrouver la corbeille. UN seul endroit de l'app sait déjà se défaire :
//  le bandeau de la duplication (App.jsx:12011-12013, `dupRueckgaengig`), et il
//  le fait bien : il compare ce qui est en base à ce qu'il a écrit, et il
//  REFUSE de défaire si quelqu'un a touché entre-temps.
//
//  Ce fichier généralise cette règle-là, sans rien supposer du geste :
//   ① une offre d'annulation vit 8 s (RUECKGAENGIG_MS) et pas plus ;
//   ② l'annulation passe par la MÊME porte que le geste (`zurueck`, fournie
//      par l'appelant — jamais une porte neuve, jamais un DELETE) ;
//   ③ avant de défaire, on relit l'état (`standJetzt`) et on le compare à ce
//      que le geste a écrit (`stand`) : différent → on ne défait rien et on
//      le dit. C'est la garde de `dupRueckgaengig`, mot pour mot.
//
//  INTERRUPTEUR `read_from["ui:toast_rueckgaengig"]`, STANDARD AUS : éteint,
//  `toastRueckgaengigAn()` rend false et chaque appelant garde son toast
//  d'aujourd'hui, byte pour byte. A l'allume après la preuve.
//
//  Pur : aucun React, aucun réseau, aucune horloge cachée (`jetzt` est un
//  argument) — un banc le joue sans navigateur.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { fehlerKlartext } from "../../lib/fehlerKlartext.js";

export const TOAST_RUECKGAENGIG_SCHALTER = "ui:toast_rueckgaengig";
export const RUECKGAENGIG_MS = 8000;
export const RUECKGAENGIG_LABEL = "Rückgängig";
export const GEAENDERT_TEXT = "Inzwischen geändert — nichts zurückgenommen.";
export const ABGELAUFEN_TEXT = "Zu spät — die Rücknahme ist abgelaufen.";
export const FEHLER_TEXT = "Rücknahme nicht möglich — bitte den Stand prüfen.";   // AUDIT-FIX modB 08.12 (B03)

/** Le seul lecteur de l'interrupteur (standard AUS). `an` force la valeur (bancs). */
export function toastRueckgaengigAn({ an } = {}) {
  if (an !== undefined) return an === true;
  try { return schalterAn(TOAST_RUECKGAENGIG_SCHALTER) === true; }
  catch { return false; }
}

let zaehler = 0;

/** Une offre d'annulation, ou null si le geste n'en porte pas (pas de porte de retour).
 *  `stand` : ce que le geste vient d'écrire, sous une forme COMPARABLE (chaîne).
 *  `standJetzt` : comment relire cette même forme AU MOMENT DU CLIC (fonction : la
 *  lecture doit être fraîche, jamais la valeur figée à la naissance de l'offre).
 *  `zurueck` : la fonction qui défait — la même porte que le geste. */
export function angebotBauen({ was = "", text = "", stand = null, standJetzt = null, zurueck = null, jetzt = Date.now(), dauerMs = RUECKGAENGIG_MS } = {}) {
  if (typeof zurueck !== "function") return null;
  // FAUTE-A2-modules-02 (13.11, OUI (a) de M1) : sans `stand` ET `standJetzt`, la garde ③ ne relirait rien — pas d'offre, comme sans porte de retour.
  if (stand == null || standJetzt == null) return null;
  zaehler += 1;
  return { id: "rg" + zaehler + ":" + jetzt, was, text, stand: stand == null ? null : String(stand), standJetzt, zurueck, bis: jetzt + Math.max(0, dauerMs) };
}

/** L'offre est-elle encore ouverte ? */
export function angebotLebt(angebot, jetzt = Date.now()) {
  return !!angebot && jetzt < angebot.bis;
}

/** Défaire — la seule porte de sortie de ce module.
 *  Rend { status } : "leer" (rien à défaire) · "abgelaufen" · "geaendert" (quelqu'un
 *  a touché depuis : RIEN n'est défait) · "zurueck" (fait) · "fehler" (la porte a refusé).
 *  Ne jette jamais : l'appelant a déjà un toast à montrer. */
export async function angebotAnnehmen({ angebot = null, standJetzt = undefined, jetzt = Date.now() } = {}) {
  if (!angebot || typeof angebot.zurueck !== "function") return { status: "leer" };
  if (!angebotLebt(angebot, jetzt)) return { status: "abgelaufen", text: ABGELAUFEN_TEXT };
  const quelle = standJetzt === undefined ? angebot.standJetzt : standJetzt;
  if (angebot.stand != null && quelle != null) {
    let jetztStand;
    try { jetztStand = typeof quelle === "function" ? await quelle() : quelle; }
    catch { return { status: "geaendert", text: GEAENDERT_TEXT }; }
    if (String(jetztStand) !== angebot.stand) return { status: "geaendert", text: GEAENDERT_TEXT };
  }
  try { await angebot.zurueck(); }
  catch (e) { const k = e && e.message ? fehlerKlartext(e) : ""; return { status: "fehler", text: k || FEHLER_TEXT }; }   // AUDIT-FIX modB 08.12 (B03) : un refus n'est pas « inzwischen geändert » ; le message passe en clair
  return { status: "zurueck", was: angebot.was };
}
