// C2-KONZEPT-RECHTE · 22.12.2026 (AU-8.9) — « Im Team zeigen » : la ville sur un grand écran, Baustellen, noms et motifs masqués.
// Aucun lieu (passt rend null) : le bouton vit dans la barre de la ville, posé quand elle a lu ses données (stadtOffen).
// Clé planspiel:team_ansicht_1222. AUS : rien n'est chargé, la barre reste celle d'hier.
import { schalterAn } from "../../../../lib/schalterKarte.js";
export const TEAM_SCHALTER = "planspiel:team_ansicht_1222";   // littérale : scripts/messung-schalter-manifest.mjs la lit
export const passt = () => null;
export const an = (k = schalterAn) => { try { return k(TEAM_SCHALTER) === true; } catch { return false; } };
export const laden = () => Promise.resolve(null);
export const stadtOffen = (app) => { import("../plan1222/rechte/teamAnsicht1222.js").then((m) => m.teamAnlegen(app)).catch((e) => { console.error(e); }); };
