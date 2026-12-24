// 24.12.2026 (ordre de COORD, 22:20 ; vu cinq fois en production par COORD2) — UN VÉHICULE SANS DATE DE TÜV N'EST PLUS PROPOSÉ.
// La règle du Fuhrpark (`fahrzeugNutzungssperre`) ne refuse qu'un TÜV expiré ; sans date elle ne dit rien, et le moteur proposait ce véhicule.
// AN : il n'est plus donné à une AUTRE équipe. L'équipe qui le conduit déjà le garde : rien n'est retiré à personne.
// CLÉ NEUVE, ÉTEINTE : fix:fahrzeug_ohne_tuev_datum_1224. AUS : comme avant. Fiche : docs/schalter/fix-fahrzeug-ohne-tuev-datum-1224.md.
import { schalterAn } from "../../../lib/schalterKarte.js";
export const OHNE_TUEV_DATUM_SCHALTER = "fix:fahrzeug_ohne_tuev_datum_1224";
export const ohneTuevDatumAn = () => { try { return schalterAn(OHNE_TUEV_DATUM_SCHALTER) === true; } catch { return false; } };
export const OHNE_TUEV_DATUM_TEXT = "TÜV-Datum fehlt, das Fahrzeug wird nicht vorgeschlagen";
