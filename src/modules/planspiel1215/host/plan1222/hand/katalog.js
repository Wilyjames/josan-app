// PLAN 1222 · HAND — LE CATALOGUE : une action → UN geste existant de l'app.
//  Geste = { art, titel, bereich | bereichVon(w), neu: [queryKeys],
//    lesen(w, p) → lage (champs plats) | null (nicht gelesen) ; pruefen(w, lage, p) → "" | "refus" | { veraltet | schirm | fehlt | ohneRecht } ;
//    satz, betroffen, zurueck { moeglich, satz } (ou fonction) ; tun(w, lage, p) → { merk, hinweis, schluessel } ; rueck(w, merk, p) ;
//    ziel(w, lage) → la cible de oeffneZiel ; zielName }
import { ersatz, planSenden, bestaetigen } from "./handgriffe/plan.js";
import { besetzen } from "./handgriffe/besetzen.js";
import { weitergeben } from "./handgriffe/ablauf.js";
import { ketteSchritt, ketteAbbrechen } from "./handgriffe/kette.js";
import * as wege from "./handgriffe/wege.js";
import * as buero from "./handgriffe/buero.js";
import * as regler from "./handgriffe/regler.js";

export const HANDGRIFFE = Object.freeze([ersatz, besetzen, planSenden, bestaetigen, weitergeben, ketteSchritt, ketteAbbrechen, ...Object.values(wege), ...Object.values(buero), ...Object.values(regler)]);
const NACH_ART = new Map(HANDGRIFFE.map((h) => [h.art, h]));
export const handgriff = (art) => NACH_ART.get(art) || null;
