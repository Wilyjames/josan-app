// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — L'ACCROCHE des lieux Fuhrpark, Kraftstoff, Fahrgemeinschaft, Unterkunft et Material : la sortie
//  d'aujourd'hui (host/innen.js) reste ; clé planspiel:innen_modell_1222 AN, elle porte en plus `modell1222` (le bâtiment du lieu : pièces, objets,
//  portes, sortie, contenus d'aujourd'hui), la même forme que W1 et W3. AUS, refus, autre lieu, échec : le modèle reçu lui-même, rien n'est chargé.
//  `quellen` = les sources que innenLesen vient de lire (host/innenQuellenJe.js y ajoute celles de innenModellW2Lesen1222.js).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { innenModellAn } from "../../../lib/planspielInnenModell1222.js";

export const W2_MODELLE = Object.freeze({
  fuhrpark: () => import("../lesen/innen/modell1222/domaenen/fuhrpark.js"), kraftstoff: () => import("../lesen/innen/modell1222/domaenen/kraftstoff.js"),
  fahrgemeinschaft: () => import("../lesen/innen/modell1222/domaenen/fahrgemeinschaft.js"), unterkunft: () => import("../lesen/innen/modell1222/domaenen/unterkunft.js"),
  material: () => import("../lesen/innen/modell1222/domaenen/material.js"),
});

/** `modell` (la sortie d'aujourd'hui) avec `modell1222`, ou `modell` lui-même. */
export async function innenW2Modell1222(e, modell, quellen, { rechte = null, profil = null, heute = null, kw = null, selbst = null, an = schalterAn } = {}) {
  const ort = e && e.domaene;
  if (!Object.prototype.hasOwnProperty.call(W2_MODELLE, ort) || !innenModellAn(an) || !modell || modell.verweigert === true) return modell;
  try {
    const M = (await W2_MODELLE[ort]()).modell({ gelesen: quellen, alt: modell, heute, kw, rechte, profil, selbst });
    return M.verweigert ? modell : { ...modell, modell1222: M };
  } catch { return modell; }
}
