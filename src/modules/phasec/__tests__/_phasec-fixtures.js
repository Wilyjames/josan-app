// ============================================================
//  LES FIXTURES DES SEPT ÉCRANS DE LA PHASE C — INVENTÉES, ET DITES TELLES.
//
//  POURQUOI CE FICHIER EXISTE. Deux bancs rendent désormais les mêmes
//  écrans : `p2.phasec-rendu` (ce que la cascade leur rend) et
//  `p2.phasec-anker` (les prises que le registre vise, clause 232). Deux
//  copies des mêmes fixtures auraient divergé au premier champ ajouté, et
//  l'un des deux bancs aurait mesuré un écran que l'autre ne connaît plus.
//  Une seule source, donc, et elle ne contient QUE des données : aucun
//  composant n'est importé ici, pour que chaque banc garde la main sur ses
//  propres doublures (`vi.mock` est propre à un fichier).
//
//  ANNÉE 2099, « Beispiel », « Muster » : rien de ceci n'existe, ni ne
//  ressemble à quoi que ce soit qui existe. Aucune donnée personnelle
//  n'entre dans le dépôt par ce fichier.
// ============================================================

export const JOUR = (n) => ({
  uhrzeit: "06:00-14:00", kunde: "Beispiel Bahn AG",
  anr: "A-209" + n, pnr: "P-209" + n, sap: "", shareId: "",
});

/**
 *  LES PERSONNES DU BLOC — ET POURQUOI ELLES SONT INDISPENSABLES.
 *
 *  Mesuré le 29.09 : sans elles, `weekEinsaetze` ne rend RIEN. Il n'émet un
 *  Einsatz que par PERSONNE et par jour (woche.js l.612 : « (b.pers||[])
 *  .forEach » puis « const name = ab||gm; if(!name) return; »). Un bloc sans
 *  `pers` fait donc une semaine sans Schicht ; `baustellenRegister` rend un
 *  registre vide ; l'Akte ne trouve aucune grappe ; `postfachDerGruppe` rend
 *  `null` ; et l'écran se peint ENTIER dans ses états vides.
 *
 *  Le banc était vert là-dessus, et c'est tout le sujet : il mesurait la
 *  racine d'un écran qui n'avait jamais rien eu à montrer. Ni le tableau des
 *  Schichten, ni celui du matériel, ni un seul document ne pouvaient
 *  paraître — donc aucune des règles que P2 a écrites pour eux n'était
 *  atteinte. Deux personnes, trois jours : l'écran a enfin de la matière.
 *
 *  Les noms sont manifestement inventés, et aucune donnée personnelle
 *  n'entre ici.
 */
const PERS = (nom, funktion) => ({
  name: nom,
  perDay: [
    { gemeldet: nom, funktion },
    { gemeldet: nom, funktion },
    { gemeldet: nom, funktion },
    {}, {}, {}, {},
  ],
});

export const SEMAINE = {
  tag: "2099-KW01", monday: "2099-01-05",
  titles: ["Baustelle Musterstrecke Nord"],
  blocks: [{
    titles: ["Baustelle Musterstrecke Nord"],
    addr: "Musterweg 1, 00000 Beispielstadt",
    rechnr: "",
    days: [JOUR(1), JOUR(2), JOUR(3), {}, {}, {}, {}],
    pers: [PERS("Muster Person A", "SAS"), PERS("Beispiel Person B", "SIPO")],
  }],
};

export const WEEKS = [SEMAINE];
export const BAUSTELLE_KEY = "2099-KW01|0";
export const DATA = { weeks: WEEKS, stammdaten: { kunden: [] }, ist: {} };

export const DOKUMENT = {
  id: "muster-dok-1", wurzel: "muster-dok-1", version: 1,
  vorlage: "MUSTER-BOGEN", akte: "2099/0001", baustelle: BAUSTELLE_KEY,
  zustand: "entwurf", erstelltAm: "2099-01-06T08:00:00.000Z", von: "Beispiel Prüfer",
  felder: { baustelle: "Baustelle Musterstrecke Nord", pruefer: "Beispiel Prüfer" },
  tabellen: { positionen: [{ nr: "1", bezeichnung: "Musterposition", menge: "2" }] },
  rueckgabe: null,
};

/** Le GABARIT est indispensable : sans lui, `DokumentAnsicht` rend `null`
 *  (`if (!dokument || !G) return null`). Un banc qui l'oublierait mesurerait
 *  une page blanche en croyant mesurer un écran. Celui-ci est inventé de
 *  bout en bout, et ses quatre sortes de section sont là pour que l'écran
 *  peigne vraiment sa grille, ses cases, son tableau et ses signatures. */
export const GABARIT = {
  id: "MUSTER-BOGEN", version: "1", titel: "Musterbogen",
  untertitel: "Erfundene Vorlage — nur für den Prüfstand",
  kopf: [
    { feld: "baustelle", label: "Baustelle" },
    { feld: "pruefer", label: "Prüfer" },
    { feld: "datum", label: "Datum" },
  ],
  abschnitte: [
    { titel: "Felder", art: "felder", felder: [{ feld: "bemerkung", label: "Bemerkung" }] },
    { titel: "Kästen", art: "kaesten", zeilen: [{ nr: "1", label: "Musterprüfpunkt" }] },
    {
      titel: "Positionen", art: "tabelle", tabelle: "positionen",
      spalten: [
        { feld: "nr", label: "Nr." },
        { feld: "bezeichnung", label: "Bezeichnung" },
        { feld: "menge", label: "Menge" },
      ],
    },
  ],
  unterschriften: [{ label: "Auftraggeber" }, { label: "Auftragnehmer" }],
};

/** `stammdaten.kunden` est une liste de NOMS, pas de fiches : c'est ce que
 *  `App.jsx` y met (« kunden:[...kundenStamm,n] »). Une liste d'objets
 *  passerait par `clean()` et peindrait « [object Object] » dans la bannière
 *  — mesuré au premier tour de ce banc, et c'est le banc qui avait tort. */
export const STAMMDATEN = {
  kunden: ["Beispiel Bahn AG", "Muster Infra GmbH"],
  kundenStammdaten: [
    { name: "Beispiel Bahn AG", lnwTyp: "", vorlageVersion: "", gueltigAb: "", bemerkung: "" },
  ],
};

export const RIEN = () => {};
export const PROMESSE = async () => ({ ok: true });

/**
 *  CHAQUE ÉCRAN DU LOT, avec ses props inventées et la classe racine qu'il
 *  DOIT peindre. Si la racine n'apparaît pas, un banc le dit : un écran qui
 *  retombe sur son état vide ne prouve rien de ce qu'on lui demande.
 *
 *  Les composants ARRIVENT EN ARGUMENT et ne sont pas importés ici : chaque
 *  banc les charge lui-même, après avoir posé ses propres doublures.
 *
 *  @param {(c:unknown, p:object)=>unknown} createElement  celui de React
 *  @param {object} K  les six composants, par leur nom
 */
export function ecransBauen(createElement, K) {
  return [
    ["Akte", () => createElement(K.AkteAnsicht, {
      data: DATA, baustelleKey: BAUSTELLE_KEY, onSchliessen: RIEN,
    }), "akt"],
    ["Dokument-Ansicht", () => createElement(K.DokumentAnsicht, {
      dokument: DOKUMENT, kette: [DOKUMENT], gabarit: GABARIT, darfSchreiben: true,
      akteur: "Beispiel Prüfer", toast: RIEN, onVersion: PROMESSE, onExport: PROMESSE,
      onZustand: PROMESSE, onRueckgabe: PROMESSE, onNeueVersion: PROMESSE, onSchliessen: RIEN,
    }), "dka"],
    ["Checkliste", () => createElement(K.Checkliste, {
      weeks: WEEKS, gruppe: { baustelle: "Baustelle Musterstrecke Nord", namen: [], anrs: ["A-2091"], pnrs: ["P-2091"] },
      aktenRegister: null, projekte: [], dokumente: [], darfSchreiben: true,
      onAkteAnlegen: RIEN, onEntwurfSpeichern: RIEN, onDokumentOeffnen: RIEN, onSchliessen: RIEN,
    }), "ckl"],
    ["Kontrolle vorbereiten", () => createElement(K.KontrolleVorbereiten, {
      week: SEMAINE, bi: 0, startTag: 0, sd: { kunden: [] }, akte: null,
      dokumente: [], akteur: "Beispiel Prüfer", darfSchreiben: true,
      onVorbereiten: PROMESSE, onSchliessen: RIEN, toast: RIEN,
    }), "kvb"],
    ["LNW-Vorbereitung (onglet)", () => createElement(K.LnwTab, {
      data: DATA, week: SEMAINE, ist: {}, akteur: "Beispiel Prüfer", darfSchreiben: true, toast: RIEN,
    }), "lnw-tab"],
    ["Kunden (onglet)", () => createElement(K.KundenStammdaten, {
      stammdaten: STAMMDATEN, setStammdaten: RIEN, darfSchreiben: true, toast: RIEN,
    }), "kst"],
  ];
}
