// ============================================================
//  PROJEKTIERUNG · LES PHRASES DES ALERTES DE L'AUDIBILITÉ (akustik.js)
//
//  Une phrase par code. Textes d'écran, en allemand. Une fonction reçoit
//  l'alerte (h) et y lit ses valeurs ; elle ne calcule rien.
// ============================================================

const z = (v) => (v == null ? "?" : String(v).replace(".", ","));

export const AKUSTIK_TEXT = Object.freeze({
  akustik_parameter_unbekannt: (h) => `Der Akustik-Parameter „${h.parameter}“ ist nicht bekannt und wird nicht verwendet.`,
  akustik_parameter_ausserhalb: (h) => `Der Akustik-Parameter „${h.parameter}“ liegt außerhalb der zulässigen Grenzen, es gilt der Standardwert.`,
  akustik_maschine_ohne_pegel: (h) => `Für die Maschine „${h.maschine}“ fehlt der Störschallpegel.`,
  akustik_unter_kataster: (h) => `Der Störschallpegel der Maschine „${h.maschine}“ (${z(h.dbA)} dB(A)) liegt unter dem Orientierungswert des Störschallkatasters (${z(h.katasterDbA)} dB(A)), bitte prüfen.`,
  akustik_stoerschall_fehlt: "Ohne Störschallpegel einer Maschine lässt sich die Hörbarkeit des Warnsignals nicht berechnen.",
  akustik_spitze_ueber_feldkette: (h) => `Der Störschall liegt mit ${z(h.stoerschallDbA)} dB(A) über ${z(h.grenzeDbA)} dB(A): Die feldseitige Warnsignalgeberkette deckt das nicht ab, mobile funkgesteuerte Signalgeber auf der Maschine oder eine maschineneigene Warnanlage vorsehen.`,
  akustik_pegel_fehlt: "Der Warnsignalpegel fehlt, die Hörbarkeit wird nicht berechnet.",
  akustik_warngeber_fehlen: "Anzahl oder Abstand der Warngeber fehlen, die Hörbarkeit wird nicht berechnet.",
  akustik_abstand_ueber_diagramm: (h) => `Der Abstand der Warngeber (${z(h.abstandM)} m) liegt über dem größten Abstand der Diagramme (${z(h.grenzeM)} m).`,
  akustik_kette_kuerzer_als_arbeitsstelle: (h) => `Die Warngeber decken ${z(h.abdeckungM)} m ab, die Arbeitsstelle ist ${z(h.laengeM)} m lang: Die Hörbarkeit ist nur für den abgedeckten Bereich berechnet.`,
  akustik_pegel_am_ohr_zu_hoch: (h) => `Das Warnsignal liegt am Arbeitsplatz über dem eingetragenen Höchstwert von ${z(h.grenzeDbA)} dB(A).`,
  akustik_pegel_am_ohr_zu_niedrig: (h) => `Das Warnsignal liegt am Arbeitsplatz unter dem eingetragenen Mindestwert von ${z(h.grenzeDbA)} dB(A).`,
  akustik_kollektiv_reicht_nicht: (h) => `Bei ${z(h.stoerschallDbA)} dB(A) Störschall reicht die feldseitige Warnsignalgeberkette mit ${z(h.pegelDbA)} dB(A) bei keinem Abstand: Signalgeber auf der Maschine, maschineneigene Warnanlage oder eine andere Warnung (optisch, individuell) nach Festlegung der BzS vorsehen.`,
  akustik_signal_reicht_nicht: (h) => `Das Warnsignal liegt rechnerisch ${z(Math.abs(h.reserveDb))} dB unter dem erforderlichen Pegel: Der Abstand der Warngeber darf höchstens ${z(h.abstandMaxM)} m betragen (geplant ${z(h.abstandM)} m)${h.zusaetzlich ? `, das sind ${h.zusaetzlich} Warngeber mehr` : ""}.`,
  akustik_knapp: (h) => `Das Warnsignal reicht rechnerisch nur knapp (${z(h.reserveDb)} dB Reserve). Die Freifeldrechnung ist bis zu ${z(h.modellDb)} dB günstiger als das Diagramm der BG BAU (C 432), bitte dort ablesen.`,
  akustik_wahrnehmbarkeitsprobe: "Die Rechnung ersetzt die Wahrnehmbarkeitsprobe nicht: Vor Ort ist sie unter den ungünstigsten Arbeits- und Umgebungsbedingungen einschließlich Gehörschutz durchzuführen.",
});
