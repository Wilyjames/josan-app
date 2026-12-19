// ============================================================
//  V2 · RACCORD A52 (b) · AUDIT-11 n°25 (19.12.2026) — clé concept:v2_buero_listen_1219, livrée AUS
//  (fiche docs/schalter/concept-v2-buero-listen-1219.md). AN : v2Lage porte `bueroListen`, les quatre listes du bureau
//  (resilienz/bueroEcht.js) sur le Vertretungsplan et les Fristen que l'app a lus (déposés dans appStand par
//  tagesbericht/v2BueroRelais.js). AUS : v2Lage rend exactement l'objet d'hier ; le relais ne dépose rien.
//  Lecteur pur de la carte. Ne lève jamais.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";
import { vierListenEcht } from "../resilienz/bueroEcht.js";

export const V2_BUERO_LISTEN = "concept:v2_buero_listen_1219";
export const bueroListenAn = () => { try { return schalterAn(V2_BUERO_LISTEN) === true; } catch { return false; } };

/** Les quatre listes de la semaine de la Lage (l.von → l.bis) sur ce que le relais a déposé. */
export function lageBueroListen(l, stand) {
  const s = stand && typeof stand === "object" ? stand : {};
  return vierListenEcht({ plan: s.vertretungsplanServer || null, fristen: s.fristenWoche || null, von: (l && l.von) || "", bis: (l && l.bis) || "" });
}
