// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DES SONDERFÄLLE (sonderfaelle.js)
//
//  Une phrase par code ; une fonction quand la phrase porte une valeur.
//  Textes d'écran, en allemand.
// ============================================================

const leer = (x) => (x == null || x === "" || (typeof x === "number" && !Number.isFinite(x)));
export const SONDER_TEXT = Object.freeze({
  sonder_wert_ausserhalb: (h) => `Der eingegebene Wert${leer(h.wert) ? "" : ` ${h.wert}`} liegt außerhalb des zulässigen Bereichs und wird nicht verwendet.`,

  // ── Bahnübergangsposten ─────────────────────────────────────────────
  buep_anordnung_massgebend: "Anzahl der Posten, Mittel und Schließzeit richten sich nach der betrieblichen Anordnung des Infrastrukturbetreibers, die Berechnung ersetzt sie nicht.",
  buep_geschwindigkeit_fehlt: "Die Geschwindigkeit am Bahnübergang fehlt, ohne sie wird keine Ankündigungsstrecke berechnet.",
  buep_schliesszeit_fehlt: "Die Zeit vom Ankündigen der Fahrt bis zum gesperrten und geräumten Bahnübergang fehlt, sie wird nicht angenommen.",
  buep_gleise_fehlen: "Die Anzahl der Gleise am Bahnübergang fehlt.",
  buep_richtungen_offen: "Ob jedes Gleis in beiden Richtungen befahren wird, ist nicht angegeben, es werden beide Richtungen gezählt.",
  buep_strecke_nicht_berechenbar: "Die Ankündigungsstrecke lässt sich mit diesen Angaben nicht berechnen.",
  buep_sichtweite_fehlt: "Die Sichtweite vom Bahnübergang auf die Strecke fehlt, ob der Posten die Fahrt rechtzeitig sieht, bleibt offen.",
  buep_sicht_reicht_nicht: (h) => `Die Sichtweite ist${leer(h.fehltM) ? "" : ` um ${h.fehltM} m`} kürzer als die Ankündigungsstrecke, die Fahrten müssen dem Posten angekündigt werden.`,
  buep_posten_fehlen: "Die Anzahl der Bahnübergangsposten fehlt, sie wird nicht angenommen.",
  buep_mittel_fehlen: "Für die Bahnübergangsposten sind keine Mittel ausgewählt.",

  // ── Weichenbereich ──────────────────────────────────────────────────
  weiche_fahrwege_pruefen: "Alle Fahrwege, über die die Arbeitsstelle erreicht werden kann, sind aufzuführen, die Geschwindigkeit je Fahrweg steht im VzG bzw. in der Betra.",
  weiche_raeumzeit_fehlt: "Die Räumzeit fehlt, ohne Sicherheitsfrist wird keine Annäherungsstrecke berechnet.",
  weiche_zweige_fehlen: "Für den Weichenbereich sind mindestens zwei Fahrwege anzugeben.",
  weiche_geschwindigkeit_fehlt: (h) => `Für ${leer(h.zweig) ? "einen Fahrweg" : h.zweig} fehlt die Geschwindigkeit.`,
  weiche_strecke_nicht_berechenbar: (h) => `Für ${leer(h.zweig) ? "einen Fahrweg" : h.zweig} lässt sich die Annäherungsstrecke nicht berechnen.`,
  weiche_v_ueber_plan: (h) => `Ein Fahrweg wird ${leer(h.vKmh) ? "schneller" : `mit ${h.vKmh} km/h`} befahren${leer(h.vPlanKmh) ? " als im Sicherungsplan genannt" : `, der Sicherungsplan nennt höchstens ${h.vPlanKmh} km/h`}, maßgebend ist die höhere Geschwindigkeit.`,

  // ── Ohne seitlichen Sicherheitsraum ─────────────────────────────────
  ohne_raum_ort_fehlt: "Die Art des Engpasses ist nicht angegeben.",
  ohne_raum_raeumort_fehlt: "Der Ort, an den die Versicherten das Gleis räumen, ist nicht angegeben.",
  ohne_raum_geschwindigkeit_fehlt: "Die Geschwindigkeit fehlt, ohne sie wird keine Annäherungsstrecke berechnet.",
  ohne_raum_regel_raeumzeit_fehlt: "Die Räumzeit ohne Engpass ist nicht bekannt, der Vergleich bleibt offen.",
  ohne_raum_raeumzeit_fehlt: "Die verlängerte Räumzeit fehlt, sie wird vom Unternehmer festgelegt und nicht angenommen.",
  ohne_raum_strecke_nicht_berechenbar: "Die Annäherungsstrecke lässt sich mit diesen Angaben nicht berechnen.",
  ohne_raum_raeumzeit_ueber_sipo: (h) => `Die Räumzeit liegt über ${leer(h.maxS) ? "der Höchstgrenze" : `${h.maxS} s`}, eine Sicherung durch Sicherungsposten im nicht gesperrten Arbeitsgleis ist damit ausgeschlossen.`,
  ohne_raum_raeumzeit_ueber_atws: (h) => `Die Räumzeit liegt über ${leer(h.maxS) ? "der Höchstgrenze" : `${h.maxS} s`}, im nicht gesperrten Arbeitsgleis ist damit auch die Warnung durch ein Warnsystem ausgeschlossen, das Gleis ist zu sperren.`,
  ohne_raum_raeumzeit_kuerzer: "Die verlängerte Räumzeit ist kürzer als die Räumzeit ohne Engpass, bitte prüfen.",

  // ── Zwischen Gleisen ────────────────────────────────────────────────
  zwischen_gleisabstand_fehlt: "Der Gleisabstand fehlt.",
  zwischen_geschwindigkeit_fehlt: "Für die Prüfung zwischen den Gleisen werden die Geschwindigkeiten beider Gleise gebraucht.",
  zwischen_nicht_berechenbar: "Der Raum zwischen den Gleisen lässt sich mit diesen Angaben nicht berechnen.",
  zwischen_kein_aufenthalt: (h) => `Zwischen den Gefahrenbereichen bleibt ${leer(h.zwischenraumM) ? "zu wenig Raum" : `${String(h.zwischenraumM).replace(".", ",")} m`}${leer(h.erforderlichM) ? "" : `, erforderlich sind ${String(h.erforderlichM).replace(".", ",")} m`}, der Aufenthalt zwischen den Gleisen ist nicht zulässig.`,

  // ── Rangierbetrieb ──────────────────────────────────────────────────
  rangier_oertlich_massgebend: "Geschwindigkeit und Ankündigung der Rangierfahrten richten sich nach den örtlichen Regeln des Betreibers, die Berechnung ersetzt sie nicht.",
  rangier_geschwindigkeit_fehlt: "Die Geschwindigkeit der Rangierfahrten fehlt, sie wird nicht angenommen.",
  rangier_raeumzeit_fehlt: "Die Räumzeit fehlt, ohne Sicherheitsfrist wird keine Annäherungsstrecke berechnet.",
  rangier_strecke_nicht_berechenbar: "Die Annäherungsstrecke lässt sich mit diesen Angaben nicht berechnen.",
  rangier_ankuendigung_fehlt: "Wer die Rangierfahrten ankündigt, ist nicht angegeben.",
  rangier_sichtweite_fehlt: "Ohne Ankündigung muss die Annäherungsstrecke eingesehen werden, die Sichtweite fehlt.",
  rangier_sicht_reicht_nicht: (h) => `Die Sichtweite ist${leer(h.fehltM) ? "" : ` um ${h.fehltM} m`} kürzer als die Annäherungsstrecke und eine Ankündigung ist nicht angegeben.`,
  rangier_sicht_kurz_ankuendigung_noetig: (h) => `Die Sichtweite ist${leer(h.fehltM) ? "" : ` um ${h.fehltM} m`} kürzer als die Annäherungsstrecke, die Sicherung hängt an der Ankündigung der Rangierfahrten.`,

  // ── Stromschiene ────────────────────────────────────────────────────
  strom_betreiber_massgebend: "Abschaltung, Schutzabstand und Abdeckungen richten sich nach den Regeln des Betreibers der Stromschiene, die Berechnung ersetzt sie nicht.",
  strom_spannung_fehlt: "Die Nennspannung der Stromschiene fehlt, ohne sie wird kein Schutzabstand genannt.",
  strom_abschaltung_offen: "Ob die Stromschiene abgeschaltet wird, ist nicht angegeben.",
  strom_unter_spannung: "Die Stromschiene bleibt unter Spannung, der Schutzabstand ist einzuhalten oder die Stromschiene ist abzudecken.",
  strom_abdeckung_fehlt: "Die Stromschiene bleibt unter Spannung, eine abzudeckende Länge ist nicht angegeben.",
  strom_element_fehlt: "Die Länge einer Stromschienenabdeckung fehlt, die Anzahl wird nicht berechnet.",

  // ── Kleinstarbeitsstelle ────────────────────────────────────────────
  selbst_umfang_offen: "Ob die Arbeiten kurzzeitig und von geringem Umfang sind, ist nicht angegeben.",
  selbst_umfang_nicht_gering: "Die Arbeiten sind nicht kurzzeitig und von geringem Umfang, die Sicherung durch einen der Versicherten ist damit ausgeschlossen.",
  selbst_versicherte_fehlen: "Die Anzahl der Versicherten fehlt.",
  selbst_raeumzeit_fehlt: "Die Räumzeit fehlt, sie wird nicht angenommen.",
  selbst_geschwindigkeit_fehlt: "Die Geschwindigkeit fehlt, ohne sie wird keine Annäherungsstrecke berechnet.",
  selbst_nicht_berechenbar: "Die Annäherungsstrecke lässt sich mit diesen Angaben nicht berechnen.",
  selbst_pruefung_offen: "Eine weitere Bedingung der Kleinstarbeitsstelle ist offen, bitte in den weiteren Projektierungen prüfen.",
  selbst_kleingruppe_mehr_als_drei: "Es sind mehr als drei Versicherte, die Sicherung durch einen der Versicherten ist damit ausgeschlossen.",
  selbst_kleingruppe_raeumzeit_ueber_5: "Die Räumzeit liegt über 5 Sekunden, die Sicherung durch einen der Versicherten ist damit ausgeschlossen.",
  selbst_kleingruppe_ueber_200: "Die Geschwindigkeit liegt über 200 km/h, die Sicherung durch einen der Versicherten ist damit ausgeschlossen.",
  selbst_sichtweite_fehlt: "Die Sichtweite fehlt, ob der Beginn der Annäherungsstrecke eingesehen wird, bleibt offen.",
  selbst_sichtweite_reicht_nicht: "Die Sichtweite reicht nicht bis zum Beginn der Annäherungsstrecke.",
});
