// LOTS-RESTES · 25.12.2026 — der Schalter des Dossiers (zwilling:dossier_1225) für sich allein : Lauf (beweis-lauf.js) und Speicher (geprueft-speicher.js) lesen ihn hier und laden einander nicht mehr im Kreis.
import { schalterAn } from "../../schalterKarte.js";
import { DOSSIER_SCHALTER } from "./beweis.js";

let forciert = null;
export function dossierAn() { if (forciert !== null) return forciert; try { return schalterAn(DOSSIER_SCHALTER) === true; } catch { return false; } }
/** Nur für Bänke : true / false erzwingt, null gibt die Karte zurück. */
export function dossierSetzen(an) { forciert = an == null ? null : !!an; }
