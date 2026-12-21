// ============================================================
//  M12 · audit Glocke, lot 2 (05.12.2026) — la clé fuhrpark:glocke_lot2_1205 (AUS à la pose).
//  D8 : le nom du véhicule dans les cloches TÜV. Clé AUS : le gabarit d'hier `${f.kennzeichen}` (« undefined »,
//  « null », « » compris), octet pour octet. Clé AN : Kennzeichen non chaîne/nombre ou vide → « Fahrzeug », la
//  règle de l'ADAC, la MÊME qu'au serveur (20261205100910 : _fz_tuev_soll, _fz_tuev60_soll).
//  D3 : la date du permis. Clé AUS : la date brute d'hier (`${gueltigBis}`) ; AN : JJ.MM.AAAA (berlinDatum), comme le
//  serveur (20261205100200 : _fz_fs_soll, _fz_fs60_soll).
//  D7 et D10 vivent au serveur seul (20261205100900, 20261205100920).
// ============================================================
import { schalterAn } from "../../lib/schalterKarte.js";
import { berlinDatum } from "../../lib/dates.js";

export const GLOCKE_LOT2_SCHALTER = "fuhrpark:glocke_lot2_1205";

function an() { try { return schalterAn(GLOCKE_LOT2_SCHALTER) === true; } catch { return false; } }

/** Le nom du véhicule en tête du texte TÜV. */
export function tuevBezeichnung(f) {
  const k = f ? f.kennzeichen : undefined;
  if (!an()) return `${k}`;
  return (typeof k === "string" && k !== "") || typeof k === "number" ? String(k) : "Fahrzeug";
}

/** La date du permis dans le texte des cloches « Führerschein … ». */
export function fsDatum(gueltigBis) {
  return an() ? berlinDatum(gueltigBis) : `${gueltigBis}`;
}
