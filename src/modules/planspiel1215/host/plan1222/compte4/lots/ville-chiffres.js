// COMPTE 4 · K9 — la vérité des chiffres (clé planspiel:ville_chiffres_1222). Sans l'état commun (planspiel:plan_konzept_1222), rien à dire.
import { planKonzeptAn } from "../../tor.js";
import { villeChiffresAn } from "../../ville-chiffres/schalter.js";

export const an = () => planKonzeptAn() && villeChiffresAn();
export const laden = () => import("../../ville-chiffres/teil.js");
