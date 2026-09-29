// ============================================================
//  UPDATE 5 · 29.09.2026 — LE WORTLAUT DES DEUX IMPRIMÉS, REPRODUIT.
//
//  ============================================================
//  CE FICHIER NE SE TRADUIT PAS, ET C'EST LA RAISON DE SON EXISTENCE.
//
//  Tout ce qui est écrit ici est le texte IMPRIMÉ sur deux formulaires qui
//  n'appartiennent pas à la maison : le `Tagesnachweis/-Protokoll Personal` de
//  DB Fahrwegdienste GmbH (`FB B1-02-01`, `Gültig ab: 01.01.2024`) et le
//  `Leistungsnachweis` InfraGO (feuille `SiLei`). Ce ne sont ni des libellés
//  d'écran, ni des statuts, ni des motifs : ce sont les cases d'un papier
//  contractuel, relevées le 28.09 dans `docs/UPDATES-13/D6-D11-lnw-matrices.md`.
//
//  Écrire « Justificatif de prestation - n° : » à la place de
//  `Leistungsnachweis - Nr.:` sur une feuille qui part chez le donneur
//  d'ordre ne serait pas une traduction : ce serait un autre document. La
//  maison a déjà mesuré ce que coûte un format qui ne colle pas (« un format
//  qui ne colle pas se lit comme une absence ») ; un LIBELLÉ qui ne colle pas
//  vaut pire, parce qu'il se lit comme une autre case.
//
//  Deux libellés portent des fautes du fichier d'origine, et elles sont
//  reproduites telles quelles : `Firma  und Name` porte DEUX espaces, et
//  `Sh2 - Scheiben` son tiret entouré d'espaces. Le Wortlaut fait foi.
//
//  Les coupures de mot (`Einschalt-` / `stellen`) sont celles du papier. Elles
//  ne sont pas un choix de mise en page : c'est ainsi que le libellé est
//  imprimé, et c'est aussi ce qui le fait tenir dans sa colonne.
//
//  ============================================================
//  À CAUSE DE CELA, `src/__tests__/i18n.logik.test.js` EXCLUT CE FICHIER,
//  nommément et avec ce motif. L'exclusion est étroite par construction : ce
//  fichier ne contient QUE la reproduction des deux imprimés et la fabrique du
//  gabarit qui les dispose. Tout texte que la MAISON adresse à quelqu'un — un
//  refus, un manque, un avertissement d'écran — vit dans `lib/lnw.js` ou
//  `lib/kunden.js`, et se traduit en cinq langues comme le reste.
//
//  Les trois `hinweis` ci-dessous sont à la frontière, et ils sont ici à
//  dessein : ils s'impriment SUR la feuille, à côté des cases qu'ils
//  expliquent, et une feuille contractuelle se lit dans la langue de son
//  formulaire.
// ============================================================
import { LNW_FWD, LNW_INFRAGO, istMusterTyp, refusKunde } from "./kunden.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Dix rangs imprimés sur le gabarit FWD comme sur l'exemple manuscrit
 *  (relevé §2.4, vérifié sur les deux pièces). */
export const FWD_ZEILEN_PRO_BLATT = 10;

/** Douze rangs numérotés sur `Vorlage LNW _Infrago-Josan_leer.xls`, lignes 26
 *  à 37 de la feuille `SiLei` (relevé §1.5). L'exemple `Lohr am Main_13.09`
 *  en porte QUINZE : le gabarit fourni ne peut pas produire l'exemple fourni.
 *  Douze est donc PROVISOIRE (clause 223) et la feuille l'affiche. */
export const INFRAGO_ZEILEN_PRO_BLATT = 12;

export const INFRAGO_ZEILEN_HINWEIS =
  "Vorläufig zwölf Zeilen je Blatt: die Vorlage zeigt zwölf, das vorliegende Beispiel fünfzehn. Die maßgebliche Fassung ist noch von der Musterverantwortung zu bestätigen.";

export const INFRAGO_BUERO_HINWEIS =
  "Spalten SVS, NK, ÜZ, NZ, SZ, FZ: *** Im Büro auszufüllen!!! *** — nicht vom Sakra. LE: Leistungseinheit = NK + ÜZ.";

export const MATERIAL_HINWEIS =
  "Die Materialspalten bleiben leer: das Haus kennt heute nur Ausgabe und Rückgabe, keinen bestätigten Verbrauch. Eine Lagerausgabe ist kein Nachweis.";

// ------------------------------------------------------------
//  LES COLONNES.
//
//  LES POIDS SONT MESURÉS, PAS ESTIMÉS. Chacun vaut le plus long mot
//  insécable de sa colonne — libellé en gras 8 pt ou contenu en 8,5 pt, le
//  plus large des deux — plus les 8 pt de gouttière du moteur, puis un peu
//  d'air. La somme des minima vaut 708 pt côté FWD et 732 pt côté InfraGO,
//  pour 766 pt de largeur utile en A4 paysage : c'est serré, et c'est pour
//  cela que `messeDokumentPdf` est jouée AVANT le tracé dans le banc de
//  chaîne. Le premier essai a d'ailleurs rougi sur `Datum` — « 13.09.2026 »
//  voulait 42,2 pt et n'en recevait que 35,1. C'est exactement le n°452, pris
//  cette fois avant que la feuille parte.
// ------------------------------------------------------------
export const FWD_SPALTEN = [
  { feld: "tagFwd", label: "Tag\nDatum /\nAbkürz.", gewicht: 42 },
  { feld: "name", label: "Mitarbeiter\n(Name, Vorname)\nin Druckbuchstaben", gewicht: 88 },
  { feld: "personalnr", label: "Personal-\nnummer", gewicht: 48 },
  { feld: "taetigkeit", label: "beschäftigt\nals", gewicht: 55 },
  { feld: "von", label: "von\nUhrzeit", gewicht: 38 },
  { feld: "bis", label: "bis\nUhrzeit", gewicht: 38 },
  { feld: "pause", label: "Pause\nStd./Min", gewicht: 42, ausrichtung: "right" },
  { feld: "mfw", label: "Betriebs-\nzeit MFW\nh", gewicht: 48, ausrichtung: "right" },
  { feld: "einschaltstellen", label: "Einschalt-\nstellen\nSt", gewicht: 50, ausrichtung: "right" },
  { feld: "handeinschalter", label: "Handein-\nschalter\nSt", gewicht: 48, ausrichtung: "right" },
  { feld: "baustellenlaenge", label: "Baustellen-\nlänge\nm", gewicht: 55, ausrichtung: "right" },
  { feld: "sh2", label: "Sh2 -\nScheiben\nSt", gewicht: 48, ausrichtung: "right" },
  { feld: "warngeber", label: "Warngeber\nSt", gewicht: 54, ausrichtung: "right" },
  { feld: "bemerkungen", label: "Bemerkungen", gewicht: 66 },
  { feld: "unterschrift", label: "Meine Angaben sind\nvollständig und richtig\nUnterschrift Mitarbeiter", gewicht: 56 },
];

export const INFRAGO_SPALTEN = [
  { feld: "nr", label: "Nr", gewicht: 18, ausrichtung: "right" },
  { feld: "name", label: "Name /\nMitarbeiter", gewicht: 80 },
  { feld: "datumLang", label: "Datum", gewicht: 53 },
  { feld: "tag", label: "Tag", gewicht: 23 },
  { feld: "von", label: "von\nStd. / Min.", gewicht: 30 },
  { feld: "bis", label: "bis\nStd. / Min.", gewicht: 30 },
  { feld: "pause", label: "Pause\nMin.", gewicht: 33, ausrichtung: "right" },
  { feld: "taetigkeit", label: "Tätigkeit", gewicht: 42 },
  { feld: "gsmr", label: "GSMR", gewicht: 45, ausrichtung: "right" },
  { feld: "wgh", label: "WGH", gewicht: 45, ausrichtung: "right" },
  { feld: "eg", label: "EG", gewicht: 45, ausrichtung: "right" },
  { feld: "eb", label: "EB", gewicht: 45, ausrichtung: "right" },
  { feld: "sh2", label: "Sh2", gewicht: 45, ausrichtung: "right" },
  { feld: "pkwKm", label: "PKW /\nkm", gewicht: 45, ausrichtung: "right" },
  { feld: "svs", label: "SVS", gewicht: 25, ausrichtung: "right" },
  { feld: "nk", label: "NK", gewicht: 20, ausrichtung: "right" },
  { feld: "uez", label: "ÜZ", gewicht: 20, ausrichtung: "right" },
  { feld: "nz", label: "NZ", gewicht: 20, ausrichtung: "right" },
  { feld: "sz", label: "SZ", gewicht: 19, ausrichtung: "right" },
  { feld: "fz", label: "FZ", gewicht: 19, ausrichtung: "right" },
  { feld: "bemerkungen", label: "Bemerkungen", gewicht: 64 },
];

/** Les champs de gestion répétés sur CHAQUE feuille (relevé §1.2 et §2.2). */
export const FWD_KOPFFELDER = [
  { schluessel: "nr", label: "Tagesnachweis/-Protokoll Personal Nr." },
  { schluessel: "aar", label: "zur AAR Nummer" },
  { schluessel: "sap", label: "zur SAP / IH-Nummer" },
  { schluessel: "bahnstelle", label: "Bahnstelle" },
  { schluessel: "rahmenkostenstelle", label: "Rahmenkostenstelle" },
  { schluessel: "buendel", label: "Bündelmaßnahme zu:" },
  { schluessel: "baumassnahme", label: "Baumaßnahme" },
  { schluessel: "monatJahr", label: "Monat / Jahr der Ausführung" },
  { schluessel: "interneNr", label: "interne Nr. / Objektnr." },
  { schluessel: "ortStrecke", label: "Ort / Strecke, km" },
  { schluessel: "datum", label: "Datum" },
  { schluessel: "auftragnehmer", label: "Auftragnehmer / Beauftragter des Auftragnehmers" },
];

export const INFRAGO_KOPFFELDER = [
  { schluessel: "lnNr", label: "Leistungsnachweis - Nr.:" },
  { schluessel: "monat", label: "Monat" },
  { schluessel: "jahr", label: "Jahr" },
  { schluessel: "objektNr", label: "Objekt-Nr.:" },
  { schluessel: "auftraggeber", label: "Auftraggeber:" },
  { schluessel: "projekt", label: "Projekt:" },
  { schluessel: "einsatzort", label: "Einsatzort:" },
  { schluessel: "projektNr", label: "Projekt-Nr.:" },
];

/** Les zones de signature : dessinées, VIDES, toujours. */
export const FWD_UNTERSCHRIFTEN = [
  { label: "Auftraggeber · sachl. richtig — OE, Datum" },
  { label: "Name in Druckbuchstaben" },
  { label: "Unterschrift, Funktion" },
  { label: "Firmenintern geprüft; sachlich richtig — Datum, Unterschrift Vorgesetzter" },
];

export const INFRAGO_UNTERSCHRIFTEN = [
  { label: "Sachlich richtig durch SAKRA — Datum, Unterschrift" },
  { label: "Firma  und Name des SAKRA in Blockschrift" },
  { label: "Sachlich richtig durch Auftraggeber — Datum, Unterschrift" },
  { label: "Firma  und Name des Auftraggebers in Blockschrift" },
];

export const LNW_SPALTEN = { [LNW_FWD]: FWD_SPALTEN, [LNW_INFRAGO]: INFRAGO_SPALTEN };
export const LNW_KOPFFELDER = { [LNW_FWD]: FWD_KOPFFELDER, [LNW_INFRAGO]: INFRAGO_KOPFFELDER };
export const LNW_ZEILEN_PRO_BLATT = { [LNW_FWD]: FWD_ZEILEN_PRO_BLATT, [LNW_INFRAGO]: INFRAGO_ZEILEN_PRO_BLATT };

/** Le découpage en FEUILLES.
 *  · FWD : une feuille par JOUR (l'en-tête porte UN `Datum`), dix lignes par
 *    feuille, feuilles supplémentaires au-delà.
 *  · InfraGO : douze lignes par feuille, sur toute la période. */
export function lnwBlaetter(typ, zeilen) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const max = LNW_ZEILEN_PRO_BLATT[txt(typ)] || liste.length || 1;
  const out = [];
  if (txt(typ) === LNW_FWD) {
    const tage = [...new Set(liste.map((z) => z.datum))].sort();
    for (const t of tage) {
      const desTages = liste.filter((z) => z.datum === t);
      for (let i = 0; i < desTages.length; i += max) {
        out.push({ datum: t, zeilen: desTages.slice(i, i + max) });
      }
    }
    // Une période sans une seule ligne garde UNE feuille : le brouillon existe
    // et dit ce qui manque, au lieu de rendre un gabarit sans sections que
    // personne ne saurait lire.
    return out.length ? out : [{ datum: null, zeilen: [] }];
  }
  for (let i = 0; i < liste.length; i += max) {
    out.push({ datum: null, zeilen: liste.slice(i, i + max) });
  }
  return out.length ? out : [{ datum: null, zeilen: [] }];
}

/**
 *  LE GABARIT D'UNE PÉRIODE — construit à partir des feuilles réellement
 *  nécessaires. Le gabarit est une DONNÉE (C1) : le nombre de feuilles en fait
 *  donc partie, et chaque feuille porte son en-tête de gestion COMPLET, comme
 *  les exemplaires de carnet qu'elle remplace.
 *
 *  `datumText` est passé par l'appelant (`lib/lnw.js`) : ce fichier reproduit
 *  un papier, il ne sait pas formater une date.
 */
export function lnwGabarit(typ, { blaetter = [], vorlageVersion = null, material = null, datumText = null } = {}) {
  const t = txt(typ);
  if (!istMusterTyp(t)) return { refus: refusKunde("kein_muster", { lnwTyp: t || null }) };
  const istFwd = t === LNW_FWD;
  const kopffelder = LNW_KOPFFELDER[t];
  const spalten = LNW_SPALTEN[t];
  const datum = typeof datumText === "function" ? datumText : (x) => txt(x);
  const abschnitte = [];

  blaetter.forEach((bl, i) => {
    const n = i + 1;
    const titel = istFwd && bl.datum
      ? `Blatt ${n} von ${blaetter.length} · ${datum(bl.datum)}`
      : `Blatt ${n} von ${blaetter.length}`;
    abschnitte.push({
      art: "felder", titel,
      felder: kopffelder.map((k) => ({ feld: `b${n}_${k.schluessel}`, label: k.label })),
    });
    abschnitte.push({ art: "tabelle", titel: "Arbeitszeit und Personal", tabelle: `blatt${n}`, spalten });
  });

  if (!istFwd) abschnitte.push({ art: "hinweis", text: INFRAGO_BUERO_HINWEIS });
  if (!istFwd) abschnitte.push({ art: "hinweis", text: INFRAGO_ZEILEN_HINWEIS });
  abschnitte.push({ art: "hinweis", text: MATERIAL_HINWEIS });
  if (material != null) {
    abschnitte.push({
      art: "tabelle", titel: "Material — geplant, nicht bestätigt", tabelle: "material_geplant",
      spalten: [
        { feld: "artikel", label: "Artikel", gewicht: 4 },
        { feld: "menge", label: "Menge", gewicht: 1, ausrichtung: "right" },
        { feld: "einheit", label: "Einheit", gewicht: 1 },
        { feld: "boxen", label: "Box", gewicht: 1, ausrichtung: "right" },
        { feld: "lage", label: "Lage", gewicht: 1 },
      ],
    });
  }

  return {
    gabarit: {
      id: istFwd ? "LNW-FWD" : "LNW-INFRAGO",
      version: txt(vorlageVersion) || "ohne Musterversion",
      titel: istFwd ? "Tagesnachweis/-Protokoll Personal" : "Leistungsnachweis",
      untertitel: "Vorbereitung zur Unterschrift — kein angenommener Leistungsnachweis",
      quelle: istFwd
        ? "DB Fahrwegdienste GmbH · FB B1-02-01"
        : "Vorlage LNW InfraGO / Josan · Blatt SiLei",
      // Les deux imprimés relevés sont des A4 PAYSAGE (842 × 595 pt).
      querformat: true,
      kopf: [
        { feld: "auftraggeber", label: "Auftraggeber" },
        { feld: "baustelle", label: "Baustelle" },
        { feld: "zeitraum", label: "Zeitraum" },
        { feld: "anr", label: "A-Nr." },
      ],
      abschnitte,
      unterschriften: istFwd ? FWD_UNTERSCHRIFTEN : INFRAGO_UNTERSCHRIFTEN,
    },
  };
}
