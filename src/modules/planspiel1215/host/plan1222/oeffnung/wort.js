// ============================================================
//  C2-VITESSE · 22.12.2026 — AU-2.8 (audit du Chef) : à l'ouverture, trois états qui ne se confondent pas (clé planspiel:oeffnung_stand_1222).
//   · « Karte bereit »      la ville est peinte, ses chiffres ne sont pas encore lus (au retour : ceux de la dernière lecture, avec leur heure) ;
//   · « Daten teilweise »   lu, mais une entrée du calcul est encore en route, ou une source manque ou date d'avant ;
//   · « Berechnung fertig » tout ce que la ville montre est lu et calculé, avec l'heure de lecture.
//  PUR. Rien n'est lu ni mesuré ici : la ville (PL.karte), app.lesen, l'état commun (stunde/) et les sources (quellen/halten.js) disent tout.
// ============================================================
import { standWort } from "../quellen/leisteText.js";

const NICHT_GANZ = { nicht_gelesen: "nicht gelesen", teilweise: "teilweise gelesen", gehalten: "mit älterem Stand" };
const liste = (l) => (Array.isArray(l) ? l : []);

/** → { phase: "laedt" | "karte" | "teil" | "fertig", zeichen, wort, satz }. `lesen` : la lecture de CETTE ouverture est arrivée ; `am` : heure de la dernière lecture. */
export function oeffnungsWort({ karte = false, lesen = false, am = null, quellen = [], wirdGelesen = [], gerechnet = true } = {}, jetzt = new Date()) {
  const uhr = standWort(am, jetzt);
  if (!karte) return { phase: "laedt", zeichen: "○", wort: "Karte wird gezeichnet", satz: "" };
  if (!lesen) return { phase: "karte", zeichen: "◔", wort: "Karte bereit", satz: uhr ? `Die Zahlen sind von ${uhr} und werden neu gelesen.` : "Die Zahlen werden gelesen." };
  const teile = Object.entries(NICHT_GANZ).map(([z, w]) => [liste(quellen).filter((q) => q && q.zustand === z).length, w]).filter(([n]) => n).map(([n, w]) => `${n} ${n === 1 ? "Quelle" : "Quellen"} ${w}`);
  if (liste(wirdGelesen).length) return { phase: "teil", zeichen: "◑", wort: "Daten teilweise", satz: `Noch unterwegs: ${wirdGelesen.join(", ")}.` };
  if (teile.length) return { phase: "teil", zeichen: "◑", wort: "Daten teilweise", satz: `${teile.join(", ")}.` };
  if (!gerechnet) return { phase: "teil", zeichen: "◑", wort: "Daten teilweise", satz: "Die Zahlen sind gelesen, die Berechnung läuft." };
  return { phase: "fertig", zeichen: "●", wort: "Berechnung fertig", satz: uhr ? `Stand ${uhr}` : "" };
}
