// ============================================================
//  PLANSPIEL · L2 P-V2-TAFEL-BAHNHOF (compte 3, 21.12.2026, ordre n°138) — la Tafel V2 DANS les gares du Planspiel.
//  Clé planspiel:v2_tafel_bahnhof_1221, livrée AUS (lecteur pur de la carte : exactement « an »).
//  AUS : rien n'est chargé, la couche des intérieurs ne reçoit aucun pied (`fuss` absent) → Planspiel identique à l'octet.
//  Branché par le pied host/pied1221/tafelBahnhof.js (registre host/innenPied1221.js).
//  AN : l'intérieur d'une gare (g2…g7) porte, sous la vue d'hier, la section « Tafel V2 dieses Bahnhofs »
//  (host/TafelBahnhof1221.jsx, chargée à la demande), qui MONTE les écrans V2 existants (rien n'est réécrit) :
//   §6.2 / §6.3 / §6.4 / §6.7 : tafel/V2Tafel.jsx (avec tafelZusatz : art, gewinn, distinkt ; tafelWelt : verlust) ;
//   §6.6 : zwillingRegler/q6/WirktAuf.jsx pour LE maillon de la gare (historie déjà lue par le Planspiel, sinon « nicht gelesen ») ;
//   §4.2 : ressourcen/V2BelegStand.jsx et ressourcen/V2Nachweis.jsx.
//  Gare 6 (Freigegeben, paie-1) : « nur sichtbar », rien n'est lu ni monté. Gare 1 (Projekte) : Projekte reste refusé (l'intérieur
//  n'existe pas, la fiche d'hier).
//  PUR : aucune horloge, aucune lecture de données, aucune écriture.
// ============================================================
import { schalterAn } from "../../../lib/schalterKarte.js";

export const TAFEL_BAHNHOF_SCHALTER = "planspiel:v2_tafel_bahnhof_1221";
export function tafelBahnhofAn(an = schalterAn) {
  try { return an(TAFEL_BAHNHOF_SCHALTER) === true; } catch { return false; }
}

/** Le numéro de la gare d'un élément de la ville (« g2 » … « g7 ») ; tout autre id (g1 Projekte compris) : null. */
export function bahnhofNr(id) {
  const m = /^g([2-7])$/.exec(id == null ? "" : String(id).trim());
  return m ? Number(m[1]) : null;
}

/** La gare de la paie-1 : seulement visible, jamais lue. */
export const NUR_SICHTBAR = 6;

/** Les parties du concept montées, chacune avec la clé (ou les clés) qui la porte déjà en prod (rien de neuf n'est allumé ici). */
export const TEILE = Object.freeze([
  { teil: "6.2", wort: "Art jedes Werts: gemessen, geschätzt ≈, Prognose, simuliert", schalter: ["concept:v2_messwert_art_1220"] },
  { teil: "6.3", wort: "Gewinn je Maßnahme, neu gerechnet", schalter: ["concept:v2_gewinn_marginal_1220"] },
  { teil: "6.4", wort: "Kennzahlen mit Zähler und Nenner, Verlust und Korrekturen", schalter: ["concept:v2_verlust_korrektur_1220"] },
  { teil: "6.6", wort: "Zwei Kennzahlen abgleichen: hängt dieses Glied mit anderen zusammen?", schalter: ["hotfix:wirkung_datum_1215"] },
  { teil: "6.7", wort: "Bedrohte Stunden, jede nur einmal (Klick: Einsätze je Dienst)", schalter: ["concept:v2_distinkt_klick_1220"] },
  { teil: "4.2", wort: "Belege und Nachweis der Machbarkeit", schalter: ["concept:v2_beleg_stand_1220"] },
].map(Object.freeze));

/** §4.2, le Machbarkeitsnachweis (V2Nachweis) : monté en plus seulement si SA clé est AN. */
export const NACHWEIS_SCHALTER = "concept:v2_ressourcen_1219";

/** Ce que dit la ligne d'une partie : « an » si toutes ses clés sont AN, sinon « ausgeschaltet » (jamais un ✓ sans lecture). */
export function teilZustand(t, an = schalterAn) {
  const alle = (t && Array.isArray(t.schalter) ? t.schalter : []).every((k) => { try { return an(k) === true; } catch { return false; } });
  return alle ? "an" : "aus";
}
