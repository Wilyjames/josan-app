// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DU HANDSCHALTER
//  (handschalter.js et lageplanAuto.js). Une phrase par code, en allemand.
// ============================================================
const km = (x) => (typeof x === "number" ? x.toFixed(3).replace(".", ",") : "?");

export const HANDSCHALTER_TEXT = Object.freeze({
  hs_ankreuzung_widerspruechlich: "Im Vordruck ist der Handschalter zusammen mit einer weiteren Sicherungsmaßnahme angekreuzt: Die Einschaltung ist nicht eindeutig.",
  hs_plan_weicht_ab: "Im Vordruck ist der Handschalter angekreuzt, die Berechnung führt aber zu einer anderen Einschaltung, bitte prüfen.",
  hs_angekreuzt_ohne_fahrten: "Der Handschalter ist angekreuzt, nach Abschnitt 2.9 finden in diesem Gleis aber keine Fahrten statt.",
  hs_blatt_km_fehlt: "Im Projektierungsblatt fehlen Kilometer oder Annäherungsstrecke: Die Einschaltpunkte werden nicht berechnet.",
  hs_zentrale_km_angenommen: (h) => `Der Aufbauort der Zentrale ist nicht eingetragen: Angenommen wird die Mitte des Warnbereichs (km ${km(h.km)}).`,
  hs_zentrale_ausserhalb_warnbereich: "Der eingetragene Aufbauort der Zentrale liegt außerhalb des Warnbereichs.",
  hs_fahrtrichtung_pruefen: "Die Fahrtrichtung ist nicht festgelegt: Es wird für beide Richtungen je ein Handschalter geplant.",
  hs_beginn_weicht_ab: "Der Beginn der Annäherungsstrecke im Blatt und der berechnete Einschaltpunkt stimmen nicht überein.",
  hs_km_vor_null: "Der Einschaltpunkt liegt rechnerisch vor Kilometer 0: Die Kilometrierung bitte prüfen.",
  hs_einschaltpunkt_ausserhalb_plan: (h) => `Der Einschaltpunkt km ${km(h.km)} liegt außerhalb der Kilometer des Lageplans.`,
  hs_einschaltpunkt_andere_betriebsstelle: (h) => `Der Einschaltpunkt km ${km(h.km)} liegt außerhalb der Betriebsstelle der Arbeitsstelle.`,
  hs_betriebsstelle_pruefen: "Die Arbeitsstelle liegt in einer Betriebsstelle, deren Grenzen nicht eingetragen sind: Ob der Einschaltpunkt in einer anderen Betriebsstelle liegt, bitte prüfen.",
  hs_geschwindigkeit_fehlt: "Für dieses Gleis ist keine Geschwindigkeit aus dem Sicherungsplan bekannt.",
  hs_wandernde_arbeitsstelle: "Wandernde Arbeitsstelle: Das Blatt umfasst die Gesamtausdehnung, die Posten mit Handschalter werden dem Arbeitsfortschritt angepasst.",
  hs_sicht_vor_ort_pruefen: "Der Posten mit Handschalter muss die Fahrt am Beginn der Annäherungsstrecke erkennen können: Die Sicht ist vor Ort zu prüfen.",
  hs_verbindung_waehlen: "Die Verbindung vom Handschalter zur Zentrale (Kabel oder Funk) ist nicht gewählt.",
  hs_plan_km_unbekannt: "Die Kilometer, die der Lageplan abdeckt, sind nicht eingetragen: Ob ein Einschaltpunkt außerhalb des Plans liegt, ist nicht entschieden.",
  hs_erkannt_ohne_blatt: "Ein Handschalter ist erkannt, es gibt aber kein Projektierungsblatt dafür.",
  hs_nicht_angekreuzt: "Im Sicherungsplan ist kein Handschalter angekreuzt.",
  auto_eichung_fehlt: "Der Lageplan ist nicht geeicht: Die Posten werden schematisch am linken und rechten Bildrand gesetzt. Für die genaue Lage zwei Punkte mit bekanntem Kilometer anklicken.",
  auto_bild_fehlt: "Ohne Bild des Lageplans wird nichts eingezeichnet.",
  auto_nichts_zu_zeichnen: "Für dieses Blatt gibt es keinen Handschalter einzuzeichnen.",
  auto_objekt_am_bildrand: (h) => `Ein Punkt (km ${km(h.km)}) liegt außerhalb des Bildes: Das Symbol steht am Bildrand mit Pfeil und Kilometer.`,
  auto_objekt_nicht_im_bild: (h) => `Ein Punkt (km ${km(h.km)}) liegt außerhalb des Bildes und das Gleis verlässt das Bild dorthin nicht: nicht eingezeichnet.`,
  auto_extrapoliert: "Außerhalb der Referenzpunkte ist die Lage gerade verlängert und unsicher.",
  auto_warngeber_km_fehlen: "Der Plan berechnet keine Kilometer der Warngeber: Sie werden nicht automatisch gesetzt.",
});
