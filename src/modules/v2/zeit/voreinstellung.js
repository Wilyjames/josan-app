// ============================================================
//  V2 · ZEIT · voreinstellung.js (compte 2, fenêtre C2-EINSTELLEN-B, lot 23, 18.12.2026) — TOUT « EINGESTELLT » (§2bis).
//  Concept 13.6 (« L'écran des sources indique le service responsable et la dernière tentative »). Le moteur (zeitachse.js)
//  laisse `zustaendig` « à l'appelant » : sans lui, la semaine illisible ne nomme personne. Ce fichier AJOUTE seulement le
//  service responsable par défaut du Wochenplan : la Einsatzleitung (un profil, jamais une personne). Aucun fichier existant
//  n'est modifié : moteur aktiviert, clé concept:v2_zeit_1216 AUS → personne n'importe ce fichier, sortie identique.
//  Les autres réglages du temps sont déjà posés dans le moteur (HORIZONTE, dringendMinuten = 60, mindest = 30).
//  Lohn/Projekte : manuell, auf Wunsch des Chefs — rien ici ne touche la paie ni les projets.
//  PUR : importe ./zeitachse.js seulement (le banc zeit exige de rester dans v2 ; la valeur est vérifiée contre signalPlan par
//  le banc v2/__tests__/einstellen-b-1219.test.js).
// ============================================================
import { naechsteWoche } from "./zeitachse.js";

export const VOREINSTELLUNG = Object.freeze({
  zustaendig: Object.freeze({ wert: "einsatzleiter", signal: "zuweisung_status", text: "Einsatzleitung",
    quelle: "signale1216/signalPlan.js:118 « zuweisung_status » (Antworten auf den Wochenplan) → einsatzleiter ; concept 13.6 « service responsable »" }),
});

/** naechsteWoche avec le service responsable par défaut si l'appelant n'en donne pas. */
export function naechsteWocheEingestellt(o = {}, jetzt) {
  const gegeben = typeof o.zustaendig === "string" && o.zustaendig.trim() !== "";
  const r = naechsteWoche({ ...o, zustaendig: gegeben ? o.zustaendig : VOREINSTELLUNG.zustaendig.text }, jetzt);
  return { ...r, voreingestellt: gegeben ? [] : ["zustaendig"] };
}
