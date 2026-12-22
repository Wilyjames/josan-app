// K6 · la propagation en direct (planspiel:ville_propagation_1222 ; AUS : teil.js n'est jamais chargé)
import { villePropagationAn } from "../../ville-propagation/tor.js";

export const an = () => villePropagationAn();
export const laden = () => import("../../ville-propagation/teil.js");
