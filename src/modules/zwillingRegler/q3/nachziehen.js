// ============================================================
//  Z1 · Q3 (13.12.2026) — A8 : les propositions suivent le plan (clé zwilling:q3_konzept_1213).
//  Constat du contre-audit : un changement de plan PRÉVIENT les profils (Planänderung) mais ne RECALCULE rien — les
//  écrans ouverts gardent leurs propositions d'avant l'envoi jusqu'au balayage suivant. Après un envoi RÉUSSI de « Plan an
//  alle senden », les lectures dont dépendent les propositions des modules sont invalidées, chacune par sa racine
//  ciblée : elles se relisent tout de suite contre le plan envoyé (Fahrgemeinschaft recalcule ses propositions à
//  l'ouverture, Unterkunft son Bedarf, Material et Kraftstoff leurs constats). Aucune écriture : seulement « relire ».
//  AUS : rien n'est invalidé.
// ============================================================
import { q3An } from "./schalter.js";
import { UK_ENTSCHEIDUNG_ROH_QK } from "../../unterkunft/entscheidungRoh.js";

/** Les modules dont les propositions suivent le plan, et la racine qu'ils relisent. */
export const NACHZIEHEN = Object.freeze([
  { modul: "fahrgemeinschaft", wort: "Fahrgemeinschaft", queryKey: ["fahrgemeinschaft", "vorschlaege"] },
  { modul: "unterkunft", wort: "Unterkunft", queryKey: [...UK_ENTSCHEIDUNG_ROH_QK] },
  { modul: "material", wort: "Material", queryKey: ["material"] },
  { modul: "kraftstoff", wort: "Kraftstoff", queryKey: ["kraftstoff", "leitstand"] },
  { modul: "fuhrpark", wort: "Fuhrpark", queryKey: ["fuhrpark", "uebersicht"] },   // 147/169 : les véhicules affectés, relus contre le plan envoyé
].map(Object.freeze));

/** Après un envoi réussi : chaque racine est invalidée. → les modules relus (vide si AUS ou client absent). */
export function vorschlaegeNachziehen(client) {
  if (!q3An() || !client || typeof client.invalidateQueries !== "function") return [];
  const aus = [];
  for (const n of NACHZIEHEN) {
    try { client.invalidateQueries({ queryKey: n.queryKey }); aus.push(n.modul); } catch { /* un module qui refuse ne bloque pas les autres */ }
  }
  return aus;
}
