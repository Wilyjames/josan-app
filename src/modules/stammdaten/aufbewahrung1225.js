// Clé stammdaten:aufbewahrung_1225 (AUS par défaut) — les durées de conservation, en lecture ; voir AufbewahrungLesen.jsx et la fiche.
import { schalterAn } from "../../lib/schalterKarte.js";
import { KATEGORIEN } from "../datencenter/logic.js";
import { aufbewahrungEinstellungen, aufbewahrungOffen, AUFBEWAHRUNG_TEXT } from "../../lib/aufbewahrung.js";

export const AUFBEWAHRUNG_ZEIGEN = "stammdaten:aufbewahrung_1225";
export const aufbewahrungZeigenAn = () => { try { return schalterAn(AUFBEWAHRUNG_ZEIGEN) === true; } catch { return false; } };

/** Ce que la carte montre. Aucune durée inventée : `jahre: null` = personne ne l'a fixée, et la pièce reste. */
export function aufbewahrungZeilen(stammdaten) {
  const { jahre, beginn } = aufbewahrungEinstellungen(stammdaten);
  return {
    zeilen: [...KATEGORIEN].sort((a, b) => a.ord - b.ord).map((k) => ({ id: k.id, ic: k.ic, name: k.label, jahre: jahre[k.id] ?? null })),
    offen: aufbewahrungOffen(stammdaten).length,
    beginn,
    satz: AUFBEWAHRUNG_TEXT.nichts_wird_entfernt,
  };
}
