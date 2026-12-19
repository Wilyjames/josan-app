// V2-TERRAIN LOT R8 (plan 1217) — la surveillance sans navigateur ouvert : concept:v2_ueberwachung_1218, livrée AUS.
// Même nom lu par le serveur (20261218200000, v2_ueberwachung_an). AUS : aucun écran, aucune lecture, la file comme hier.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_UEBERWACHUNG = "concept:v2_ueberwachung_1218";
export const ueberwachungAn = () => { try { return schalterAn(V2_UEBERWACHUNG) === true; } catch { return false; } };
// I163d (19.12) : les dates de la surveillance en TT.MM.JJJJ (zeit/anzeigeDatum.js) — clé fix:v2_ueberwachung_datum_1219, livrée AUS.
export const V2_UEBERWACHUNG_DATUM = "fix:v2_ueberwachung_datum_1219";
export const ueberwachungDatumAn = () => { try { return schalterAn(V2_UEBERWACHUNG_DATUM) === true; } catch { return false; } };
