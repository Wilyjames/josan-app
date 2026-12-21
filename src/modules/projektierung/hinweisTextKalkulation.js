// ============================================================
//  PROJEKTIERUNG · LES PHRASES DE LA KALKULATION (kalkulation.js)
//
//  Une phrase par code (ou une fonction (h) => phrase quand l'alerte porte
//  un poste ou un nombre). Textes d'écran, en allemand. KALK_WORT : les
//  libellés des postes, des groupes et des sommes — écran et export CSV.
// ============================================================

export const KALK_WORT = Object.freeze({
  personal: "Personal", montage: "Auf- und Abbau", material: "Gerät (Vorhaltung)", fahrten: "Fahrten",
  sicherungsaufsicht: "Sicherungsaufsicht",
  aussenposten: "Sicherungsposten (Außenposten)",
  zwischenposten: "Sicherungsposten (Zwischenposten)",
  innenposten: "Sicherungsposten (Innenposten)",
  ueberwachungsposten: "Überwachungsposten",
  handschalterposten: "Sicherungsposten mit Handschalter",
  absperrposten: "Absperrposten",
  bediener: "Bediener ATWS",
  montage_zeile: "Aufbau (Monteur ATWS)", demontage: "Abbau (Monteur ATWS)",
  zentrale: "Zentrale", warngeber: "Warngeber", einschaltstelle: "Einschaltstelle", handschalter: "Handschalter",
  detektor: "Zugdetektor", sender: "Sender", ausschaltstelle: "Ausschaltstelle", repeater: "Repeater", kabel: "Kabel",
  fa_element: "Feste Absperrung, Elemente", fa_pfosten: "Feste Absperrung, Pfosten",
  anfahrt: "An- und Abfahrten", fahrtkm: "Fahrtkilometer",
  summe_personal: "Summe Personal", summe_montage: "Summe Auf- und Abbau", summe_material: "Summe Gerät", summe_fahrten: "Summe Fahrten",
  zwischensumme: "Zwischensumme", zuschlag_nacht: "Nachtzuschlag", zuschlag_sonntag: "Sonntagszuschlag",
  gesamt: "Gesamt", teilsumme: "Teilsumme (Sätze fehlen)",
});

/** Le libellé d'un poste : la ligne « montage » et le groupe « montage » portent le même identifiant. */
export const kalkWort = (id, alsZeile = false) => (alsZeile && id === "montage" ? KALK_WORT.montage_zeile : KALK_WORT[id] || id);

const posten = (h) => (Array.isArray(h.posten) ? h.posten : [h.posten]).map((p) => kalkWort(p, true)).join(", ");

export const KALKULATION_TEXT = Object.freeze({
  kalk_schichten_fehlen: "Die Anzahl der Schichten fehlt, ohne sie werden keine Personenstunden berechnet.",
  kalk_schichtstunden_fehlen: "Die Stunden je Schicht fehlen, ohne sie werden keine Personenstunden berechnet.",
  kalk_schichten_aus_wochenplan: (h) => `Gerechnet wird mit den ${h.wochenplan == null ? "" : `${h.wochenplan} `}Schichten des Wochenplans${h.eingabe == null ? ", nicht mit der Eingabe" : `, eingegeben sind ${h.eingabe}`}.`,
  kalk_anzahl_fehlt: (h) => `${posten(h)}: Die Anzahl geht aus dem Sicherungsplan nicht hervor, bitte eingeben.`,
  kalk_anzahl_offen: (h) => `${posten(h)}: Die Anzahl ist in der Projektierung noch offen und fehlt in der Kalkulation.`,
  kalk_tage_fehlen: "Die Vorhaltetage fehlen, ohne sie werden keine Gerätetage berechnet.",
  kalk_tage_aus_schichten: (h) => `Vorhaltetage nicht angegeben, angesetzt sind die ${h.tage == null ? "" : `${h.tage} `}Kalendertage der Schichten. Standzeiten zwischen den Schichten sind nicht enthalten.`,
  kalk_montage_fehlt: "Die Stunden für Auf- und Abbau fehlen.",
  kalk_satz_fehlt: (h) => `Ohne Satz, im Betrag nicht enthalten: ${posten(h)}.`,
  kalk_satz_ungueltig: (h) => `${posten(h)}: Der Satz ist keine gültige Zahl und wird nicht gerechnet.`,
  kalk_zuschlag_prozent_fehlt: (h) => `${h.art === "nacht" ? "Nachtschichten" : "Sonntagsschichten"} sind angegeben, der Zuschlag in Prozent fehlt.`,
  kalk_zuschlag_schichten_zu_viele: (h) => `Es sind mehr ${h.art === "nacht" ? "Nachtschichten" : "Sonntagsschichten"} angegeben${h.schichten == null ? "" : ` (${h.schichten})`} als Schichten${h.von == null ? "" : ` (${h.von})`}, gerechnet wird mit ${h.von == null ? "der Zahl der Schichten" : h.von}.`,
});

/** La phrase d'une alerte de la Kalkulation ; le code nu quand il est inconnu. */
export function kalkulationHinweisText(h) {
  const t = KALKULATION_TEXT[h && h.code];
  return typeof t === "function" ? t(h) : t || (h && h.code) || "";
}
