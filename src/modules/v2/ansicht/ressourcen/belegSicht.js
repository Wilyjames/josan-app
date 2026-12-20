// ============================================================
//  V2 · ÉCRANS · ressourcen/belegSicht.js (C3, 20.12.2026, lot RESTE-CONCEPT l.270) — LA PIÈCE ET SON ENGAGEMENT, mis en texte.
//  Concept 4.2, ligne N28 : « Rattacher la pièce au bon engagement. Distinguer pièce reçue, association confirmée, contrôle et
//  acceptation. » Le moteur (dossier/belegStand.js, PUR, inchangé) rend l'une de 4 étapes ; ici, la mise en forme pour l'écran
//  du Dossier. Clé concept:v2_beleg_stand_1220 (AUS) ; hôte : nachweisHost.jsx (belegDazu).
//  Données RÉELLES seulement : la liste vient de l'état déjà lu par l'app (champ `belege`, jamais inventé). Aucune source de
//  pièces n'est déposée aujourd'hui → null → chaque étape « nicht gelesen ». Aucun id à l'écran (« ein Einsatz »).
//  PUR : aucun import de l'app, aucune lecture, aucune écriture.
// ============================================================
import { belegStand, BELEG_STUFEN } from "../../dossier/belegStand.js";

export const STUFE_TEXT = Object.freeze({
  erhalten: "Beleg erhalten",
  zugeordnet: "Zuordnung bestätigt",
  geprueft: "Geprüft",
  akzeptiert: "Angenommen",
});

/** La liste réelle des pièces dans l'état de l'app, sinon null (« nicht gelesen »). Jamais [] pour « pas lu ». */
export function belegeAusStand(stand) {
  return stand && typeof stand === "object" && Array.isArray(stand.belege) ? stand.belege : null;
}

/**
 * @param belege null (non lu) | [{ name?, erhalten, zuordnung, kandidaten, pruefung, annahme }]
 * @returns { gelesen: bool, zeilen: [{ name, stufe, text, stufen: [{ stufe, text, erreicht: bool|null }] }] }
 */
export function belegSicht(belege) {
  if (!Array.isArray(belege)) return Object.freeze({ gelesen: false, zeilen: Object.freeze([]) });
  const zeilen = belege.map((b) => {
    const s = belegStand(b);
    const name = b && typeof b.name === "string" && b.name.trim() ? b.name.trim() : "ein Einsatz";
    return Object.freeze({
      name, stufe: s.stufe, text: s.text, offen: s.offen, kandidaten: s.kandidaten.length,
      stufen: Object.freeze(BELEG_STUFEN.map((x) => Object.freeze({ stufe: x, text: STUFE_TEXT[x], erreicht: s.erreicht.includes(x) }))),
    });
  });
  return Object.freeze({ gelesen: true, zeilen: Object.freeze(zeilen) });
}
