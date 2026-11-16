// ============================================================
//  PROJEKTIERUNG · CE QUE L'ÉCRAN DIT D'UNE ALERTE
//
//  Une phrase par code d'alerte. Ce sont des textes d'ÉCRAN : ils passent par
//  `tt()` et existent dans les cinq langues (banc i18n.logik). La phrase ne
//  porte aucune valeur : la voie, le km ou le texte de la BzS s'affichent à
//  côté d'elle, pour qu'elle se traduise une fois pour toutes.
// ============================================================

export const HINWEIS_TEXT = Object.freeze({
  kein_sicherungsplan: "Diese Datei ist kein Sicherungsplan nach Vordruck 132.0118V10.",
  ausgabe_unbekannt: "Die Ausgabe des Vordrucks wurde nicht erkannt.",
  mehrere_massnahmen_angekreuzt: "Für dieses Gleis sind mehrere Sicherungsmaßnahmen angekreuzt.",
  keine_massnahme_angekreuzt: "Für dieses Gleis ist keine Sicherungsmaßnahme angekreuzt.",
  geschwindigkeit_2_9_fehlt: "In Tabelle 2.9 fehlt die Geschwindigkeit für dieses Gleis.",
  geschwindigkeit_fehlt: "Ohne Geschwindigkeit aus Tabelle 2.9 wird keine Annäherungsstrecke berechnet.",
  geschwindigkeit_ueber_grenze: "Die Geschwindigkeit liegt über 160 km/h, dafür gibt es keine Regel.",
  km_fehlt: "Die Kilometerangabe dieses Gleises ist nicht lesbar.",
  sicherheitsfrist_fehlt: "Die Sicherheitsfrist fehlt.",
  ngl_massnahme_ohne_regel: "Für diese Sicherungsmaßnahme im Nachbargleis gibt es noch keine Regel.",
  agl_massnahme_ohne_regel: "Fahrten im Arbeitsgleis ohne Begrenzung auf 20 km/h, dafür gibt es noch keine Regel.",
  gleisart_unbekannt: "Die Art dieses Gleises wurde nicht erkannt.",
  km_mehrere_abschnitte: "Das Gleis ist in mehreren Abschnitten beschrieben, der Bereich reicht vom kleinsten bis zum größten Kilometer.",
  raeumzeit_nicht_in_frist: "Abschnitt 1 nennt eine Räumzeit, die nicht in die Sicherheitsfrist eingeht.",
  erhoehung_sicherheitsfrist_angekreuzt: "Die BzS hat die Erhöhung der Sicherheitsfrist angekreuzt, die Frist bleibt bei 25 Sekunden.",
  vorgabe_beachten: "Vorgabe der BzS, bitte mit dem Blatt abgleichen.",
  stoerschall_zu_hoch: "Der Störschallpegel einer Maschine übertönt das Warnsignal.",
  arbeitsort_ausserhalb: "Ein Arbeitsort liegt außerhalb des Kilometerbereichs aus Abschnitt 1.3.",
  geschwindigkeit_ueber_vzul: "Die Geschwindigkeit aus Tabelle 2.9 liegt über der zulässigen Geschwindigkeit aus Tabelle 2.8.",
  warnung_ohne_fahrten: "Warnung angeordnet, aber Tabelle 2.9 nennt keine Fahrten in diesem Gleis.",
  gleis_mit_zwei_geschwindigkeiten: "Dasselbe Gleis steht mit zwei verschiedenen Geschwindigkeiten im Plan.",
  annaeherungsstrecke_je_seite_verschieden: "Die Annäherungsstrecke ist je Seite verschieden.",
  hoehere_geschwindigkeit_im_inneren: "Ein innerer Abschnitt hat eine höhere Geschwindigkeit als die beiden Enden.",
  laenge_wandernd_fehlt: "Die Länge des wandernden Arbeitsbereiches fehlt.",
  warngeber_laenge_fehlt: "Ohne Länge des Arbeitsbereiches bleibt es bei einem Warngeber je Richtung.",
  warngeber_berechnet: "Die Anzahl der Warngeber wurde aus der Länge berechnet, bitte prüfen.",
  sicherungsposten_ohne_regel: "Sicherungsposten ohne Warnsystem, dafür gibt es noch keine Regel.",
  anderes_sicherungsunternehmen: "Der Plan nennt ein anderes Sicherungsunternehmen.",
  mehrere_blaetter_schutzgleis_nennen: "Mehrere Blätter, jedes nennt das Gleis, vor dem gewarnt wird.",
});

const UNBEKANNT = "Hinweis ohne Beschreibung";

export const hinweisText = (code) => HINWEIS_TEXT[code] || UNBEKANNT;

/** Ce que l'alerte vise, à afficher à côté de sa phrase. */
export function hinweisBezug(h) {
  return [h.gleis, h.abschnitt, h.name, h.maschine, h.km != null ? `km ${String(h.km).replace(".", ",")}` : null,
    h.vArbeitKmh != null ? `${h.vArbeitKmh} km/h` : null, h.text].filter(Boolean).join(" · ");
}
