// ============================================================
//  Z1 · HF1 · ligne 12 (13.12.2026) — les Stellschrauben du maillon 1 et des huit conditions (données pures).
//  Affichées par WeitereStellschrauben.jsx ; « bedingung_vorlauf » agit par fristenWirken.bedingungVorlauf().
// ============================================================
const VORLAUF = Object.freeze({ art: "vorwarnung", element: "bedingung_vorlauf", einheit: "tage", hier: 28, text: "Vorlauf der Prüfung", wirkt: "Wie viele Tage im Voraus die Bedingung Stunden blockiert" });
const ABFAHRT = Object.freeze({ art: "vorwarnung", element: "abfahrt", einheit: "stunden", hier: 72, text: "Dringlichkeit vor Schichtbeginn", wirkt: "Ab wann ihre Fälle als dringend gelten" });

/** Les paramètres de chaque condition (clé de BEDINGUNGEN). */
export const BEDINGUNG_PARAMETER = Object.freeze({
  person_regel: [VORLAUF, ABFAHRT],
  einweisung: [VORLAUF, ABFAHRT],
  fahrzeug: [VORLAUF, ABFAHRT],
  fahrt: [VORLAUF, ABFAHRT],
  unterkunft: [VORLAUF, ABFAHRT],
  material: [VORLAUF, ABFAHRT],
  kraftstoff: [VORLAUF, { art: "objektiv", element: "beleg_48h", einheit: "stunden", hier: 48, text: "Tankbeleg geprüft", wirkt: "Ab wann ein offener Beleg als verspätet gilt" }],
  system: [VORLAUF, { art: "schritt", element: "", einheit: "werktage", hier: null, text: "Frist eines Ablaufschritts", wirkt: "Ab wann ein Schritt der Abläufe hängt" }],
});

/** C2-PS-EING paquet 2 (planspiel:eingestellt_real_1221) : la Frist d'un Ablaufschritt sans frist_werktage a un Standard,
 *  2 Werktage (la valeur la plus fréquente des SCHWELLEN du concept ch. 11, ziele.js). Clé AUS : BEDINGUNG_PARAMETER. */
export const SCHRITT_FRIST_STANDARD = 2;
export const BEDINGUNG_PARAMETER_EINGESTELLT = Object.freeze({ ...BEDINGUNG_PARAMETER,
  system: Object.freeze(BEDINGUNG_PARAMETER.system.map((p) => (p.art === "schritt" ? Object.freeze({ ...p, hier: SCHRITT_FRIST_STANDARD }) : p))) });
/** Pur : une Frist de pas (frist_werktage du modèle, ou rien) → { wert, herkunft }. Clé AUS : le modèle seul (null si absent). */
export function schrittFrist(fristWerktage, an = false) {
  const n = Number.isInteger(fristWerktage) && fristWerktage >= 0 ? fristWerktage : null;
  if (n != null) return { wert: n, herkunft: "Manuell" };
  return an ? { wert: SCHRITT_FRIST_STANDARD, herkunft: "Standard" } : { wert: null, herkunft: null };
}

/** Le maillon 1 : son Soll vient du contrat, réglé dans le projet (pas une Frist). */
export const BEAUFTRAGT_PARAMETER = Object.freeze([
  { ort: "projekte", text: "Soll je Funktion und LV-Hülle", wirkt: "Die beauftragten Stunden jedes Projekts — anteilig im gemessenen Zeitraum", wo: "im Projekt eingestellt (Soll-Matrix)" },
]);

