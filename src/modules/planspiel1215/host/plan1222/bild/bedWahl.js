// PLANSPIEL 1222 · bild/ — LES HUIT CONDITIONS D'UNE SCHICHT CHOISIE, dites sur leurs ponts (pur). Entrée : l'état de chaque condition selon
// dinge/_form.js (ZUSTAND) ; absente ou inconnue → « Bedarf unbekannt », jamais « nicht nötig ». Lu par la ville : PL.karte.bedingungen(…).
import { BEDINGUNGEN } from "../stunde/_vertrag.js";

export const BED_WORT = Object.freeze({
  rot: { wort: "nötig · blockiert", kurz: "blockiert", klasse: "z-rot", farbe: "#FF6B5E" }, offen: { wort: "nötig · wartet", kurz: "wartet", klasse: "z-gelb", farbe: "#FFB547" },
  ok: { wort: "nötig · gesichert", kurz: "gesichert", klasse: "z-ok", farbe: "#3FE0B0" }, ohne: { wort: "nicht nötig", klasse: "z-leise", farbe: "#8FA6BC" },
  unbekannt: { wort: "Bedarf unbekannt", kurz: "unbekannt", klasse: "z-leer", farbe: "#B4C6D4" },
});
/** { fahrzeug: { zustand } , … } → { "bed.fahrzeug": { wort, klasse, farbe }, … } (toujours les huit) ; rien de choisi → null. */
export function bedWahl(bedingungen) {
  if (!bedingungen) return null;
  return Object.fromEntries(BEDINGUNGEN.map(({ key }) => { const z = bedingungen[key] && bedingungen[key].zustand; return [`bed.${key}`, Object.prototype.hasOwnProperty.call(BED_WORT, z) ? BED_WORT[z] : BED_WORT.unbekannt]; }));
}
