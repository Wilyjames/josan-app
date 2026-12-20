// ============================================================
//  V2 · C FERMETURE (19.12) — la clé fix:v2_fermeture_1219 (AUS) des orphelines A46, A48, A49, A50, lue par les écrans.
//  Lecteur pur de la carte (lib/schalterKarte.js), comme ansicht/schalter.js : sans carte, carte illisible, toute autre
//  valeur que « an » → éteinte. Les moteurs purs (zeit/lage.js, modell/ressourcen.js) lisent la même clé dans `readFrom`.
//  Fiche : docs/schalter/fix-v2-fermeture-1219.md.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_FERMETURE = "fix:v2_fermeture_1219";
export const fermetureAn = () => { try { return schalterAn(V2_FERMETURE) === true; } catch { return false; } };
