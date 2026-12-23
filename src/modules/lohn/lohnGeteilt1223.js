// 23.12.2026 (C2, vitesse) — LES PLACES PARTAGÉES du Lohn-Monat (lib/merkPlaetze1223.js) : Lohn & Gehalt et sa préparation
//  (components/MonatRuhig1223.jsx) tiennent les mêmes fonctions du mois, donc les mois déjà faits. Clé : l'identité de chaque entrée.
import { merkPlaetze } from "../../lib/merkPlaetze1223.js";
import { zeilenLauf } from "./zeilenLauf1223.js";

/** Entrées : [antraege, verwaltung, sd, einsaetze, ist, befund] → kategorienJeMaBauer(…) */
export const kategorienPlatz = merkPlaetze(3);
/** Entrées : [sd, einsaetze, kategorienJeMaFuer, ist, befund, azkEinstellungen, Kette] → azkAuszahlungBauer(…) */
export const azkPlatz = merkPlaetze(3);
/** Entrées : [abschluesse, antraege, verwaltung, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer] → lohnAusgleichBauer(…) */
export const ausgleichPlatz = merkPlaetze(2);
/** Entrées : [monat, einsaetze, sd, konfig, ist, statusMap, kategorienJeMaFuer, befund, sonderfaelle, azkAuszahlungFuer, ausgleichFuer] → berechneLohnMonat(…) */
export const monatPlatz = merkPlaetze(6);
/** Entrées : [monat, sd, einsaetze, kategorienJeMaFuer, ist, befund, azkEinstellungen, Kette] → azkEntscheidUebersicht(…) */
export const entscheidPlatz = merkPlaetze(2);

/** Un générateur dont chaque étape retrouve les lignes de mois déjà lues par les précédentes. */
export function* imLauf(gen, lauf) {
  for (;;) { const r = zeilenLauf(() => gen.next(), lauf); if (r.done) return r.value; yield; }
}
