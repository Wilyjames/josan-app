// QUELLEN · LOT L4 (audit 10.2, 18.12) — la clé du libellé « Bedingungen » de la Lage : concept:v2_bedingungen_libell_1218,
// livrée AUS. AUS : rien n'est rendu (la liste des conditions reste celle d'hier, à l'octet). Fiche :
// docs/schalter/concept-v2-bedingungen-libell-1218.md. Lecteur pur de la carte.
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_BEDINGUNGEN_LIBELL_SCHALTER = "concept:v2_bedingungen_libell_1218";
export const bedingungenLibellAn = () => { try { return schalterAn(V2_BEDINGUNGEN_LIBELL_SCHALTER) === true; } catch { return false; } };
