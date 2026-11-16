// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DE LA FICHE D'INSTRUCTION
//  (einweisung.js : ce que la fiche d'une Schicht ne peut pas décider)
//
//  Une phrase par code, en allemand. Clé = code ; valeur = phrase, ou
//  fonction (h) => phrase quand l'alerte porte une valeur.
// ============================================================

const tag = (iso) => {
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(String(iso || ""));
  return m ? `${m[3]}.${m[2]}.${m[1]}` : String(iso || "");
};

export const EINWEISUNG_TEXT = Object.freeze({
  kein_sicherungsplan: "Ohne Sicherungsplan gibt es keine Einweisung.",
  dossier_nicht_geprueft: "Die Projektierung ist NICHT GEPRÜFT. Dieses Blatt ist nur ein Entwurf und keine gültige Einweisung.",
  schicht_ausserhalb_geltung: (h) => `Die Schicht am ${tag(h.datum)} liegt AUSSERHALB der Gültigkeit des Sicherungsplans${h.von && h.bis ? ` (${tag(h.von)} bis ${tag(h.bis)})` : ""}.`,
  geltung_unbekannt: "Die Gültigkeit des Sicherungsplans ist nicht lesbar, bitte gegen den Sicherungsplan prüfen.",
  schicht_ohne_datum: "Die Schicht hat kein Datum, die Gültigkeit des Sicherungsplans ist nicht prüfbar.",
  schicht_am_grenztag: (h) => (h.art === "ab"
    ? `Der Sicherungsplan gilt an diesem Tag erst ab ${h.uhrzeit ? `${h.uhrzeit} Uhr` : "einer späteren Uhrzeit"}.`
    : `Der Sicherungsplan gilt an diesem Tag nur ${h.uhrzeit ? `bis ${h.uhrzeit} Uhr` : "für einen Teil des Tages"}${h.abUhrzeit ? ` (und erst ab ${h.abUhrzeit} Uhr)` : ""}.`),
  schichtzeit_fehlt: "Die Schichtzeit steht nicht im Wochenplan, bitte von Hand eintragen.",
  betra_fehlt: "Der Sicherungsplan nennt keine Betra, bitte von Hand eintragen oder streichen.",
  massnahme_unbekannt: (h) => `Für das Gleis ${h.gleis || ""} ist keine Sicherungsmaßnahme berechnet.`.replace("  ", " "),
  warnung_ohne_warnsystem: "Ein Gleis wird mit Warnung gesichert, die Projektierung enthält dafür aber kein Warnsystem.",
  ro_signal_nicht_im_plan: (h) => `Der Sicherungsplan nennt kein Signal Ro 1, Ro 2 oder Ro 3${h.wortlaut ? ` (Wortlaut im Plan: ${h.wortlaut})` : ""}. Das Warnsignal legt die Sicherungsaufsicht bei der Einweisung fest.`,
  warnsystem_typ_offen: "Der Typ des Warnsystems ist in der Projektierung nicht gewählt, bitte von Hand eintragen.",
  postenzahl_offen: "Die Zahl der Zwischenposten ist offen, sie hängt von der Verbindung der Posten vor Ort ab.",
  postenstandort_vorschlag: "Als Vorschlag gekennzeichnete Postenstandorte legt die Sicherungsaufsicht vor Ort fest.",
  sicherheitsraum_fehlt: "Der Sicherungsplan nennt keinen Sicherheitsraum (2.10). Die Räumseite muss vor Arbeitsbeginn festgelegt sein.",
});
