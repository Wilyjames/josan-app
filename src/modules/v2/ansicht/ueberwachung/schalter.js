// V2-TERRAIN LOT R8 (plan 1217) — la surveillance sans navigateur ouvert : concept:v2_ueberwachung_1218, livrée AUS.
// Même nom lu par le serveur (20261218200000, v2_ueberwachung_an). AUS : aucun écran, aucune lecture, la file comme hier.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_UEBERWACHUNG = "concept:v2_ueberwachung_1218";
export const ueberwachungAn = () => { try { return schalterAn(V2_UEBERWACHUNG) === true; } catch { return false; } };
