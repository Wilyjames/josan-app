// PLANSPIEL 1222 · compte 4, K3 — ce que Josan fait dans chaque module (Ressourcen, Verwaltung, Kommunikation), vu dans la ville.
// Clé planspiel:ville_module_ressourcen_1222, exactement « an ». AUS : teil.js n'est jamais chargé.
import { schalterAn } from "../../../../../../lib/schalterKarte.js";
export const SCHLUESSEL = "planspiel:ville_module_ressourcen_1222";
export const an = () => schalterAn("planspiel:ville_module_ressourcen_1222") === true;
export const laden = () => import("../../ville-module-ressourcen/teil.js");
