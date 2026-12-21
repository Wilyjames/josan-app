// ============================================================
//  PROJEKTIERUNG · PLANS D'EXEMPLE (pour essayer sans document réel)
//
//  Quelqu'un qui ouvre le module pour la première fois n'a pas de PDF sous la
//  main : ces plans lui laissent parcourir tout le chemin (lire → contrôler →
//  projeter → sortir) tout de suite.
//
//  TOUT est inventé, et de façon manifeste : « Bf Musterstadt », « Strecke
//  0000 », numéros « XX0-00-0000n », dates de l'an 2000, aucune personne. Le
//  `modell` a la forme exacte de ce que rend siplaModell.js (mêmes champs,
//  mêmes noms), posée à la main : rien ne passe par le lecteur de PDF.
//
//  LA MARQUE : chaque exemple porte `beispiel: true`, et son `modell` aussi.
//  `dossierAnlegen` range le modèle entier dans le dossier : la marque se lit
//  donc en `dossier.modell.beispiel` — `istBeispiel(dossier)` le fait, et
//  reconnaît en secours le numéro « XX0-00-0000n ». Un dossier d'exemple
//  n'est jamais proposé à l'écriture vers le Wochenplan.
//
//  Calcul pur : aucune écriture, aucun stockage.
// ============================================================

/** Le motif des numéros d'exemple (« XX0-00-00001 » … « XX0-00-00009 »). */
export const BEISPIEL_NUMMER = /^XX0-00-0000\d$/;

const STRECKE = "0000 / VzG-Strecke: Musterstadt - Beispielheim";
const BAHNHOF = "Bf Musterstadt";
const KM = Object.freeze([12.4, 13]);

const kmWort = (km) => String(km).replace(".", ",");
const kmSatz = (km) => (km ? `von km ${kmWort(km[0])} bis km ${kmWort(km[1])}` : "");

/** Une voie de travail (2.1). Par défaut fermée (mesure 1), sans circulation. */
function agl({ nr = 1, name = `0000-${nr}, von Musterstadt nach Beispielheim`, km = KM, massnahme = 1, unter = {}, v = 0, vZul = 120 } = {}) {
  return {
    art: "agl", nr, name,
    kmVon: km ? km[0] : null, kmBis: km ? km[1] : null, kmText: kmSatz(km),
    massnahme, angekreuzt: massnahme == null ? [] : [massnahme], unter,
    vZulKmh: vZul, vArbeitKmh: v, fahrten: Boolean(v),
  };
}

/** Une voie voisine (2.2). `vZul` absent : la vitesse de la ligne vaut celle des travaux. */
function ngl({ nr = 1, name = `0000-${nr + 1}, von Beispielheim nach Musterstadt`, km = KM, massnahme, unter = {}, v, vZul, fahrten } = {}) {
  return {
    art: "ngl", nr, name,
    kmVon: km ? km[0] : null, kmBis: km ? km[1] : null, kmText: kmSatz(km),
    massnahme, angekreuzt: massnahme == null ? [] : [massnahme], unter,
    vZulKmh: vZul === undefined ? (typeof v === "number" ? v : null) : vZul, vArbeitKmh: v,
    fahrten: fahrten === undefined ? Boolean(v) : fahrten,
    lage: "im_gesperrten_agl",
    gelegentlich: { uvSperrung: massnahme === 1, benachrichtigung: false, erhoehungSicherheitsfrist: false },
    zusatzIn214: false,
  };
}

/** Un plan entier, de la forme de siplaModell.js, marqué `beispiel: true`. */
function plan({ nr, gleise, km = KM, bahnhof = false, raeumzeitS = null, arbeiten = "Gleismessung (Beispiel)", gleisText, hinweise = [] }) {
  return {
    beispiel: true,
    kopf: {
      nummer: `XX0-00-0000${nr}`, betra: null,
      inKraft: { datum: "03.01.2000", uhrzeit: "08:00" }, ausserKraft: { datum: "14.01.2000", uhrzeit: "17:00" },
      eingang: "01.01.2000", ausgabe: "2.0",
    },
    abschnitte1: [{
      arbeiten,
      ort: bahnhof ? "bahnhof" : "freie_strecke",
      nebenDemGleis: false,
      betriebsstelle: bahnhof ? BAHNHOF : null,
      strecke: bahnhof ? null : STRECKE,
      gleis: gleisText || (bahnhof ? "Gleis 7 von A-Sig 7P bis A-Sig 7N" : "Richtungsgleis zwischen den Signalen 11A und 22B"),
      kmVon: km[0], kmBis: km[1],
      art: "wandernd", laengeM: 60, fortschrittMProStd: 300, punkte: [],
      dauer: "03.01.2000 / 08:00 Uhr - 14.01.2000 / 17:00 Uhr",
      beschaeftigte: "2",
      raeumzeitText: raeumzeitS == null ? "gesperrt" : `${raeumzeitS} s`, raeumzeitS,
      maschinen: [{ anzahl: 1, maschine: "Messwagen (Beispiel)", dbA: 0 }],
    }],
    gleise,
    keinArbeitsgleis: !gleise.some((g) => g.art === "agl"),
    keinNachbargleis: !gleise.some((g) => g.art === "ngl"),
    sicherungsunternehmen: "Beispiel Sicherung GmbH, Musterweg 0, 00000 Musterstadt",
    texte: {
      "2.10": "Feldseitig, außerhalb des Gefahrenbereichs.", "2.11": "Gleise sind zum Überqueren zu sperren.",
      "2.12": "entfällt", "2.13": "entfällt", "2.14": "entfällt", "2.15": "entfällt", "2.16": "entfällt",
    },
    tabelle31: null, abschnitt3: null,
    anlagen: [],
    hinweise,
  };
}

const ABSTEIGEND = Object.freeze([13, 12.4]);

/**
 * Les exemples. Chacun : `id`, `titel` (allemand), `zeigt` (ce que l'exemple
 * montre, en une phrase), `modell`, `optionen` (les réglages du dossier que
 * l'exemple suppose : à poser par `optionSetzen`, un à un), `beispiel: true`.
 * Les chiffres des phrases sont ceux du calcul : le banc les vérifie.
 */
export const BEISPIELE = Object.freeze([
  {
    id: "ein-gleis-sicherungsposten",
    titel: "Ein Gleis mit Sicherungsposten",
    zeigt: "Eingleisige Strecke, das Arbeitsgleis bleibt befahren (80 km/h): Postenplan ohne Warnsystem, Räumzeit 15 s, Sicherheitsfrist 40 s, Annäherungsstrecke 890 m.",
    // Mesure 7 de la voie de travail : Sicherungsposten. Frist = 15 + 25 = 40 s ; 80 / 3,6 × 40 = 888,9 → 890 m.
    modell: plan({ nr: 1, raeumzeitS: 15, gleise: [agl({ massnahme: 7, v: 80, vZul: 80 })] }),
    optionen: {},
  },
  {
    id: "zwei-gleise-atws-technisch",
    titel: "Zwei Gleise, ATWS mit technischer Einschaltung",
    zeigt: "Arbeitsgleis gesperrt, Nachbargleis mit 100 km/h befahren: Warnsystem mit technischer Einschaltung (TD), Annäherungsstrecke 700 m auf beiden Seiten.",
    // Mesure 4 de la voie voisine. Frist 25 s ; 100 / 3,6 × 25 = 694,4 → 700 m.
    modell: plan({ nr: 2, gleise: [agl(), ngl({ massnahme: 4, v: 100 })] }),
    optionen: {},
  },
  {
    id: "atws-handschalter",
    titel: "ATWS mit Handschalter (HFE)",
    zeigt: "Nachbargleis mit 120 km/h: Warnsystem mit Handschalter (HFE), je ein Sicherungsposten an beiden „Beginn der Annäherungsstrecke“, 840 m vor der Arbeitsstelle.",
    // Mesure 5 de la voie voisine. 120 / 3,6 × 25 = 833,3 → 840 m ; 12,400 − 0,840 = 11,560 ; 13,000 + 0,840 = 13,840.
    modell: plan({ nr: 3, gleise: [agl(), ngl({ massnahme: 5, v: 120 })] }),
    optionen: {},
  },
  {
    id: "feste-absperrung-nachbargleis",
    titel: "Feste Absperrung zum Nachbargleis",
    zeigt: "Nachbargleis mit 100 km/h hinter einer Festen Absperrung: kein Warnblatt, dafür 620 m Absperrung (600 m + 10 m Überstand je Seite) mit 310 Elementen und 311 Pfosten.",
    // Mesure 2 de la voie voisine. 13,000 − 12,400 = 600 m ; + 2 × 10 = 620 m ; 620 / 2 = 310 éléments ; 311 poteaux.
    modell: plan({ nr: 4, arbeiten: "Schotterarbeiten (Beispiel)", gleise: [agl(), ngl({ massnahme: 2, v: 100 })] }),
    optionen: { faElementLaengeM: 2, faUeberstandM: 10 },
  },
  {
    id: "bahnhof-mehrere-gleise",
    titel: "Bahnhof mit mehreren Gleisen",
    zeigt: "Bf Musterstadt, Gleis 7 gesperrt, drei Nachbargleise mit 40, 60 und 100 km/h: je Gleis ein eigenes Blatt mit 280 m, 420 m und 700 m Annäherungsstrecke.",
    // 40 → 280 m ; 60 → 420 m ; 100 → 700 m (Frist 25 s).
    modell: plan({
      nr: 5, bahnhof: true,
      gleise: [
        agl({ name: "Gleis 7", vZul: 60 }),
        ngl({ nr: 1, name: "Gleis 6", massnahme: 5, v: 40 }),
        ngl({ nr: 2, name: "Gleis 8", massnahme: 5, v: 60 }),
        ngl({ nr: 3, name: "Gleis 9", massnahme: 5, v: 100 }),
      ],
    }),
    optionen: {},
  },
  {
    id: "km-absteigend-langsamfahrstelle",
    titel: "Absteigende Kilometrierung mit Langsamfahrstelle",
    zeigt: "Der Plan zählt von km 13,0 nach km 12,4 (der große km steht links), Langsamfahrstelle 60 km/h auf einer 160-km/h-Strecke: 420 m Annäherungsstrecke und der Hinweis, die Annäherung an der La zu prüfen.",
    // 60 / 3,6 × 25 = 416,7 → 420 m ; 13,000 + 0,420 = 13,420 (à gauche) ; 12,400 − 0,420 = 11,980 (à droite).
    modell: plan({ nr: 6, km: ABSTEIGEND, gleise: [agl({ km: ABSTEIGEND, vZul: 160 }), ngl({ km: ABSTEIGEND, massnahme: 5, v: 60, vZul: 160 })] }),
    optionen: { planKmAbsteigend: true },
  },
  {
    id: "luecken-im-plan",
    titel: "Plan mit Lücken (Hinweise)",
    zeigt: "Im Nachbargleis fehlt die Geschwindigkeit (Abschnitt 2.9): das Modul nimmt nichts an, zeigt einen sperrenden Hinweis und rechnet kein Blatt, bis der Wert von Hand ergänzt ist.",
    // La valeur manque exprès ; le lecteur de PDF l'aurait signalée de la même façon (geschwindigkeit_2_9_fehlt).
    modell: plan({
      nr: 7,
      gleise: [agl(), ngl({ massnahme: 5, v: null, vZul: null, fahrten: true })],
      hinweise: [{ code: "geschwindigkeit_2_9_fehlt", gleis: "ngl1" }],
    }),
    optionen: {},
  },
].map((b) => Object.freeze({ ...b, beispiel: true })));

/** Un exemple par son `id` ; `null` s'il n'existe pas. */
export const beispielVon = (id) => BEISPIELE.find((b) => b.id === id) || null;

/**
 * Vrai pour un exemple, son `modell`, ou un dossier créé à partir de lui
 * (`dossier.modell.beispiel`, et en secours le numéro « XX0-00-0000n » — du
 * dossier ou du plan). Faux pour tout le reste, y compris `null`.
 */
export function istBeispiel(etwas) {
  if (!etwas || typeof etwas !== "object") return false;
  if (etwas.beispiel === true) return true;
  const modell = etwas.modell && typeof etwas.modell === "object" ? etwas.modell : null;
  if (modell && modell.beispiel === true) return true;
  const nummer = etwas.nummer || (etwas.kopf && etwas.kopf.nummer) || (modell && modell.kopf && modell.kopf.nummer) || "";
  return BEISPIEL_NUMMER.test(String(nummer));
}

/**
 * Le modèle d'un exemple, en copie libre (rien n'est gelé ni partagé) : c'est
 * lui qu'on remet à `dossierAnlegen`. `null` si l'exemple n'existe pas.
 */
export function beispielModell(id) {
  const b = typeof id === "string" ? beispielVon(id) : id;
  return b && b.modell ? JSON.parse(JSON.stringify(b.modell)) : null;
}

// ---- les quatre étapes du module (bande « Erste Schritte ») ----------------

/** Les étapes, dans l'ordre du parcours. */
export const SCHRITTE = Object.freeze([
  { id: "lesen", titel: "Lesen", text: "Sicherungsplan als PDF lesen, von Hand erfassen oder ein Beispiel öffnen." },
  { id: "pruefen", titel: "Prüfen und quittieren", text: "Erkannte Werte prüfen, fehlende Angaben ergänzen, Hinweise quittieren." },
  { id: "projektieren", titel: "Projektieren", text: "Annäherungsstrecken, Blätter und die weiteren Abschnitte ausarbeiten." },
  { id: "ausgabe", titel: "Wochenplan und PDF", text: "Das geprüfte Dossier in den Wochenplan übernehmen und als PDF ausgeben." },
]);

/** Le rang (1 à 4) d'une étape donnée par son numéro ou sa clé ; 1 si rien ne se reconnaît. */
export function schrittNummer(schritt) {
  if (typeof schritt === "number" && Number.isFinite(schritt)) return Math.min(SCHRITTE.length, Math.max(1, Math.round(schritt)));
  const i = SCHRITTE.findIndex((s) => s.id === schritt);
  if (i >= 0) return i + 1;
  const n = Number(schritt);
  return typeof schritt === "string" && schritt.trim() && Number.isFinite(n) ? schrittNummer(n) : 1;
}

/** L'état d'une étape devant l'étape en cours. */
export const schrittStand = (nr, aktuell) => (nr < aktuell ? "erledigt" : nr === aktuell ? "jetzt" : "offen");
