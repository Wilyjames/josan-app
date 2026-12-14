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

/** Le maillon 1 : son Soll vient du contrat, réglé dans le projet (pas une Frist). */
export const BEAUFTRAGT_PARAMETER = Object.freeze([
  { ort: "projekte", text: "Soll je Funktion und LV-Hülle", wirkt: "Die beauftragten Stunden jedes Projekts — anteilig im gemessenen Zeitraum", wo: "im Projekt eingestellt (Soll-Matrix)" },
]);

