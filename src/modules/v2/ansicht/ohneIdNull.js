// ============================================================
//  V2 · OHNE ID (K-OHNE-ID-NULL-PROD, HOTFIX PROD, ordre n°53 de COORD2, 19.12.2026) — partie « Kennung » seulement du lot
//  K-OHNE-ID-NULL (c3/ohne-id-null-1219, train 5). Clé concept:v2_ohne_id_null_1219, livrée AUS.
//  AUS (absente, illisible, toute valeur ≠ « an ») : chaque fonction rend EXACTEMENT la valeur reçue → écran d'avant, à l'octet.
//  AN : aucun identifiant technique visible : la Kennung « v2·512c » n'est plus écrite à l'écran (Mein Zwilling, Lage) ;
//       là où la Kennung servait de nom (objets de la Rechnung, Lage), on écrit la Baustelle et la Schicht.
//  Le title={verdiktId} au survol (V2MeinZwilling.jsx, épinglé ; Teile.jsx) reste tel quel : décision D14.
//  PUR, aucune écriture, aucun réseau, aucune paie. Import : le lecteur de clés seulement.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const V2_OHNE_ID_NULL = "concept:v2_ohne_id_null_1219";
export const ohneIdNullAn = () => { try { return schalterAn(V2_OHNE_ID_NULL) === true; } catch { return false; } };

/** Le texte de la Kennung (AUS : tel quel ; AN : rien). */
export const kennungText = (kurz, an = ohneIdNullAn) => (an() ? "" : kurz);
/** Un nom lisible à la place de la Kennung (AUS : `alt`, la valeur d'avant ; AN : « Baustelle X · Tag »). */
export const ortStattKennung = ({ baustelle, tag } = {}, alt, an = ohneIdNullAn) =>
  (an() ? [baustelle ? `Baustelle ${baustelle}` : "", tag || ""].filter(Boolean).join(" · ") : alt);
