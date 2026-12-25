// MA-TELEFON · 25.12.2026 — DIE KLAREN WORTE DER MITARBEITER-APP (ordre du Chef, 25.12., 00:34 : des mots professionnels, et chaque bouton dit ce qu'il fait). Clé ma:klare_worte_1225, AUS = hier.
//  MA_WORTE : texte exact → mot clair, appliqué dans tt() (lib/klartext1223.js) ; seulement des textes que cette app est seule à montrer. maWort(alt, neu) : là où le même mot dit autre chose ailleurs.
import { schalterWertGemerkt } from "./schalterKarte.js";

export const MA_WORTE_SCHALTER = "ma:klare_worte_1225";
export const MA_WORTE = new Map(Object.entries({
  "Etwas passt nicht?": "Problem mit dieser Schicht",
  "Zum Plan": "Wochenplan öffnen",
  "Alles ansehen": "Vollständigen Stand ansehen",
  "Welche Wochen?": "Berechnung nach Wochen",
  "Wecker laden (.ics)": "Weckzeiten in den Kalender laden",
  "Push aufs Handy": "Mitteilungen einschalten",
  "Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.": "Mitteilungen auf dein Handy: neue Schichten, Änderungen und Erinnerungen, auch wenn die App zu ist.",
  "Push ist aktiv": "Mitteilungen sind eingeschaltet",
  "Push blockiert": "Mitteilungen sind blockiert",
  "Rückgabe / Protokoll": "Protokoll öffnen",
  "Änderung melden": "Änderung meiner Daten melden",
  "dazu 8-h-Minimum": "dazu auf 8 Std. aufgefüllt",
}));
let bis = 0, wert = false;
export function maWorteAn(jetzt = Date.now()) { if (jetzt >= bis) { bis = jetzt + 1000; try { wert = schalterWertGemerkt(MA_WORTE_SCHALTER) === "an"; } catch { wert = false; } } return wert; }
export const _maWorteZuruecksetzen = () => { bis = 0; };
export const maWort = (alt, neu) => (maWorteAn() ? neu : alt);
