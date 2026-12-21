// ============================================================
//  AUTO-LN · 14.12.2026 — LES LEVIERS DEVIENNENT DES GESTES (clé concept:ziel_hebel_klick_1214).
//  Audit du concept, groupe 4 (#237 #283 #289 #295 #301 #307 #313 #318 #325 #330) : dans « Mein Regelkreis » (premium),
//  les leviers du ch. 11 étaient des puces muettes. AN : chaque levier ouvre l'écran où ce geste se fait (le même
//  `onGehZu({ view, anker })` que « Jetzt öffnen »). Rien n'est exécuté à la place de la personne : on ouvre l'écran.
//  Un écran absent du menu du profil n'est jamais ouvert : le bouton reste désactivé et dit pourquoi.
//  AUS (absente, ≠ « an », carte illisible) : la puce d'hier, à l'octet. Fiche : docs/schalter/concept-ziel-hebel-klick-1214.md
// ============================================================
import { schalterAn as flagAn } from "../../../data/backendFlag.js";
import { ansichtenVon } from "../../../lib/roles.js";   // le menu vivant du profil (le même que la navigation)

export const ZIEL_HEBEL_KLICK_SCHALTER = "concept:ziel_hebel_klick_1214";
export function hebelKlickAn() {
  try { return flagAn(ZIEL_HEBEL_KLICK_SCHALTER) === true; } catch { return false; }
}

/** Ligne du catalogue (après hebelMitGeste) → l'écran (vue de l'app) où ce geste se fait. Source : KATALOG-1213 (bildschirm). */
export const HEBEL_VIEW = Object.freeze({
  // Geschäftsführung · Administrator
  "6b630ac89e": "antr", "3924ddaa8a": "antr", "68f3fca140": "plan", "31bfacc2ca": "plan", "1b8ada00c9": "durchfuehrung",
  d985d643d9: "konto", "0f402c4f19": "todos", a048c593f9: "datencenter",
  // Teamleiter (Koordination, Ziele)
  "9963932999": "koord", fa27fd2776: "koord", d2ce10573c: "koord", "642aecef4b": "ziele", "76cd42bd15": "koord",
  // Einsatzleitung (Wochenplan, Anträge, Durchführung)
  "7b53b1dddf": "plan", "75626bf8d8": "plan", "5366475675": "antr", c6e5ffb5a7: "durchfuehrung", "7e1c2c2aad": "durchfuehrung",
  // Lohn : on ouvre l'écran, rien n'est calculé ici
  "5bae7798e1": "durchfuehrung", "33e0ec36bd": "lohn", "0b216c7c90": "lohn",
  // Verwaltung
  "7366d95638": "dokumente", e460ad06d3: "stamm", c6b52e6016: "medizinisch", "9225f958e5": "abwesenheiten",
  // Leistungsnachweise
  "4e1eddfe3c": "ln", adfcb2da0e: "projekte", "08099938b4": "ln", "172629f8a7": "plan",
  // Projektmanager
  f56da55361: "projekte", "81f3da902f": "projekte", "37130478e9": "projekte", b610deae35: "projekte",
  // Kraftstoff
  e53e959e43: "fuel", "6c57baae85": "fuel", "4b8f44ef66": "fuel", "8045d199e3": "fuel",
  // Fuhrpark (Arbeitsunfall : Verbandbuch, Büro › Medizinisch — hors du menu Fuhrpark, le bouton le dit)
  "0cbe5a38d1": "fzzuord", b61c552329: "fzprotokoll", "67512fcd0e": "fzereignis", "825ae083a4": "medizinisch",
  // Material
  c31efc3c4f: "material", db4cd05d4f: "material", "5bef0563d6": "material", a0d27986e5: "material",
  // Unterkunft · Fahrgemeinschaft
  fd63bfef84: "unterkunft", "40c54061b6": "unterkunft", f86fbda479: "unterkunft", "718e82e51d": "unterkunft",
  a0de82e8b3: "fahrgemeinschaft", efea7caf12: "fahrgemeinschaft", "8a0bd763f2": "fahrgemeinschaft",
  // QM · Statistik
  "9ded7270dc": "abweichungen", a366317ea7: "abweichungen", bb8cac2e06: "projekte", "7d9537485f": "plan",
  b7dec4297d: "rentab", "74db4028cb": "finanzen", "9b719d8893": "finanzen",
});

export const HEBEL_OHNE_MENUE = "Dieses Fenster ist nicht in deinem Menü.";

/** L'écran d'un levier pour ce profil : { view, darf } ; null si le levier n'a pas d'écran. */
export function hebelZiel(katalog, drole) {
  const view = katalog ? HEBEL_VIEW[katalog] : null;
  if (!view) return null;
  let menue = [];
  try { menue = ansichtenVon(drole); } catch { menue = []; }
  return { view, darf: Array.isArray(menue) && menue.includes(view) };
}

/** Le geste d'un levier, par le `geh` de la carte (le même chemin que « Öffnen ») ; undefined s'il n'y a rien à ouvrir. */
export function hebelGeh(x, drole, geh) {
  const z = hebelZiel(x && x.katalog, drole);
  if (!z || !z.darf || typeof geh !== "function") return undefined;
  return geh({ aktion: { view: z.view, anker: null } }, 1);
}
