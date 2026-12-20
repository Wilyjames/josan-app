// ============================================================
//  V2 · R-C AJOUT (C2-RESSOURCES, 19.12.2026) · kalenderTor.js — LA PORTE DES AJOUTS 7.8 / 7.9.
//  Clé `concept:v2_ressourcen_1219`, livrée AUS (Empfehlung: an). AUS, absente, illisible ou autre valeur : chaque entrée
//  rend `null` et rien n'est calculé. La clé de R-C (`concept:v2_ressourcen_1216`, index.js) n'est PAS touchée : ses
//  moteurs gardent exactement la même sortie (banc « même sortie qu'avant »).
//  Fiche : docs/schalter/concept-v2-ressourcen-1219.md. PUR (le lecteur de clé de schalterKarte.js est pur).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { mitfahrtPruefen, zusammensetzungStand, zusammensetzungGueltig, verbrauchAbgleichen, korrekturAnwenden } from "./kalender.js";
import { nachweisDokument } from "./nachweisDokument.js";

export const V2_RESSOURCEN_1219 = "concept:v2_ressourcen_1219";
export const v2Ressourcen1219An = () => { try { return schalterAn(V2_RESSOURCEN_1219) === true; } catch { return false; } };

const tor = (f) => (...a) => (v2Ressourcen1219An() ? f(...a) : null);
// §7.8
export const mitfahrt = tor(mitfahrtPruefen);
export const zusammensetzung = tor(zusammensetzungStand);
export const zusammensetzungPruefen = tor(zusammensetzungGueltig);
export const verbrauch = tor(verbrauchAbgleichen);
export const korrektur = tor(korrekturAnwenden);
// §7.9
export const nachweisLesbar = tor(nachweisDokument);
