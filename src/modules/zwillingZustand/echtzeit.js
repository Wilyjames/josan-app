// ============================================================
//  Z1 · HF1 · ligne 11 (13.12.2026) — « UN CHANGEMENT SE PROPAGE PARTOUT AU MÊME INSTANT », AUSSI ENTRE POSTES.
//  Clé `zwilling:ein_zustand_1213` (celle de l'état unique). Écart Q1 (q1-kapitel-1 › #11) : sur un poste, les abonnés
//  sont avertis à l'instant ; entre postes, il fallait attendre la relecture suivante (60 s / 120 s / 5 min).
//  Ici : le serveur émet un signal VIDE sur le topic Broadcast privé « zwilling » après chaque écriture des tables du
//  Zwilling (migration 20261213730500_zwilling_echtzeit.sql) ; chaque poste abonné relit aussitôt (regroupé 500 ms),
//  par les mêmes portes filtrées qu'avant. Le signal ne porte rien : aucune donnée ne passe par lui.
//  Les minuteries restent le filet (canal refusé, hors ligne, démo). Clé éteinte : aucun abonnement.
// ============================================================
import { aufTabellen } from "../../data/tabellenKlingel1226.js"; import { echoStillAn, signalDrossel } from "./echoStill.js";   // FIX-SERVEUR 16.12 : clé zwilling:echo_still_1216 (AUS : l'abonné d'hier)

export const ZWILLING_THEMA = "zwilling";

/**
 * S'abonne au signal du serveur ; `beiSignal` est appelé une fois par rafale. Rend la fonction de désabonnement.
 * `abonnieren` : subscribeBroadcast (data/broadcast.js), passé par les bancs.
 */
export function zwillingEchtzeit(beiSignal, { an = () => false, abonnieren = null, still = echoStillAn } = {}) {
  if (!an() || typeof beiSignal !== "function") return () => {};
  let weg = () => {};
  let aus = false;
  const drossel = still() ? signalDrossel(beiSignal) : null;   // FIX-SERVEUR 16.12 : une relecture au plus toutes les 2 s (AUS : null)
  const ruf = drossel ? drossel.signal : beiSignal;
  const los = (abo) => { if (!aus) weg = abo(ZWILLING_THEMA, [[ZWILLING_THEMA]], { beiNachricht: ruf }) || (() => {}); };
  if (abonnieren) los(abonnieren);
  else import("../../data/broadcast.js").then((m) => los(m.subscribeBroadcast)).catch(() => { /* le filet des minuteries reste */ });
  const abTab = aufTabellen(/^zwilling_|^netz_motor_vorgaenge$/, ruf);   // 26.12.2026 (echtzeit:tabellen_1226) : aussi les ordres et les dossiers, que le thème « zwilling » n'annonce pas toujours
  return () => { aus = true; abTab(); if (drossel) drossel.stop(); try { weg(); } catch { /* rien */ } };
}
