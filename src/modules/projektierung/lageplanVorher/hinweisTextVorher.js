// ============================================================
//  PROJEKTIERUNG · LE LAGEPLAN D'AVANT (gelé) · les phrases de la pose automatique
//
//  Clé projektierung:lageplan_haus_1117 ÉTEINTE : l'écran et le PDF du Lageplan
//  sont ceux d'avant le 17.11.2026 (ce dossier, copié mot pour mot). La pose
//  automatique d'avant écrivait deux phrases que le nouveau dessin n'a plus ;
//  elles sont gardées ici, à la lettre. Tout le reste vient des phrases du module.
//  NE RIEN CORRIGER ICI : ce dossier part quand la clé reste allumée.
// ============================================================
import { HANDSCHALTER_TEXT as HEUTE } from "../hinweisTextHandschalter.js";

export const HANDSCHALTER_TEXT = Object.freeze({
  ...HEUTE,
  auto_eichung_fehlt: "Der Lageplan ist nicht geeicht: Die Posten werden schematisch am linken und rechten Bildrand gesetzt. Für die genaue Lage zwei Punkte mit bekanntem Kilometer anklicken.",
  auto_warngeber_verteilt: (h) => `${h.gesamt != null ? `${h.gesamt} Warngeber` : "Die Warngeber"}${h.abstandM != null ? ` im Abstand von ${h.abstandM} m` : ""} sind um die Mitte der Arbeitsstelle verteilt eingezeichnet: Die genaue Lage bitte anpassen.`,
});
