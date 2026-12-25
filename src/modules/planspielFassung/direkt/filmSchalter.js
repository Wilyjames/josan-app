// LOTS-VILLE · 25.12.2026 — la clé du film continu de la ville (ZEITFILM-1225.md, ordre du Chef), livrée AUS (fiche docs/schalter/zwilling-zeitfilm-1225.md).
// L'app l'envoie avec chaque lecture, la gardée comprise (host/buehne.js, d3.zeitfilm1225) ; la page lit ZUSATZ.zeitfilm1225 (seite/film-uhr.js). Absente : l'ancienne scène, rien ne change.
import { schalterAn } from "../../../lib/schalterKarte.js";

export const FILM_SCHALTER = "zwilling:zeitfilm_1225";
export function filmAn() { try { return schalterAn(FILM_SCHALTER) === true; } catch { return false; } }
