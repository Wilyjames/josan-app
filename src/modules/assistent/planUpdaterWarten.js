// ============================================================
//  22.11.2026 — LA PORTE DU PLAN ATTEND QUE L'UPDATER AIT TOURNÉ.
//
//  Les portes `planSchreiben` / `planZuruecknehmen` lisent leur drapeau
//  (`gesetzt`, `angewandt`) juste après `h.updateWeek(…)`. Dans App.jsx,
//  `updateWeek` est `setData(d => …)` : le mutateur tourne dans l'updater de
//  React, que React n'appelle tout de suite QUE si le composant n'a rien en
//  attente (mesuré dans Chromium : juste après un autre rendu, ou quand une
//  autre mise à jour attend, il l'appelle au rendu suivant). La porte disait
//  alors « Die Zeile ist seitdem belegt; es wurde nichts geschrieben » — et
//  l'écriture partait quand même.
//
//  Sous read_from["josan:plan_updater_warten_1122"] === "an" (AUS par défaut ;
//  fiche docs/schalter/josan-plan-updater-warten-1122.md), la porte attend que
//  le mutateur ait tourné (au plus FRIST_MS) avant de lire son drapeau. S'il
//  n'a jamais tourné, elle le dit avec sa propre phrase. CE FICHIER N'ÉCRIT RIEN.
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";

export const PLAN_UPDATER_SCHALTER = "josan:plan_updater_warten_1122";
export function planUpdaterWartenAn() { try { return schalterAn(PLAN_UPDATER_SCHALTER) === true; } catch { return false; } }

export const PLAN_UPDATER_FRIST_MS = 3000;
export const PLAN_UPDATER_REFUS = Object.freeze({ code: "nicht_angenommen",
  text: "Der Plan hat die Änderung nicht angenommen (die Woche ist nicht geladen oder gesperrt); es wurde nichts geschrieben." });

/**
 *  Le témoin d'UN geste. `lief()` se pose en tête du mutateur ; `warten()` rend
 *  `true` dès que le mutateur a tourné, `false` si le délai passe sans lui.
 *  `an` est lu UNE fois, à la création : éteint, la porte ne l'attend pas.
 */
export function updaterZeuge(fristMs = PLAN_UPDATER_FRIST_MS) {
  let gelaufen = false, melde = null;
  const kam = new Promise((f) => { melde = f; });
  return {
    an: planUpdaterWartenAn(),
    lief() { gelaufen = true; if (melde) melde(true); },
    istGelaufen: () => gelaufen,
    async warten() {
      if (gelaufen) return true;
      let uhr = null;
      const frist = new Promise((f) => { uhr = setTimeout(() => f(false), fristMs); });
      try { return await Promise.race([kam, frist]); } finally { if (uhr != null) clearTimeout(uhr); }
    },
  };
}
