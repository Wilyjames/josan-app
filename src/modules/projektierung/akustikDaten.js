// ============================================================
//  PROJEKTIERUNG · AUDIBILITÉ DU SIGNAL — LES DONNÉES
//
//  Aucun calcul ici. Trois choses :
//    1. QUELLEN_AKUSTIK — les sources publiques lues le 16.11.2026, avec la
//       phrase qui porte la règle ;
//    2. PARAMETER_AKUSTIK — chaque valeur du calcul, à la forme de
//       regelwerk.js ({wert, einheit, min, max, werte, quelle}). `wert: null`
//       = non trouvé dans une source publique lue : la maison le saisit ;
//    3. KATASTER_MASCHINEN — la liste publique « Störschallkataster » (valeurs
//       d'orientation, non contraignantes) ; la liste de la maison, elle,
//       part VIDE (HAUS_MASCHINEN_START).
// ============================================================

const U_C432 = "https://www.bgbau.de/fileadmin/Medien-Objekte/Medien/Bausteine/c_432/c_432.pdf";
const U_KATASTER = "https://www.dbinfrago.com/resource/blob/11161714/90d55fabd47b225cb079c3c5c759852a/Stoerschallkataster-data.pdf";

export const QUELLEN_AKUSTIK = Object.freeze({
  bgbau_c432: Object.freeze({
    titel: "BG BAU, Baustein C 432: Arbeiten im Gleisbereich, Automatische Warnsysteme, Wahrnehmbarkeit akustischer Warnsignale",
    url: U_C432, gelesen: "16.11.2026",
    saetze: Object.freeze([
      "Der Signalpegel muss auf der gesamten Baustelle am Ohr der Beschäftigten um mindestens + 3 dB(A) über dem Störschallpegel liegen.",
      "Signalgeber mit max. 106 dB(A) Signalpegel dürfen beim Einsatz von Maschinen gemäß Störschallkataster nicht eingesetzt werden.",
      "bei feldseitigem Warnsystem mit Signalgebern 126 dB(A) im Abstand von 30 m bei Aufstellung unter 15° zur Gleisachse: Störschallspitzen der Maschine > 97 dB(A) feststellen und mobile funkgesteuerte Signalgeber auf der Maschine einsetzen.",
      "LS, 1 m [dB(A)] = Warnsignalgeberpegel, e = Abstand Warnsignalgeber bis Achse",
      "Vor Ort stets eine Wahrnehmbarkeitsprobe durchführen.",
    ]),
  }),
  db_stoerschallkataster: Object.freeze({
    titel: "DB InfraGO AG: Maschineneigene Störschallpegel LN [dB(A)] von Gleisbaumaschinen (Störschallkataster), Stand 11/2012",
    url: U_KATASTER, gelesen: "16.11.2026",
    saetze: Object.freeze([
      "Bei den Schallquellentypen I, II, III wurde der Störschall 1 m neben der Maschine und 0,8 m sowie 1,6 m über SO des Arbeitsgleises gemessen (Maschine in Betrieb).",
      "Bei Schallquellentyp IV wurde der Störschall am Ohr des Bedieners in Arbeitshaltung gemessen (Maschine in Betrieb).",
      "Bei den angegebenen Werten handelt es sich um unverbindliche Orientierungswerte.",
      "Zugfahrten auf einem dritten Gleis müssen mit einem Störschall LN von 100 dB(A) berücksichtigt werden!",
      "Vor Ort ist stets eine Hörprobe durchzuführen.",
    ]),
  }),
  // Norme payante : son texte n'a pas été lu ; ce qui suit vient d'un article du DGUV/IFA qui la résume.
  ifa_2012_023: Object.freeze({
    titel: "DGUV/IFA, S. Dantscher: Erfahrungen und Richtlinien für Warnsignale am Arbeitsplatz (zu DIN EN ISO 7731)",
    url: "https://presse.dguv.de/medien/ifa/de/pub/grl/pdf/2012_023.pdf", gelesen: "16.11.2026",
    saetze: Object.freeze([
      "Der Signalpegel soll auch bei sehr lauten Störgeräuschen 118 dB(A) nicht überschreiten. Als Mindestwert wird 65 dB(A) angegeben",
      "Wird der Summenpegel gemessen, muss die Differenz zwischen den beiden A-bewerteten Pegeln mindestens 15 dB betragen.",
    ]),
  }),
});

const Q_C432_3DB = "BG BAU C 432, Erforderlicher Signalpegel: mindestens + 3 dB(A) über dem Störschallpegel am Ohr der Beschäftigten";
const Q_C432_DIAGRAMM = "BG BAU C 432, Diagramm: LS, 1 m = Warnsignalgeberpegel, e = 6,5 m, Warnsignalgeber-Abstand 2a bis 30 m";
const Q_C432_97 = "BG BAU C 432: Störschallspitzen der Maschine > 97 dB(A) bei feldseitiger Kette 126 dB(A) im Abstand von 30 m";
const Q_KATASTER_3GL = "Störschallkataster (Stand 11/2012), Hinweis zur AWS-Projektierung: Zugfahrten auf einem dritten Gleis";
const Q_PHYSIK = "Abstandsgesetz der Punktschallquelle im Freifeld (Rechenannahme, keine Vorschrift): 6 dB je Abstandsverdopplung";
const Q_HAUS_RECHNUNG = "Rechenannahme des Hauses (16.11.2026): nur der nächste Warngeber zählt; die energetische Summe ist günstiger als das Diagramm der BG BAU";
const Q_IFA_7731 = "DGUV/IFA, Dantscher: Erfahrungen und Richtlinien für Warnsignale am Arbeitsplatz (2012), zu DIN EN ISO 7731: Der Signalpegel soll auch bei sehr lauten Störgeräuschen 118 dB(A) nicht überschreiten. Als Mindestwert wird 65 dB(A) angegeben (Sekundärquelle, Norm selbst nicht gelesen)";

/**
 * @typedef {{wert:any, einheit?:string, min?:number, max?:number, werte?:any[], quelle:string}} Parameter
 */
export const PARAMETER_AKUSTIK = Object.freeze({
  /** Marge du signal au-dessus du bruit, à l'oreille. */
  ueberStoerschallDb: { wert: 3, einheit: "dB(A)", min: 3, max: 20, quelle: Q_C432_3DB },
  /** Distance de référence d0 du niveau nominal d'un Warnsignalgeber. */
  bezugsabstandM: { wert: 1, einheit: "m", min: 0.1, max: 10, quelle: Q_C432_DIAGRAMM },
  /** Décroissance par décade de distance : 20 = source ponctuelle. */
  abnahmeJeDekadeDb: { wert: 20, einheit: "dB", min: 10, max: 30, quelle: Q_PHYSIK },
  /** Distance e entre la chaîne et l'axe de la voie de travail. */
  ketteAbstandGleisachseM: { wert: 6.5, einheit: "m", min: 0.5, max: 30, quelle: Q_C432_DIAGRAMM },
  /** Les diagrammes officiels s'arrêtent à 30 m d'écart. */
  abstandDiagrammMaxM: { wert: 30, einheit: "m", min: 1, max: 100, quelle: Q_C432_DIAGRAMM },
  /** naechster = seul le Warngeber le plus proche compte ; energetisch = somme de tous. */
  summierung: { wert: "naechster", werte: ["naechster", "energetisch"], quelle: Q_HAUS_RECHNUNG },
  /** Bruit d'un train sur une troisième voie. */
  stoerschallDrittesGleisDbA: { wert: 100, einheit: "dB(A)", min: 100, quelle: Q_KATASTER_3GL },
  /** Au-delà, la chaîne côté champ ne suffit plus : Signalgeber sur la machine. */
  stoerschallSpitzeFeldketteDbA: { wert: 97, einheit: "dB(A)", min: 60, max: 130, quelle: Q_C432_97 },
  /** Niveau maximal du signal à l'oreille (source secondaire sur la norme). */
  pegelAmOhrMaxDbA: { wert: 118, einheit: "dB(A)", min: 80, max: 130, quelle: Q_IFA_7731 },
  /** Niveau minimal absolu du signal (source secondaire sur la norme). */
  pegelAmOhrMinDbA: { wert: 65, einheit: "dB(A)", min: 40, max: 130, quelle: Q_IFA_7731 },
});

/** Niveaux nominaux LS,1m des courbes du diagramme de la BG BAU (C 432). */
export const PEGELSTUFEN_DBA = Object.freeze([106, 110, 116, 120, 126]);

const k = (typ, name, dbA) => Object.freeze({ typ, name, dbA, quelle: "db_stoerschallkataster" });
/**
 * Le Störschallkataster public (Stand 11/2012). Valeurs d'orientation : le
 * bruit annoncé par l'entreprise dans l'Abschnitt 1 du Sicherungsplan prime.
 * Types I à III : mesuré à 1 m de la machine ; type IV : à l'oreille.
 */
export const KATASTER_MASCHINEN = Object.freeze([
  k("I", "Bettungsreinigungsmaschine", 110),
  k("I", "Planumsverbesserungsmaschine", 110),
  k("I", "Gleisumbauzug", 110),
  k("I", "Bandspeichereinheiten (BSW, MFS)", 97),
  k("II", "Stopfmaschine", 106),
  k("III", "Schotterplaniermaschine / Schotterpflug", 113),
  k("III", "Portalkran", 96),
  k("III", "Zweiwegebagger / GAF / Gleishublader ohne Anbaugeräte", 91),
  k("III", "Zweiwegebagger mit Stopfaggregat", 96),
  k("III", "Zweiwegebagger mit Rüttelplatte", 98),
  k("III", "Zweiwegebagger mit Schotterbesen", 104),
  k("IV", "Handstopfmaschine bzw. Einzelkraftstopfer", 108),
  k("IV", "2 oder 4 Kraftstopfer an einer Schwelle", 114),
  k("IV", "1 ROBEL Schwingstopfer 62.05 (Verbrennungsmotor)", 98),
  k("IV", "2 ROBEL Schwingstopfer 62.05 an einer Schwelle (Verbrennungsmotor)", 101),
  k("IV", "Elektrische Schwingstopfeinheit (bestehend aus 4 Stück)", 95),
  k("IV", "Schraubmaschine", 90),
  k("IV", "Schleifmaschine", 105),
  k("IV", "Schienentrennschleifmaschine", 114),
  k("IV", "2 Schienentrennschleifmaschinen in einem Gleisquerschnitt", 114),
  k("IV", "Winkelschleifer handgeführt", 106),
  k("IV", "Schienenbohrmaschine", 100),
  k("IV", "Schwellenbohrmaschine", 107),
  k("IV", "Tragbare Schlagschraubmaschine", 105),
  k("IV", "Schienenbandsäge", 96),
  k("IV", "Federnagelziehmaschine", 86),
  k("IV", "Clipmaschine", 82),
  k("IV", "Motorkettensäge", 108),
  k("IV", "Freischneider (Vegetationsarbeiten)", 112),
]);

/** La liste propre à la maison : vide au départ, elle se saisit (nom libre + dB(A)). */
export const HAUS_MASCHINEN_START = Object.freeze([]);

/**
 * Les paramètres effectifs : défauts, puis les couches (maison, dossier).
 * Clé inconnue ou valeur hors bornes : dans `verstoesse`, le défaut reste.
 * @param {...object} schichten
 * @returns {{werte: object, herkunft: object, verstoesse: Array<{code:string, parameter:string, wert:any}>}}
 */
export function akustikParameter(...schichten) {
  const werte = {};
  const herkunft = {};
  const verstoesse = [];
  for (const [name, p] of Object.entries(PARAMETER_AKUSTIK)) { werte[name] = p.wert; herkunft[name] = 0; }
  schichten.forEach((schicht, i) => {
    for (const [name, v] of Object.entries(schicht || {})) {
      const p = Object.hasOwn(PARAMETER_AKUSTIK, name) ? PARAMETER_AKUSTIK[name] : null;
      if (!p) { verstoesse.push({ code: "akustik_parameter_unbekannt", parameter: name, wert: v }); continue; }
      if (v === undefined || v === null) continue;
      const ok = p.werte ? p.werte.includes(v)
        : typeof v === "number" && Number.isFinite(v) && (p.min == null || v >= p.min) && (p.max == null || v <= p.max);
      if (!ok) { verstoesse.push({ code: "akustik_parameter_ausserhalb", parameter: name, wert: v }); continue; }
      werte[name] = v;
      herkunft[name] = i + 1;
    }
  });
  return { werte, herkunft, verstoesse };
}
