// ============================================================
//  SMART · LES INTERRUPTEURS DU PLAN-SMART-1112 (fenêtre M2-F1).
//
//  Un interrupteur SMART est une clé de `read_from` (app_config), lue par
//  `readFromKarte` (src/data/backendFlag.js), comme les 77 fiches de
//  docs/schalter/. Absente, ou toute valeur autre que « ein » : AUS, et l'app
//  se comporte AU BIT PRÈS comme avant le chantier. Le retour se fait en
//  retirant la clé (le cache se relit toutes les 5 minutes).
//
//  Le lecteur est injectable (`setSmartSchalterLeser`) pour les bancs : un
//  banc n'écrit jamais dans app_config, il pose un lecteur, mesure, et le
//  rend (`setSmartSchalterLeser(null)` = retour au lecteur de la maison).
// ============================================================
import { readFromKarte } from "../../data/backendFlag.js";

/** Les interrupteurs de la fenêtre F1 (fiches docs/schalter/smart-*.md). */
export const SMART_SCHALTER = Object.freeze({
  MA_PASTILLE: "smart.ma_pastille",
  MORGEN_ABEND: "smart.morgen_abend",
  BAND_SIEBEN: "smart.band_sieben",
  // CH13 : le plan disait `smart.ki` « AUS = aucun appel » ; posé ainsi, il
  // retirait l'appel dès la mise en ligne, avant la décision du propriétaire.
  // L'interrupteur est donc dans le sens du retrait : AUS = aujourd'hui.
  KEIN_MODELL: "smart.kein_modell",
  // Cibles tactiles ≥ 44 px de la Lage et du Josan Assistant (repris de M3 W5c, …sfz9).
  ZIELE_44: "smart.ziele_44",
  // SM-14 (14.11.2026) : sans Schicht, « Heute » affichait DEUX fois « Für dich » — le titre de
  // la liste à faire (LageMitarbeiter) et le bloc des Anforderungen (FuerDichPlatz). AN : le titre
  // de la liste redevient « Jetzt zu tun », celui qu'elle porte déjà quand les sources manquent,
  // et « Für dich » ne nomme plus que le bloc. Ordre écrit : ORDRES-LOT-16, PREUVE-ma-cablage-T2.
  FUER_DICH_EINMAL: "smart.fuer_dich_einmal",
});

let leser = null;

/** Banc seulement : pose un lecteur `() => ({ clé: "ein" })`, ou `null`. */
export function setSmartSchalterLeser(fn) {
  leser = typeof fn === "function" ? fn : null;
}

/** L'interrupteur est-il sur « ein » ? Toute erreur de lecture = AUS. */
export function smartSchalterAn(name) {
  try {
    const karte = leser ? leser() : readFromKarte();
    return !!karte && typeof karte === "object" && karte[String(name)] === "ein";
  } catch {
    return false;
  }
}
