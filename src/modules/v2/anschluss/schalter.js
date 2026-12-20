// ============================================================
//  V2 · ANSCHLUSS · schalter.js — la clé des DONNÉES RÉELLES des écrans V2 : concept:v2_echte_daten_1217, livrée AUS.
//  AUS (absente, illisible, toute valeur ≠ « an ») : `datenWahl` rend la copie fictive et n'appelle JAMAIS le lecteur
//  réel — l'écran est identique à l'octet. AN : le lecteur réel (`anschlussLesen`) ; s'il échoue, la copie fictive
//  revient AVEC `echt: false` et la raison, pour que l'écran garde son bandeau « alle Daten erfunden ». HOTFIX7 (19.12) : NON — clé AN, la copie ne revient JAMAIS : `daten: null` + la raison (« nicht gelesen »).
//  Fiche : docs/schalter/concept-v2-echte-daten-1217.md. Lecteur pur de la carte (lib/schalterKarte.js).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_ECHTE_DATEN = "concept:v2_echte_daten_1217";
export const v2EchteDatenAn = () => { try { return schalterAn(V2_ECHTE_DATEN) === true; } catch { return false; } };

/** → { daten, echt: boolean, grund: string|null } */
export function datenWahl({ fiktiv, echt, an = v2EchteDatenAn } = {}) {
  const kopie = () => (typeof fiktiv === "function" ? fiktiv() : null);
  if (!an() || typeof echt !== "function") return an() ? { daten: null, echt: false, grund: "Echte Daten nicht gelesen" } : { daten: kopie(), echt: false, grund: null };   // I160b (besoin C1) : clé AN sans lecteur réel → « nicht gelesen », jamais la copie (comme HOTFIX7) ; AUS : la ligne d'avant
  try {
    const d = echt();
    if (d == null) return { daten: null, echt: false, grund: "Echte Daten nicht gelesen" };   // HOTFIX7 : clé AN → JAMAIS la copie ; null = « nicht gelesen »
    return { daten: d, echt: true, grund: null };
  } catch (e) {
    return { daten: null, echt: false, grund: `Echte Daten nicht gelesen: ${String((e && e.message) || e)}` };   // HOTFIX7 : idem
  }
}

// LOT 5 (concept 12.3 et 15.3) — deux clés de plus, livrées AUS.
export const V2_SIGNALE = "concept:v2_signale_1218";
export const V2_ASSISTENT = "concept:v2_assistent_1218";
export const v2SignaleAn = () => { try { return schalterAn(V2_SIGNALE) === true; } catch { return false; } };
export const v2AssistentAn = () => { try { return schalterAn(V2_ASSISTENT) === true; } catch { return false; } };

// V2-RACCORD R4 (concept 12.3) — les quatre marques des signaux V2 (table v2_signal_marken), le lien vers le dossier ;
// livrée AUS : rien lu, rien écrit, « Meine Signale » à l'octet.
export const V2_SIGNAL_ZUSTAENDE = "concept:v2_signal_zustaende_1218";
export const v2SignalZustaendeAn = () => { try { return schalterAn(V2_SIGNAL_ZUSTAENDE) === true; } catch { return false; } };

// 12.3 règle 2 (20.12) — les mises à jour informatives d'un même profil en UNE ligne ; livrée AUS : « Meine Signale » à l'octet.
export const V2_SIGNALE_BUENDELN = "concept:v2_signale_buendeln_1220";
export const v2SignaleBuendelnAn = () => { try { return schalterAn(V2_SIGNALE_BUENDELN) === true; } catch { return false; } };
// fix:app_stand_relais_1220 (AUS) : le relais du Wochenplan ne réveille ses abonnés que si une valeur lue change (anschluss/appStand.js).
export const APP_STAND_RELAIS = "fix:app_stand_relais_1220";
export const appStandRelaisAn = () => { try { return schalterAn(APP_STAND_RELAIS) === true; } catch { return false; } };
