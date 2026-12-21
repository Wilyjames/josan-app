// ============================================================
//  PROJEKTIERUNG · LES SYSTÈMES DE FESTE ABSPERRUNG (FA)
//
//  Même maison que systeme.js : chaque nombre porte sa source (`quelle` =
//  une clé de FA_QUELLEN, `stelle` = l'endroit du document). Une valeur que
//  je n'ai pas LUE dans une source publique vaut `null` : elle se saisit
//  « aus der Betriebsanleitung », elle ne se devine pas.
//
//  Recherche du 16.11.2026 (sources publiques seulement) :
//   · LU : « Lastenheft für Feste Absperrung (FA) », DB Netz AG, Version 1.1,
//     Stand 01.03.2020 (public, dbinfrago.com) — ce que TOUT système admis
//     doit tenir : Holm de 3,20 m au plus, réglage de 1,95 à 2,35 m (2,55 m
//     pour les Neuzulassungen) de l'axe par pas de 10 cm, passage de trains à
//     160 km/h au moins, isolement, Bahnerdung des Holme métalliques.
//   · LU : la page et la brochure Goldschmidt « Gleissicherung » : barrière
//     magnétique en deux composants, pour aiguillages et Stromschiene ;
//     AUCUNE donnée chiffrée publique (notices chez le partenaire Rail Safety
//     Systems).
//   · NON TROUVÉ : la liste de la DB des FA bahntechnisch freigegeben (le
//     Merkblatt 132.0118V11 en parle, le fichier n'est pas public) ; un
//     produit FA de ZÖLLNER ou de Schweizer Electronic ; l'entraxe des
//     montants, le nombre de Holme par champ, l'écart des Bahnerdungen, la
//     largeur d'un passage de quelque système que ce soit ; l'Anhang 07 de
//     la RRil 132.0118 (non public).
//  Donc DEUX profils seulement, et aucun profil inventé pour une marque dont
//  je n'ai lu aucun produit.
//
//  Aucun texte d'écran ici, sauf les libellés des champs à saisir (FELDER).
// ============================================================

const quelle = (dokument, stand, url, art) => Object.freeze({ dokument, stand, url, art });

/** Les documents lus. `art` : "regel", "hersteller" ou "haus". */
export const FA_QUELLEN = Object.freeze({
  db_lastenheft_fa: quelle("DB Netz AG: Lastenheft für Feste Absperrung (FA), Version 1.1", "01.03.2020",
    "https://www.dbinfrago.com/resource/blob/11161726/d1388805ec8973f425ca14e0da48e025/Lastenheft-FA-data.pdf", "regel"),
  db_vordruck_muster: quelle("DB Netz AG: Vordruck 132.0118V10 Sicherungsplan, Muster 4", "16.01.2023",
    "https://www.dbinfrago.com/resource/blob/11161716/8e578831c7ab268c23477eab6d86c3b0/132-0118V10-Sicherungsplan-Muster-4-data.pdf", "regel"),
  bp_2016_01: quelle("BahnPraxis B 1/2016: Neuer Anhang 06 „Feste Absperrung“ zum Modul 132.0118", "01/2016",
    "https://www.uv-bund-bahn.de/fileadmin/user_upload/inhalte/dokumente/Publikationen/BahnPraxis_B/Archiv/BahnPraxisB-2016_01.pdf", "regel"),
  // Lue dans la copie déjà téléchargée par la session ; l'adresse d'origine n'a pas été notée (comme systeme.js).
  dguv_101_024: quelle("DGUV Regel 101-024 (GUV-R 2150): Sicherungsmaßnahmen bei Arbeiten im Gleisbereich von Eisenbahnen", "01/2008", null, "regel"),
  goldschmidt_gleissicherung: quelle("Goldschmidt: Gleissicherung, magnetische Gleisabsperrung (Broschüre und Internetseite)", "16.11.2026",
    "https://www.goldschmidt.com/wp-content/uploads/Goldschmidt_Gleissicherung_DE.pdf", "hersteller"),
  betriebsanleitung: quelle("Betriebsanleitung des eingesetzten Systems (vom Haus einzutragen)", null, null, "haus"),
});

/**
 * Une valeur sourcée. `wert: null` = non trouvée dans une source publique.
 * `vermerk` : "bis_zu" (maximum), "mindestens" (minimum exigé), "sic" (cité tel quel).
 */
const w = (wert, einheit, quelleId, stelle = null, vermerk = null, auch = null) => Object.freeze({ wert, einheit, quelle: quelleId, stelle, vermerk, ...(auch ? { auch } : {}) });
const offen = (einheit) => w(null, einheit, null);

const L = "db_lastenheft_fa";

/** Ce que les règles publiques fixent, quel que soit le système. */
export const FA_REGELN = Object.freeze({
  /** « Die waagerechten Holme der FA dürfen eine Länge von 3,20 m nicht überschreiten. » */
  holmLaengeMaxM: w(3.2, "m", L, "2.2.2.1", "bis_zu"),
  /** « Die Auflagerpunkte müssen in einem Bereich 0,4 m verstellbar sein. » */
  auflagerVerstellbarM: w(0.4, "m", L, "2.2.2.1"),
  /** DGUV 5.8 : au moins 0,75 m au-dessus du rail. Le Lastenheft écrit « über Schienenunterkante […] mindestens 750 mm ». */
  hoeheMinM: w(0.75, "m", "dguv_101_024", "5.8", "mindestens", [w(0.75, "m", L, "2.2.1.1: Höhe des Querholmes über Schienenunterkante mindestens 750 mm", "sic")]),
  /** « Höchster Punkt der Festen Absperrung (Stütze oder Holm) darf maximal 0,76 m über Schienenoberkante sein. » */
  hoechsterPunktUeberSoM: w(0.76, "m", L, "2.2.1.1", "bis_zu"),
  /** Rehausse, exigée des Neuzulassungen : « von mindestens 450 mm bis zu maximal 600 mm ». */
  erhoehungMinM: w(0.45, "m", L, "2.2.1.2 (Neuzulassungen)"),
  erhoehungMaxM: w(0.6, "m", L, "2.2.1.2 (Neuzulassungen)", "bis_zu"),
  /** « Der Abstand der FA muss von 1,95 m bis 2,35 m zur Gleisachse in Stufen von 10 cm (Toleranzmaß +- 50 mm) verstell- und fixierbar sein. » */
  abstandGleisachseMinM: w(1.95, "m", L, "2.2.1.1", null, [w(1.9, "m", "db_vordruck_muster", "2.2 Nr. 3: 1,90 – 2,50 m"), w(1.9, "m", "bp_2016_01", "Regellichtraum")]),
  abstandGleisachseMaxM: w(2.35, "m", L, "2.2.1.1", null, [w(2.55, "m", L, "2.2.1.2 (Neuzulassungen): 1,95 m bis 2,55 m")]),
  abstandStufeM: w(0.1, "m", L, "2.2.1.1"),
  abstandToleranzM: w(0.05, "m", L, "2.2.1.1"),
  /** « […] dass eine Vorbeifahrtgeschwindigkeit von Zügen von mindestens 160 km/h möglich ist. » */
  vVorbeifahrtKmh: w(160, "km/h", L, "2.1.2.1", "mindestens", [w(280, "km/h", L, "2.1.2.2 (Neuzulassungen): min. 280 km/h und max. 300 km/h", "mindestens")]),
  /** Pendant les travaux, sans avertissement / avec ATWS : cases 2 et 3 du Vordruck. */
  vArbeitOhneWarnungKmh: w(120, "km/h", "db_vordruck_muster", "2.2 Nr. 2", "bis_zu"),
  vArbeitMitWarnungKmh: w(160, "km/h", "db_vordruck_muster", "2.2 Nr. 3", "bis_zu"),
  /** Réduction du Gleisbereich latéral derrière une FA. */
  reduzierungM: w(0.2, "m", "dguv_101_024", "5.8", "bis_zu"),
  /** Avec Gleisbaumaschinen : pas de FA sous 5,00 m d'entraxe des voies. */
  gleisabstandGbmMinM: w(5, "m", "db_vordruck_muster", "2.2 Nr. 2 und 3, Ausschlusskriterium Gleisabstand", "mindestens"),
  /** « […] Isolationswert von größer 1,0 kOhm zwischen der Schiene und Erde, gemessen mit 500 V Wechselspannung (AC) ». */
  isolationSchieneErdeKOhm: w(1, "kΩ", L, "2.2.3", "mindestens"),
  /** « Der Isolationswert zwischen den Halterungen der FA muss jederzeit größer als 50 kOhm […] sein. » */
  isolationHalterungenKOhm: w(50, "kΩ", L, "2.2.3", "mindestens"),
  /** Bahnerdung des Holme métalliques : « Prüfspannung 45 kV AC auch im nassen und verschmutzten Zustand ». */
  erdungPruefspannungKV: w(45, "kV", L, "2.2.3"),
  /** Un filet à la place des Holme intermédiaires ne laisse pas passer une boule de 250 mm ; entre Holme : 470 mm. */
  holmAbstandKugelMm: w(470, "mm", L, "2.2.2.1"),
  /** Tapis antibruit sur la FA : « mit mindestens 2 Befestigungen an einem Querholm », jusqu'à 200 km/h. */
  schallschutzVMaxKmh: w(200, "km/h", L, "2.4", "bis_zu"),
});

/** Ce que le Lastenheft exige sans chiffre (affiché avec les limites). Clé → endroit du document. */
export const FA_ANFORDERUNGEN_SYSTEM = Object.freeze({
  schienenfuss: Object.freeze({ quelle: L, stelle: "2.2.1.1" }),
  isolierstoss: Object.freeze({ quelle: L, stelle: "2.2.3" }),
  gleisfreimeldung: Object.freeze({ quelle: L, stelle: "2.2.3" }),
  bahnerdung_metallholme: Object.freeze({ quelle: L, stelle: "2.2.3" }),
  durchschlupf: Object.freeze({ quelle: L, stelle: "2.1.2.1" }),
  holme_ohne_werkzeug: Object.freeze({ quelle: L, stelle: "2.2.2.1" }),
  regellichtraum_bereich_a: Object.freeze({ quelle: L, stelle: "2.1.2.1" }),
});

/** Les champs d'un profil : unité et libellé allemand (écran). Tous `null` tant qu'ils ne sont pas lus. */
export const FA_FELDER = Object.freeze({
  elementLaengeM: Object.freeze({ einheit: "m", name: "Länge eines Feldes (Holmlänge)" }),
  pfostenAbstandM: Object.freeze({ einheit: "m", name: "Abstand der Pfosten" }),
  holmeJeFeld: Object.freeze({ einheit: "Stück", name: "Holme je Feld" }),
  endstueckeJeEnde: Object.freeze({ einheit: "Stück", name: "Endabschlüsse je Abschnittsende" }),
  hoeheUeberSoM: Object.freeze({ einheit: "m", name: "Höhe über Schienenoberkante" }),
  abstandMinM: Object.freeze({ einheit: "m", name: "Kleinster einstellbarer Abstand zur Gleisachse" }),
  abstandMaxM: Object.freeze({ einheit: "m", name: "Größter einstellbarer Abstand zur Gleisachse" }),
  vMaxKmh: Object.freeze({ einheit: "km/h", name: "Zulässige Vorbeifahrgeschwindigkeit" }),
  erdungAbstandM: Object.freeze({ einheit: "m", name: "Abstand der Bahnerdungen" }),
});

export const FA_BEFESTIGUNGEN = Object.freeze(["magnet", "klemmung"]);

const profil = (id, hersteller, baureihe, mehr = {}) => Object.freeze({
  id, hersteller, baureihe, typ: "feste_absperrung",
  befestigung: null, befestigungQuelle: null, weichen: null, stromschiene: null,
  /** `null` : la liste de la DB des FA admises n'a pas été trouvée (16.11.2026). */
  dbFreigabe: null,
  ...mehr,
  grenzen: Object.freeze({ ...Object.fromEntries(Object.entries(FA_FELDER).map(([k, f]) => [k, offen(f.einheit)])), ...(mehr.grenzen || {}) }),
});

const LISTE = [
  // Sans marque : seulement ce que le Lastenheft exige de tout système admis.
  profil("generisch", null, "Feste Absperrung nach Lastenheft FA (ohne Hersteller)", {
    grenzen: {
      abstandMinM: FA_REGELN.abstandGleisachseMinM,
      abstandMaxM: FA_REGELN.abstandGleisachseMaxM,
      vMaxKmh: FA_REGELN.vVorbeifahrtKmh,
    },
  }),
  // Goldschmidt (notices et certificats : partenaire Rail Safety Systems). Rien de chiffré n'est public.
  profil("goldschmidt_magnet", "Goldschmidt (Kooperationspartner Rail Safety Systems)", "Magnetische Feste Absperrung", {
    befestigung: "magnet", befestigungQuelle: "goldschmidt_gleissicherung", weichen: true, stromschiene: true,
    grenzen: {
      abstandMinM: FA_REGELN.abstandGleisachseMinM,
      abstandMaxM: FA_REGELN.abstandGleisachseMaxM,
      vMaxKmh: FA_REGELN.vVorbeifahrtKmh,
    },
  }),
];

export const FA_PROFILE = Object.freeze(Object.fromEntries(LISTE.map((p) => [p.id, p])));
export const FA_STANDARD_PROFIL = "generisch";

/** Un profil par sa clé ; `null` si la clé est inconnue ; le générique si rien n'est choisi. */
export function faProfilVon(wert) {
  if (wert == null || wert === "") return FA_PROFILE[FA_STANDARD_PROFIL];
  if (typeof wert === "string") return FA_PROFILE[wert] || null;
  return typeof wert === "object" && wert.grenzen ? wert : null;
}

const istZahl = (x) => typeof x === "number" && Number.isFinite(x);

/**
 * Les valeurs effectives d'un système : la saisie de la maison (Betriebsanleitung
 * du système réellement posé) passe avant le profil, qui passe avant les
 * réglages de regelwerk.js (longueur d'élément, entraxe). Rien d'autre.
 * @param {object} profilObjekt  un profil de FA_PROFILE
 * @param {object} eingaben  { feld: nombre } saisi par la maison
 * @param {object} regelwerte  { elementLaengeM, pfostenAbstandM } venus de regelwerk.js
 * @returns {Record<string, {wert:number|null, einheit:string, herkunft:"betriebsanleitung"|"profil"|"regelwerk"|null, quelle:string|null, stelle:string|null, vermerk:string|null}>}
 */
export function faWerte(profilObjekt, eingaben = {}, regelwerte = {}) {
  const p = profilObjekt || FA_PROFILE[FA_STANDARD_PROFIL];
  const aus = {};
  for (const [feld, f] of Object.entries(FA_FELDER)) {
    const saisie = (eingaben || {})[feld];
    const g = p.grenzen[feld];
    if (istZahl(saisie) && saisie > 0) aus[feld] = { wert: saisie, einheit: f.einheit, herkunft: "betriebsanleitung", quelle: "betriebsanleitung", stelle: null, vermerk: null };
    else if (g && istZahl(g.wert)) aus[feld] = { wert: g.wert, einheit: f.einheit, herkunft: "profil", quelle: g.quelle, stelle: g.stelle, vermerk: g.vermerk };
    else if (istZahl((regelwerte || {})[feld])) aus[feld] = { wert: regelwerte[feld], einheit: f.einheit, herkunft: "regelwerk", quelle: null, stelle: null, vermerk: null };
    else aus[feld] = { wert: null, einheit: f.einheit, herkunft: null, quelle: null, stelle: null, vermerk: null };
  }
  return aus;
}
