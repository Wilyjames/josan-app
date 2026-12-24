// ============================================================
//  A1 (24.12.2026) — FRAGEN, OHNE EINTRAGEN. Wer den Wochenplan nur liest (Teamleiter), bekommt das Satzfeld, um zu fragen :
//  Ersatz, Tausch, Entfernung, Unterkunft, Lehren, Ist-Zeiten, Varianten. Seine Rechte ändern sich nicht : kein Satz trägt etwas ein, und wo
//  sonst ein Knopf steht, steht nur die Antwort. Was schreibt (oder einen Vorschlag braucht, den nur der Plan-Schreiber macht), wird gesagt.
//  Schlüssel planung:frage_lesen_1224 (AUS : wie bisher, kein Feld beim Lesen).
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { ART, BEISPIELE } from "./saetze.js";

export const FRAGE_LESEN_SCHALTER = "planung:frage_lesen_1224";
export const FRAGE_PROFILE = Object.freeze(["teamleiter"]);
/** Liest dieses Profil nur und darf trotzdem fragen? */
export const nurFragenAn = (drole, nurLesen) => { try { return !!nurLesen && FRAGE_PROFILE.includes(String(drole || "")) && schalterAn(FRAGE_LESEN_SCHALTER) === true; } catch { return false; } };

const GESPERRT = new Set([ART.PLANEN, ART.FUELLEN, ART.DUPLIZIEREN, ART.WOCHE_KOPIEREN, ART.STRATEGIE, ART.MERKEN, ART.WARUM]);
export const NUR_FRAGEN = "nur_fragen";
export const NUR_FRAGEN_TEXT = "Hier kannst du fragen. Eintragen kann nur, wer den Plan schreibt. Es wurde nichts geändert.";
/** Der gelesene Satz, wie ihn ein Leser stellen darf : eine Frage bleibt, ein Auftrag wird zur klaren Antwort, eine Lehre wird nur gezeigt. */
export const alsFrage = (b) => (!b ? b : GESPERRT.has(b.art) ? { art: NUR_FRAGEN } : b.art === ART.LEHRE ? { ...b, text: "" } : b);
export const FRAGE_BEISPIELE = Object.freeze(BEISPIELE.filter((t) => /^(?:Such|Tausche|Wie|Wer|Welche|Was|Prüfe|Vergleiche)/.test(t)));
