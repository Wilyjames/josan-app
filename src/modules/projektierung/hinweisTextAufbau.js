// ============================================================
//  PROJEKTIERUNG · LES PHRASES DU PLAN DE POSE ET DES PROTOCOLES
//  (aufstellplan.js, protokolle.js)
//
//  Une phrase par code. Textes d'écran, en allemand. Une valeur variable
//  passe par une fonction (h) => phrase, comme dans hinweisTextWeitere.js.
// ============================================================

const m = (x) => (typeof x === "number" ? String(Math.round(x * 10) / 10).replace(".", ",") : "?");

export const AUFBAU_TEXT = Object.freeze({
  aufbau_ohne_stueckliste: "Für dieses Blatt gibt es keine Stückliste, der Aufstellplan wird nicht berechnet.",
  aufbau_warngeber_angaben_fehlen: "Anzahl oder Abstand der Warngeber fehlen, die Standorte werden nicht berechnet.",
  aufbau_gleisseite_fehlt: "Die Gleisseite der Warngeberkette ist nicht angegeben, sie wird nicht angenommen.",
  aufbau_zentrale_km_fehlt: "Der Standort der Zentrale fehlt, Entfernungen und Kabel zur Zentrale werden nicht berechnet.",
  aufbau_einschaltstelle_km_fehlt: "Für eine Einschaltstelle fehlt die Kilometerangabe.",
  aufbau_ausschaltstelle_km_fehlt: (h) => `Für ${h.anzahl ?? "?"} Ausschaltstelle(n) fehlt die Kilometerangabe.`,
  aufbau_ausschaltstellen_mehr_als_geplant: (h) => `Es sind ${h.angegeben ?? "?"} Standorte für Ausschaltstellen angegeben, geplant sind ${h.geplant ?? "?"}.`,
  aufbau_kette_kuerzer_als_warnbereich: (h) => `Die Warngeberkette (${m(h.ketteM)} m) reicht nicht über den Warnbereich (${m(h.laengeM)} m), ${m(h.restM)} m bleiben ohne Warngeber. Die Kette wandert mit der Arbeitsstelle oder braucht mehr Warngeber.`,
  aufbau_abstand_enger_als_plan: (h) => `Die Warngeber stehen im Abstand von ${m(h.schrittM)} m statt ${m(h.abstandM)} m, damit der erste und der letzte an den Grenzen des Warnbereichs stehen.`,
  aufbau_abstand_weiter_als_plan: (h) => `Mit ${h.anzahl ?? "?"} Warngebern an den Grenzen des Warnbereichs beträgt der Abstand ${m(h.schrittM)} m statt ${m(h.abstandM)} m. Für ${m(h.abstandM)} m von Grenze zu Grenze sind ${h.noetig ?? "?"} Warngeber nötig.`,
  aufbau_kettenbeginn_angepasst: "Der angegebene Beginn der Kette liegt außerhalb des Warnbereichs und wurde an dessen Grenze gelegt.",
  aufbau_geraete_ueber_systemgrenze: (h) => `${h.anzahl ?? "?"} Warngeber überschreiten die Systemgrenze von ${h.max ?? "?"} Geräten.`,
  aufbau_teilnehmer_zaehlung_pruefen: (h) => `Mit Zentrale und Sendern sind es ${h.anzahl ?? "?"} Funkteilnehmer bei einer Grenze von ${h.max ?? "?"}. Ob Zentrale und Sender mitzählen, steht in der Betriebsanleitung.`,
  aufbau_kette_ueber_systemgrenze: (h) => `${h.anzahl ?? "?"} Warngeber an einer Kette überschreiten die Grenze von ${h.max ?? "?"} je Kette.`,
  aufbau_einschaltstellen_ueber_systemgrenze: (h) => `${h.anzahl ?? "?"} Einschaltstellen überschreiten die Systemgrenze von ${h.max ?? "?"}.`,
  aufbau_kabel_ueber_systemgrenze: (h) => `Die Kabellänge von ${m(h.kabelM)} m überschreitet die Systemgrenze von ${m(h.maxM)} m.`,
  aufbau_kabel_unvollstaendig: "Die Kabellänge ist unvollständig, weil Standorte fehlen.",
  aufbau_repeater_noetig: (h) => `${h.geraet ?? "Gerät"}: ${m(h.entfernungM)} m zur Zentrale liegen über der Funkreichweite von ${m(h.reichweiteM)} m, ein Repeater ist nötig.`,
  aufbau_funkreichweite_ueberschritten: (h) => `${h.geraet ?? "Gerät"}: ${m(h.entfernungM)} m zur Zentrale liegen über der Funkreichweite von ${m(h.reichweiteM)} m, auch mit Repeater.`,
  aufbau_reihenfolge_vorschlag: "Die Reihenfolge von Aufbau und Abbau ist ein Vorschlag des Hauses, maßgebend ist die Betriebsanleitung des Herstellers.",
  protokoll_warnzeit_fehlt: "Die berechnete Warnzeit fehlt, im Protokoll bleibt das Feld leer.",
  protokoll_ohne_aufstellplan: "Ohne Aufstellplan werden keine Protokolle vorbereitet.",
});

/** Les mots du tableau (écran, CSV, protocoles). */
export const AUFBAU_WORT = Object.freeze({
  rolle: Object.freeze({ zentrale: "Zentrale", warngeber: "Warngeber", einschaltstelle: "Einschaltstelle", ausschaltstelle: "Ausschaltstelle" }),
  gleisseite: Object.freeze({ links: "links der Gleisachse", rechts: "rechts der Gleisachse", gleis: "im Gleis" }),
  anbindung: Object.freeze({ funk: "Funk", kabel: "Kabel" }),
  funk: Object.freeze({ direkt: "direkt", repeater: "über Repeater", ueberschritten: "außer Reichweite", ungeprueft: "Reichweite nicht belegt", unbekannt: "Standort fehlt" }),
  spalten: Object.freeze(["Nr.", "Gerät", "Rolle", "km", "Gleisseite", "Gleis", "Anbindung", "Entfernung zur Zentrale [m]", "Kabel zum Vorgänger [m]", "Aufbau Schritt", "Abbau Schritt"]),
});

/** La phrase d'une alerte, ou son code si la phrase manque. */
export function aufbauText(h) {
  const t = h && AUFBAU_TEXT[h.code];
  return typeof t === "function" ? t(h) : t || (h && h.code) || "";
}
