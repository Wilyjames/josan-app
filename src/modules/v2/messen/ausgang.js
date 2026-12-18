// ============================================================
//  V2 · MESSEN · ausgang.js — les cinq « conditions de sortie proposées » du §18.6, lues sur la recette (lecture seule de
//  src/modules/v2/recette : zone du compte 1, rien n'y est écrit). Une condition est « erfüllt » seulement si CHAQUE cas
//  de recette qui la prouve est « vert » dans GEPRUEFT ; un cas absent = « nicht geprüft », jamais vert par défaut.
//  PUR (données importées seulement).
// ============================================================
import { GEPRUEFT } from "../recette/geprueft.gen.js";

/** Correspondance condition → cas de recette (§18.1–18.4). Source : intitulés « Résultat attendu » du concept. */
export const AUSGANGSBEDINGUNGEN = Object.freeze([
  { key: "keine_unmoegliche_nutzung", titel: "Keine unmögliche gleichzeitige Nutzung", faelle: ["R03", "R08", "R16", "R37", "R43"] },
  { key: "kein_datenleck", titel: "Kein Datenleck zwischen Profilen", faelle: ["R30", "R31", "R32"] },
  { key: "keine_echte_wirkung", titel: "Keine echte Wirkung einer Übung", faelle: ["R33", "R41", "R59"] },
  { key: "keine_doppelten", titel: "Keine Doppelten bei Wiederaufnahme", faelle: ["R17", "R18", "R20", "R22", "R35", "R60"] },
  { key: "lohn_unveraendert", titel: "Keine Änderung am Lohn", faelle: ["R32", "R59"] },
]);

export function ausgangPruefen(geprueft = GEPRUEFT) {
  const bedingungen = AUSGANGSBEDINGUNGEN.map((b) => {
    const je = b.faelle.map((id) => ({ id, ergebnis: geprueft && geprueft[id] ? geprueft[id].ergebnis : "nicht geprüft", rev: geprueft && geprueft[id] ? geprueft[id].rev : null }));
    const offen = je.filter((f) => f.ergebnis !== "vert").map((f) => f.id);
    return { key: b.key, titel: b.titel, faelle: je, stand: offen.length ? "offen" : "erfüllt", offen,
      text: offen.length ? `${b.titel}: offen (${offen.join(", ")})` : `${b.titel}: erfüllt (${b.faelle.join(", ")} grün)` };
  });
  const alle = bedingungen.every((b) => b.stand === "erfüllt");
  return { bedingungen, alleErfuellt: alle, text: alle ? "Alle fünf Ausgangsbedingungen erfüllt" : `${bedingungen.filter((b) => b.stand === "offen").length} von 5 Ausgangsbedingungen offen` };
}
