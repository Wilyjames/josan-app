// ============================================================
//  S2 · PREMIER ÉTAGE (UNITÉ) — LA VORSCHAU D'UNE ÉCHÉANCE ET LA
//  BEDARFSPROGNOSE.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① TROIS ÉTATS, JAMAIS DEUX. Une pièce dont la validité est inconnue n'est
//      ni valable ni échue : elle est inconnue, et le dossier l'écrit ainsi.
//      Une source NON LUE rend `null`, pas `[]` — « aucune pièce n'arrive à
//      échéance » est une affirmation, et on ne l'a pas mesurée (n°450).
//
//   ② LES VACATIONS SE NOMMENT. « 3 vacations concernées » sans pouvoir les
//      nommer serait un compte muet : chaque dossier porte qui, quand, quel
//      chantier, quelle fonction.
//
//   ③ L'HORIZON EST UN PARAMÈTRE. Trente jours est un DÉFAUT nommé, pas un
//      nombre écrit dans le code : un réglage le change, un appelant le force,
//      et une valeur hors bornes retombe sur le défaut.
//
//   ④ LE RENOUVELLEMENT A TROIS ÉTATS LUI AUSSI. Un exemplaire encore valable
//      fait DISPARAÎTRE le dossier (c'est le juge existant qui le dit) ; une
//      fassung plus récente au Datencenter que la source ne connaît pas rend le
//      renouvellement INCONNU — elle ne le déclare pas documenté.
//
//   ⑤ LA VORSCHAU NE MODIFIE RIEN. « Une simulation ne modifie pas le réel »
//      (§8) : les sources passées en argument sont identiques après l'appel.
//
//   ⑥ LE REFACTOR DE `qualifikationFuer` N'A RIEN CHANGÉ. Ses quatre mots
//      sortent dans les mêmes cinq cas qu'avant que `scheineFuer` existe.
//
//   ⑦ LA BEDARFSPROGNOSE REND LES TROIS NOMBRES DU §2, et son détail nomme les
//      exclus. 12 SA demandés, 10 mobilisables, déficit 2 ; 18 BÜP, 12,
//      déficit 6 — exactement le tableau du concept, sur un monde inventé.
//
//   ⑧ LE §8 EN TOUTES LETTRES : « elle ne présente pas automatiquement une
//      personne comme disponible parce que son planning n'a pas été lu ». Une
//      disponibilité non lue ne compte NI dans la capacité, NI dans le déficit.
//
//   ⑨ LE TÉMOIN POSITIF. Un monde entièrement mesuré et entièrement couvert
//      rend zéro dossier, zéro déficit, et le DIT (`gemessen: true`) : sans ce
//      témoin, un banc vert ne prouverait que l'absence de calcul.
//
//  LE MONDE EST INVENTÉ, ET IL EST DIT TEL. Les personnes « A. Muster », « B.
//  Beispiel », « C. Muster », « D. Beispiel », « E. Muster », « F. Beispiel »,
//  « G. Muster », « H. Beispiel », les chantiers « Musterstadt » et
//  « Musterstadt Nord » : aucune donnée réelle n'entre dans le dépôt, et c'est
//  une règle renforcée ici, parce que le sujet touche les pièces de personnes.
//  Les prénoms que le concept cite ne sont PAS repris.
//
//  L'ARBRE DES MODULES SE PAIE AVANT LA MONTRE (24.09) : tout est importé au
//  niveau du fichier, jamais dans un `it`.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  ablaufVorschau, vorschauHorizont, vorschauQuelle, dossierZuId,
  dossiersFuerEinsatz, dossiersFuerPerson, dossierText, erneuerungText,
  aktionLabel, ABLAUF_STAND, ERNEUERUNG, UNBEKANNT_GRUND, STUECK_QUELLE,
  VORSCHAU_AKTION, VORSCHAU_AKTION_LABEL, VORSCHAU_HORIZONT_STANDARD,
  VORSCHAU_VERANTWORTLICH, VORSCHAU_TEXT,
} from "../vorschauAblauf.js";
import { bedarfsprognose, horizontKWVon, AUSNAHME, UNSICHER, BEDARF_TEXT } from "../bedarfsprognose.js";
import { qualifikationFuer, scheineFuer } from "../planungsAssistent.js";

// ------------------------------------------------------------
//  LE MONDE INVENTÉ.
// ------------------------------------------------------------
const JETZT = "2026-09-30T08:00:00.000Z";     // le 30 septembre, comme le §2
const MONTAG_KW42 = "2026-10-12T00:00:00.000Z";
const TAG = (d) => ["2026-10-12", "2026-10-13", "2026-10-14", "2026-10-15", "2026-10-16"][d];
const ABLAUF = "2026-10-11";                   // la pièce expire la veille

const leerTag = () => ({ uhrzeit: "", kunde: "", anr: "", ln: "", lo: "", re: "",
  status: "", kritisch: "", tp: "", ap: "" });
const leerPers = () => ({ perDay: Array(7).fill(null).map(() => (
  { funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });

/** Un Kasten : son titre sur les sept jours, ses horaires, ses lignes. */
function kasten(titel, tage, zeilen) {
  const b = { addr: "", rechnr: "", titles: Array(7).fill(titel),
    days: Array(7).fill(null).map(() => leerTag()), pers: [], mat: [] };
  for (const d of tage) b.days[d] = { ...b.days[d], uhrzeit: "22:00 - 06:00", kunde: "Musterkunde" };
  for (const z of zeilen) {
    const p = leerPers();
    for (const d of z.tage) p.perDay[d] = { funktion: z.funktion, gemeldet: z.name, abgerechnet: "", auto: "x" };
    b.pers.push(p);
  }
  return b;
}

const MITARBEITER = [
  { id: "m-a", name: "A. Muster", start: "Musterstadt" },
  { id: "m-b", name: "B. Beispiel", start: "Musterstadt" },
  { id: "m-c", name: "C. Muster", start: "Musterstadt" },
  { id: "m-d", name: "D. Beispiel", start: "Musterstadt" },
  { id: "m-e", name: "E. Muster", start: "Musterstadt" },
  { id: "m-f", name: "F. Beispiel", start: "Musterstadt" },
  { id: "m-g", name: "G. Muster", start: "Musterstadt" },
  { id: "m-h", name: "H. Beispiel", start: "Musterstadt" },
];

/** Les titres. A. Muster perd le sien le 11.10 ; les autres SA sont valables.
 *  E à H portent un titre BÜP et AUCUN titre SA : ils ne gonflent donc pas la
 *  capacité SA, et le banc le vérifie par leur motif. */
const QUALIS = [
  { id: "q-a", maId: "m-a", name: "Sakra-Schein", ablauf: ABLAUF },
  { id: "q-b", maId: "m-b", name: "Sakra-Schein", ablauf: "2027-06-30" },
  { id: "q-c", maId: "m-c", name: "Sakra-Schein", ablauf: "2027-06-30" },
  { id: "q-d", maId: "m-d", name: "Sakra-Schein", ablauf: "2027-06-30" },
  { id: "q-e", maId: "m-e", name: "BÜP-Prüfung", ablauf: "2027-06-30" },
  { id: "q-f", maId: "m-f", name: "BÜP-Prüfung", ablauf: "2027-06-30" },
  { id: "q-g", maId: "m-g", name: "BÜP-Prüfung", ablauf: "2027-06-30" },
  { id: "q-h", maId: "m-h", name: "BÜP-Prüfung", ablauf: "2027-06-30" },
];

/** Un seul type de document, exigé pour la fonction 325 : G. Muster en porte
 *  un exemplaire PÉRIMÉ, contrôlé, donc le motif ne parle que de l'échéance. */
const DOKUMENT_TYPEN = [
  { id: "t-med", name: "Muster-Untersuchung", voraussetzungFuerFunktionen: ["325 BÜP"] },
];
const MA_DOKUMENTE = [
  { id: "d-g", mitarbeiterId: "m-g", typId: "t-med", ablaufAm: ABLAUF,
    pruefung: { status: "geprueft" }, createdAt: "2026-09-01" },
];

// 23.12.2026 (ohne Sperre kein Blockieren) : dans la prévision, l'échu Sakra-Schein de A. Muster ne le ferme que par cette Sperre activée.
const MIT_SPERRE_SA = {
  dokumentTypen: [...DOKUMENT_TYPEN, { id: "t-sa", name: "Sakra-Schein", kategorie: "schein", voraussetzungFuerFunktionen: ["150 SA"] }],
  maDokumente: [...MA_DOKUMENTE, { id: "d-a", mitarbeiterId: "m-a", typId: "t-sa", ablaufAm: ABLAUF, pruefung: { status: "geprueft" }, createdAt: "2026-09-01" }],
};

const SD = { mitarbeiter: MITARBEITER };

/** La semaine 42 : douze vacations SA et dix-huit BÜP, comme le tableau du §2.
 *   · SA  : A. Muster 5, B. Beispiel 5, C. Muster 2  → 12
 *   · BÜP : E. Muster 5, F. Beispiel 5, G. Muster 4, H. Beispiel 4 → 18 */
function wocheKW42() {
  return {
    tag: "12.10-18.10.26", monday: MONTAG_KW42,
    blocks: [
      kasten("Musterstadt", [0, 1, 2, 3, 4], [
        { name: "A. Muster", funktion: "150 SA", tage: [0, 1, 2, 3, 4] },
        { name: "B. Beispiel", funktion: "150 SA", tage: [0, 1, 2, 3, 4] },
        { name: "C. Muster", funktion: "150 SA", tage: [0, 1] },
      ]),
      kasten("Musterstadt Nord", [0, 1, 2, 3, 4], [
        { name: "E. Muster", funktion: "325 BÜP", tage: [0, 1, 2, 3, 4] },
        { name: "F. Beispiel", funktion: "325 BÜP", tage: [0, 1, 2, 3, 4] },
        { name: "G. Muster", funktion: "325 BÜP", tage: [0, 1, 2, 3] },
        { name: "H. Beispiel", funktion: "325 BÜP", tage: [0, 1, 2, 3] },
      ]),
    ],
  };
}

/** H. Beispiel est en congé approuvé les deux premiers jours : deux
 *  journées-personne de moins, et le motif le dit. */
const ANTRAEGE = [
  { typ: "urlaub", status: "genehmigt", mitarbeiterId: "m-h", name: "H. Beispiel",
    von: TAG(0), bis: TAG(1) },
];

/** D. Beispiel se déclare disponible les trois premiers jours, et pas au-delà :
 *  trois journées mobilisables, deux inconnues. */
const VERF = { "m-d": { [TAG(0)]: "plus", [TAG(1)]: "plus", [TAG(2)]: "plus" } };

const welt = (zusatz = {}) => ({
  weeks: [wocheKW42()], sd: SD, maDokumente: MA_DOKUMENTE, dokumentTypen: DOKUMENT_TYPEN,
  qualis: QUALIS, jetzt: JETZT, ...zusatz,
});

// ============================================================
//  ① TROIS ÉTATS, JAMAIS DEUX
// ============================================================
describe("① une validité inconnue n'est ni valable ni échue", () => {
  it("la pièce échue ouvre UN dossier par personne et par pièce", () => {
    const v = ablaufVorschau(welt());
    expect(v.dossiers).toHaveLength(2);
    const sa = v.dossiers.find((d) => d.person.maId === "m-a");
    expect(sa.stueck.quelle).toBe(STUECK_QUELLE.SCHEIN);
    expect(sa.stueck.name).toBe("Sakra-Schein");
    expect(sa.stueck.gueltigBis).toBe(ABLAUF);
    expect(sa.stueck.stand).toBe(ABLAUF_STAND.ABGELAUFEN);
    expect(sa.stueck.befristet).toBe(true);
    expect(dossierText(sa)).toBe(VORSCHAU_TEXT.ABGELAUFEN);
    // Le document du dossier personnel ouvre le SIEN, par l'autre juge.
    const med = v.dossiers.find((d) => d.person.maId === "m-g");
    expect(med.stueck.quelle).toBe(STUECK_QUELLE.DOKUMENT);
    expect(med.stueck.name).toBe("Muster-Untersuchung");
    expect(med.anzahl).toBe(4);
  });

  it("une source NON LUE rend `null`, jamais une liste vide", () => {
    // Ni le dossier personnel, ni les titres : on ne sait rien.
    const rien = ablaufVorschau({ weeks: [wocheKW42()], sd: SD, jetzt: JETZT });
    expect(rien.dossiers).toBe(null);
    expect(rien.stand.fehlendeQuellen).toContain("maDokumente");
    expect(rien.stand.fehlendeQuellen).toContain("qualis");
    // Pas de plan : on ne peut nommer aucune vacation.
    expect(ablaufVorschau({ sd: SD, qualis: QUALIS, jetzt: JETZT }).dossiers).toBe(null);
    // Pas d'instant : rien n'est jugeable, et `fehlendeQuellen` vaut `null`
    // (on ne sait même pas ce qui manque), jamais `[]`.
    const ohneJetzt = ablaufVorschau({ weeks: [wocheKW42()], sd: SD, qualis: QUALIS });
    expect(ohneJetzt.dossiers).toBe(null);
    expect(ohneJetzt.stand.fehlendeQuellen).toBe(null);
  });

  it("une lecture PARTIELLE rend ce qu'elle sait ET nomme ce qui manque", () => {
    const v = ablaufVorschau({ weeks: [wocheKW42()], sd: SD, qualis: QUALIS, jetzt: JETZT });
    expect(v.stand.fehlendeQuellen).toEqual(["maDokumente"]);
    // Le titre échu est là ; et l'absence du dossier personnel ne se tait pas.
    const stand = new Set(v.dossiers.map((d) => d.stueck.stand));
    expect(stand.has(ABLAUF_STAND.ABGELAUFEN)).toBe(true);
    expect(stand.has(ABLAUF_STAND.UNBEKANNT)).toBe(true);
    // UNE SOURCE MUETTE EST UN SEUL FAIT, PAS UN PAR PERSONNE. Huit personnes
    // sont au plan : un dossier par personne ferait huit lignes pour dire une
    // seule chose, et dirait au passage que CHACUNE porte une pièce dont on ne
    // sait rien — alors qu'on ne sait pas même quelles pièces existent.
    const unbekannt = v.dossiers.filter((d) => d.stueck.stand === ABLAUF_STAND.UNBEKANNT);
    expect(unbekannt).toHaveLength(1);
    expect(unbekannt[0].stueck.grund).toBe(UNBEKANNT_GRUND.QUELLE_NICHT_GELESEN);
    expect(unbekannt[0].person.name, "une source muette n'est pas la faute d'une personne").toBe("");
    expect(dossierText(unbekannt[0])).toBe(VORSCHAU_TEXT.UNBEKANNT);
    // Mais elle NOMME les vacations qu'elle couvre : les trente du plan
    // (douze SA et dix-huit BÜP).
    expect(unbekannt[0].anzahl).toBe(30);
    // Et l'inconnu ne se déguise pas en renouvellement manquant.
    expect(unbekannt[0].erneuerung.stand).toBe(ERNEUERUNG.UNBEKANNT);
  });

  it("une date d'échéance ILLISIBLE rend la validité inconnue, pas échue", () => {
    const qualis = QUALIS.map((q) => q.id === "q-a" ? { ...q, ablauf: "11. Oktober" } : q);
    const v = ablaufVorschau(welt({ qualis }));
    const sa = v.dossiers.find((d) => d.person.maId === "m-a");
    // `qualifikationFuer` compare des chaînes : « 11. Oktober » < « 2026-10-12 »
    // donc le titre est bien tenu pour échu — et la Vorschau, qui ne sait pas
    // LIRE cette date, refuse d'en faire une échéance constatée.
    expect(sa.stueck.stand).toBe(ABLAUF_STAND.UNBEKANNT);
    expect(sa.stueck.grund).toBe(UNBEKANNT_GRUND.DATUM_UNLESBAR);
    expect(sa.stueck.gueltigBis).toBe(null);
    expect(sa.stueck.befristet).toBe(false);
  });

  it("une personne que l'effectif ne porte pas rend un inconnu NOMMÉ", () => {
    const w = wocheKW42();
    w.blocks[0].pers[0].perDay[0] = { funktion: "150 SA", gemeldet: "X. Unbekannt", abgerechnet: "", auto: "x" };
    const v = ablaufVorschau(welt({ weeks: [w] }));
    const x = v.dossiers.find((d) => d.person.name === "X. Unbekannt");
    expect(x.stueck.stand).toBe(ABLAUF_STAND.UNBEKANNT);
    expect(x.stueck.grund).toBe(UNBEKANNT_GRUND.PERSON_NICHT_IM_STAMM);
    expect(v.stand.personenOhneStamm).toBe(1);
  });
});

// ============================================================
//  ② LES VACATIONS SE NOMMENT
// ============================================================
describe("② un compte sans ses noms est un compte muet", () => {
  const v = ablaufVorschau(welt());
  const sa = v.dossiers.find((d) => d.person.maId === "m-a");

  it("les cinq vacations portent qui, quand, quel chantier, quelle fonction", () => {
    expect(sa.anzahl).toBe(5);
    expect(sa.schichten).toHaveLength(5);
    expect(sa.schichten.map((s) => s.tag)).toEqual([TAG(0), TAG(1), TAG(2), TAG(3), TAG(4)]);
    for (const s of sa.schichten) {
      expect(s.name).toBe("A. Muster");
      expect(s.baustelle).toBe("Musterstadt");
      expect(s.funktionKurz).toBe("SA");
      expect(s.kw).toBe(42);
      expect(s.einsatzId, "la vacation n'a pas d'identité").toBeTruthy();
      // Le `sid` de la cellule ne voyage PAS avec l'Einsatz (F1) : on le dit
      // `null` au lieu d'en fabriquer un.
      expect(s.sid).toBe(null);
    }
    expect(sa.kws).toEqual([42]);
    expect(sa.erste.tag).toBe(TAG(0));
    expect(sa.verantwortlich).toBe(VORSCHAU_VERANTWORTLICH);
    expect(sa.folge).toBe(VORSCHAU_TEXT.FOLGE);
  });

  it("les trois actions du §2, et le nombre voyage HORS de la phrase", () => {
    expect(sa.aktionen.map((a) => a.code)).toEqual([
      VORSCHAU_AKTION.ERNEUERUNG, VORSCHAU_AKTION.ERSATZ, VORSCHAU_AKTION.EINSAETZE,
    ]);
    const ersatz = sa.aktionen.find((a) => a.code === VORSCHAU_AKTION.ERSATZ);
    expect(ersatz.anzahl).toBe(5);
    // La phrase reste une clé de dictionnaire ; le compte tient dans « (5) »,
    // que `tt()` sait garder en queue.
    expect(VORSCHAU_AKTION_LABEL[VORSCHAU_AKTION.ERSATZ]).not.toMatch(/\d/);
    expect(aktionLabel(ersatz)).toBe("Ersatz für diese Schichten suchen (5)");
    expect(aktionLabel(sa.aktionen[0])).toBe("Erneuerung prüfen");
    // Chaque action ouvre un écran existant, avec de quoi viser le bon jour.
    expect(sa.aktionen[0].ziel).toBe("dokumente");
    expect(ersatz.ziel).toBe("plan");
    expect(ersatz.kontext.funktion).toBe("150 SA");
    expect(ersatz.kontext.datum).toBe(TAG(0));
    expect(sa.aktionen[2].kontext.weekTag).toBe("12.10-18.10.26");
  });

  it("le même dossier se retrouve par son identifiant, par la vacation et par la personne", () => {
    expect(dossierZuId(v, sa.id)).toBe(sa);
    expect(dossierZuId(v, `nachweis_laeuft_ab:${sa.id}`)).toBe(sa);
    const parEinsatz = dossiersFuerEinsatz(v, sa.schichten[0].einsatzId);
    expect(parEinsatz.map((d) => d.id)).toContain(sa.id);
    expect(dossiersFuerPerson(v, { maId: "m-a" }).map((d) => d.id)).toEqual([sa.id]);
    // Rien de lu : `null`, pas une liste vide qui dirait « aucun dossier ».
    const leer = ablaufVorschau({ sd: SD, jetzt: JETZT });
    expect(dossiersFuerEinsatz(leer, "x")).toBe(null);
    expect(dossiersFuerPerson(leer, { maId: "m-a" })).toBe(null);
    expect(dossierZuId(leer, sa.id)).toBe(null);
  });

  it("la source de la file nomme les vacations, et se tait quand rien n'est lu", () => {
    const q = vorschauQuelle(v);
    expect(Array.isArray(q)).toBe(true);
    const ligne = q.find((x) => x.id === sa.id);
    expect(ligne.betroffen).toHaveLength(5);
    expect(ligne.betroffen[0]).toMatchObject({ baustelle: "Musterstadt", funktion: "SA", kw: 42 });
    // La date limite UTILE est l'échéance de la pièce, pas la vacation.
    expect(ligne.frist).toBe(ABLAUF);
    expect(ligne.tag).toBe(TAG(0));
    // `undefined` quand rien n'a été lu : la file écrira « nicht gemessen ».
    expect(vorschauQuelle(ablaufVorschau({ sd: SD, jetzt: JETZT }))).toBe(undefined);
    expect(vorschauQuelle(null)).toBe(undefined);
  });
});

// ============================================================
//  ③ L'HORIZON EST UN PARAMÈTRE
// ============================================================
describe("③ trente jours est un défaut nommé, pas un nombre caché", () => {
  it("le réglage commande, et une valeur hors bornes retombe sur le défaut", () => {
    expect(vorschauHorizont(null)).toBe(VORSCHAU_HORIZONT_STANDARD);
    expect(vorschauHorizont({})).toBe(VORSCHAU_HORIZONT_STANDARD);
    expect(vorschauHorizont({ vorschauHorizontTage: 10 })).toBe(10);
    expect(vorschauHorizont({ vorschauHorizontTage: "45" })).toBe(45);
    expect(vorschauHorizont({ vorschauHorizontTage: 0 })).toBe(VORSCHAU_HORIZONT_STANDARD);
    expect(vorschauHorizont({ vorschauHorizontTage: 9999 })).toBe(VORSCHAU_HORIZONT_STANDARD);
    expect(vorschauHorizont({ vorschauHorizontTage: "bald" })).toBe(VORSCHAU_HORIZONT_STANDARD);
  });

  it("hors de l'horizon, la pièce n'ouvre aucun dossier — et l'horizon se lit", () => {
    const v30 = ablaufVorschau(welt());
    expect(v30.horizont).toMatchObject({ tage: 30, von: "2026-09-30", standard: true });
    // Dix jours : la première vacation du 12.10 est au-delà du 10.10.
    const v10 = ablaufVorschau(welt({ sd: { ...SD, vorschauHorizontTage: 10 } }));
    expect(v10.horizont.tage).toBe(10);
    expect(v10.horizont.standard).toBe(false);
    expect(v10.dossiers).toEqual([]);          // lu, et rien à l'horizon
    expect(v10.stand.schichtenImFenster).toBe(0);
    // L'appelant peut forcer : un banc fixe sa fenêtre sans toucher aux réglages.
    expect(ablaufVorschau(welt({ horizontTage: 10 })).dossiers).toEqual([]);
    expect(ablaufVorschau(welt({ horizontTage: 20 })).dossiers).toHaveLength(2);
  });
});

// ============================================================
//  ④ LE RENOUVELLEMENT
// ============================================================
describe("④ le renouvellement a trois états, et le Datencenter ne ferme rien", () => {
  it("sans exemplaire valable : nicht dokumentiert", () => {
    const sa = ablaufVorschau(welt()).dossiers.find((d) => d.person.maId === "m-a");
    expect(sa.erneuerung.stand).toBe(ERNEUERUNG.NICHT_DOKUMENTIERT);
    expect(sa.erneuerung.datencenter).toBe(null);
    expect(erneuerungText(sa)).toBe(VORSCHAU_TEXT.ERNEUERUNG_NICHT_DOKUMENTIERT);
  });

  it("un exemplaire encore valable fait DISPARAÎTRE le dossier — le juge existant le dit", () => {
    const qualis = [...QUALIS, { id: "q-a2", maId: "m-a", name: "Sakra-Schein", ablauf: "2027-03-31" }];
    const v = ablaufVorschau(welt({ qualis }));
    expect(v.dossiers.some((d) => d.person.maId === "m-a")).toBe(false);
    expect(v.dossiers).toHaveLength(1);        // il reste celui du document
  });

  it("une fassung plus récente au Datencenter rend le renouvellement INCONNU, jamais documenté", () => {
    // Le lecteur pur du Datencenter porte la validité ET la réception. Ici une
    // pièce de cette personne couvre la première vacation, et la source des
    // titres ne la connaît pas : on ne peut plus écrire « pas documenté ».
    const dokumente = [{
      wurzel: "quali:q-a3", name: "Sakra-Schein (neu)", geloescht: false,
      gueltig: { von: null, bis: "2027-03-31", quelleFeld: "ablauf" },
      eingangAm: null,
      zustand: { bearbeitung: "neu" },
      zeiger: [{ ziel: { art: "person", id: "m-a" }, rolle: "weistNach", geschlossenAm: null }],
    }];
    const sa = ablaufVorschau(welt({ dokumente })).dossiers.find((d) => d.person.maId === "m-a");
    expect(sa.erneuerung.stand).toBe(ERNEUERUNG.UNBEKANNT);
    expect(sa.erneuerung.datencenter).toMatchObject({ gueltigBis: "2027-03-31", eingangAm: null });
    expect(erneuerungText(sa)).toBe(VORSCHAU_TEXT.ERNEUERUNG_UNBEKANNT);
    // Et le dossier RESTE ouvert : une réception sans contrôle n'est pas une
    // preuve, et le dossier ne se ferme pas tout seul.
    expect(sa.stueck.stand).toBe(ABLAUF_STAND.ABGELAUFEN);
  });

  it("une pièce du Datencenter qui ne couvre pas la vacation n'ouvre aucun doute", () => {
    const dokumente = [{
      wurzel: "quali:q-alt", name: "Sakra-Schein (alt)", geloescht: false,
      gueltig: { von: null, bis: "2026-10-05", quelleFeld: "ablauf" },
      eingangAm: "2026-09-01T10:00:00.000Z", zustand: { bearbeitung: "geprueft" },
      zeiger: [{ ziel: { art: "person", id: "m-a" }, rolle: "weistNach", geschlossenAm: null }],
    }];
    const sa = ablaufVorschau(welt({ dokumente })).dossiers.find((d) => d.person.maId === "m-a");
    expect(sa.erneuerung.stand).toBe(ERNEUERUNG.NICHT_DOKUMENTIERT);
  });
});

// ============================================================
//  ⑤ UNE SIMULATION NE MODIFIE PAS LE RÉEL
// ============================================================
describe("⑤ la Vorschau prévient, elle n'écrit rien", () => {
  it("aucune source passée en argument n'est modifiée", () => {
    const eingabe = welt();
    const vorher = JSON.stringify(eingabe);
    ablaufVorschau(eingabe);
    bedarfsprognose({ ...eingabe, verf: VERF, antraege: ANTRAEGE, schulungen: [] });
    expect(JSON.stringify(eingabe)).toBe(vorher);
  });

  it("le dossier ne porte aucun geste d'écriture — trois ouvertures d'écran, rien d'autre", () => {
    const sa = ablaufVorschau(welt()).dossiers.find((d) => d.person.maId === "m-a");
    for (const a of sa.aktionen) {
      expect(["dokumente", "plan"], `${a.code} viserait un écran inconnu`).toContain(a.ziel);
      expect(Object.keys(a)).toEqual(["code", "ziel", "anzahl", "kontext"]);
    }
  });
});

// ============================================================
//  ⑥ LE REFACTOR N'A RIEN CHANGÉ
// ============================================================
describe("⑥ `qualifikationFuer` rend les mêmes quatre mots qu'avant `scheineFuer`", () => {
  const d12 = new Date("2026-10-12T00:00:00.000Z");
  it("les cinq cas", () => {
    // ① fonction sans exigence répertoriée
    expect(qualifikationFuer(QUALIS, "A. Muster", "999 XX", d12, "m-a")).toBe("unbekannt");
    // ② aucun titre à son nom
    expect(qualifikationFuer(QUALIS, "Z. Beispiel", "150 SA", d12, "m-z")).toBe("fehlt");
    // ③ des titres, mais aucun qui corresponde
    expect(qualifikationFuer(QUALIS, "E. Muster", "150 SA", d12, "m-e")).toBe("fehlt");
    // ④ un titre valable
    expect(qualifikationFuer(QUALIS, "B. Beispiel", "150 SA", d12, "m-b")).toBe("ja");
    // ⑤ un titre périmé à la date demandée
    expect(qualifikationFuer(QUALIS, "A. Muster", "150 SA", d12, "m-a")).toBe("abgelaufen");
    // …et le même titre était valable AVANT son échéance.
    expect(qualifikationFuer(QUALIS, "A. Muster", "150 SA", new Date("2026-10-10T00:00:00.000Z"), "m-a")).toBe("ja");
  });

  it("`scheineFuer` rend `null` pour une fonction sans exigence, et les titres sinon", () => {
    expect(scheineFuer(QUALIS, "A. Muster", "999 XX", "m-a")).toBe(null);
    const t = scheineFuer(QUALIS, "A. Muster", "150 SA", "m-a");
    expect(t.meine.map((q) => q.id)).toEqual(["q-a"]);
    expect(t.passt.map((q) => q.id)).toEqual(["q-a"]);
    // Un identifiant vide ne rapproche rien (le trou du banc F4 de n°155).
    expect(scheineFuer(QUALIS, "Kein Name", "150 SA", "").passt).toEqual([]);
  });
});

// ============================================================
//  ⑦ LA BEDARFSPROGNOSE — LE TABLEAU DU §2
// ============================================================
describe("⑦ par KW et par fonction : besoin, capacité, déficit", () => {
  const p = bedarfsprognose({
    weeks: [wocheKW42()], sd: SD, verf: VERF, antraege: ANTRAEGE, schulungen: [],
    ...MIT_SPERRE_SA, qualis: QUALIS,
    projekte: [], jetzt: JETZT, horizontKW: 4,
  });
  const sa = () => p.zeilen.find((z) => z.kw === 42 && z.funktion === "150");
  const buep = () => p.zeilen.find((z) => z.kw === 42 && z.funktion === "325");

  it("douze SA demandés, dix mobilisables, déficit deux", () => {
    expect(sa()).toMatchObject({ bedarf: 12, kapazitaet: 10, defizit: 2, funktionKurz: "SA" });
  });

  it("23.12.2026 — le même titre échu, SANS Sperre : A. Muster compte, aucun manque inventé", () => {
    const z = bedarfsprognose({ weeks: [wocheKW42()], sd: SD, verf: VERF, antraege: ANTRAEGE, schulungen: [],
      maDokumente: MA_DOKUMENTE, dokumentTypen: DOKUMENT_TYPEN, qualis: QUALIS, projekte: [], jetzt: JETZT }).zeilen.find((x) => x.kw === 42 && x.funktion === "150");
    expect(z).toMatchObject({ bedarf: 12, kapazitaet: 15, defizit: 0 });
  });

  it("dix-huit BÜP, douze mobilisables, déficit six", () => {
    expect(buep()).toMatchObject({ bedarf: 18, kapazitaet: 12, defizit: 6, funktionKurz: "BÜP" });
  });

  it("chaque ligne dit QUI est exclu et POURQUOI", () => {
    const z = sa();
    const parPerson = new Map(z.detail.ausgenommen.map((x) => [x.name, x]));
    // Le titre échu de A. Muster : cinq journées, un seul motif, une seule ligne.
    expect(parPerson.get("A. Muster").grund).toBe(AUSNAHME.NACHWEIS);
    expect(parPerson.get("A. Muster").tage).toHaveLength(5);
    // Ceux qui n'ont aucun titre SA sont nommés, et pas effacés.
    expect(parPerson.get("E. Muster").grund).toBe(AUSNAHME.SCHEIN_FEHLT);
    // Le compte par motif permet à l'écran de résumer sans recompter.
    expect(z.detail.nachGrund[AUSNAHME.NACHWEIS]).toBe(5);
    // Et le document périmé ferme la fonction qu'il conditionne, à SA date.
    const b = buep();
    const parPersonB = new Map(b.detail.ausgenommen.map((x) => [x.name, x]));
    expect(parPersonB.get("G. Muster").grund).toBe(AUSNAHME.NACHWEIS);
    expect(parPersonB.get("H. Beispiel").grund).toBe(AUSNAHME.ABWESEND);
    expect(parPersonB.get("H. Beispiel").tage).toEqual([TAG(0), TAG(1)]);
    // Les mobilisables sont nommés aussi : un nombre dont on ne peut pas voir
    // les noms ne se vérifie pas.
    expect(b.detail.mobilisierbar.map((x) => x.name).sort())
      .toEqual(["E. Muster", "F. Beispiel", "H. Beispiel"]);
  });

  it("« aucune formation planifiée connue » quand il n'y en a pas — jamais une date inventée", () => {
    expect(sa().schulung).toBe(null);
    expect(sa().schulungText).toBe(BEDARF_TEXT.KEINE_SCHULUNG);
    expect(sa().hinweis).toBe(BEDARF_TEXT.JETZT_QUALIFIZIERTE);
  });

  it("une formation datée se termine APRÈS la semaine : la phrase du §2 se calcule", () => {
    const mit = bedarfsprognose({
      weeks: [wocheKW42()], sd: SD, verf: VERF, antraege: ANTRAEGE,
      schulungen: [{ thema: "Sakra-Ausbildung", von: "2026-10-19", bis: "2026-10-23" }],
      ...MIT_SPERRE_SA, qualis: QUALIS, jetzt: JETZT,
    });
    const z = mit.zeilen.find((x) => x.funktion === "150");
    expect(z.schulung).toMatchObject({ bis: "2026-10-23", funktionBekannt: true });
    expect(z.schulungText).toBe(BEDARF_TEXT.SCHULUNG_HILFT_SPAETER);
    expect(z.hinweis).toBe(BEDARF_TEXT.JETZT_QUALIFIZIERTE);
    // Un thème qui ne nomme pas le titre : la formation est citée, et le lien
    // est dit INCONNU plutôt qu'inventé.
    const vage = bedarfsprognose({
      weeks: [wocheKW42()], sd: SD, verf: VERF, antraege: ANTRAEGE,
      schulungen: [{ thema: "Allgemeine Unterweisung", von: "2026-10-19", bis: "2026-10-23" }],
      ...MIT_SPERRE_SA, qualis: QUALIS, jetzt: JETZT,
    });
    expect(vage.zeilen.find((x) => x.funktion === "150").schulung.funktionBekannt).toBe(false);
  });

  it("l'horizon en semaines DÉRIVE du même réglage — deux nombres ne peuvent pas diverger", () => {
    expect(horizontKWVon(null)).toBe(Math.ceil(VORSCHAU_HORIZONT_STANDARD / 7));
    expect(horizontKWVon({ vorschauHorizontTage: 7 })).toBe(1);
    expect(horizontKWVon({ vorschauHorizontTage: 7 }, 9)).toBe(9);
  });

  it("un projet ne déclare aucun besoin par fonction : la prévision le DIT", () => {
    expect(p.stand.szenarioQuelle).toBe(null);
    expect(p.stand.szenarioGrund).toBe("projekt_nennt_keinen_funktionsbedarf");
    expect(sa().projekte).toEqual([]);          // lus, aucun ne porte ce chantier
    const ohne = bedarfsprognose({
      weeks: [wocheKW42()], sd: SD, verf: VERF, antraege: ANTRAEGE, schulungen: [],
      ...MIT_SPERRE_SA, qualis: QUALIS, jetzt: JETZT,
    });
    expect(ohne.zeilen[0].projekte, "projets non lus ≠ aucun projet").toBe(null);
  });

  it("sans plan, `zeilen` vaut `null` — pas un tableau vide qui dirait « aucun besoin »", () => {
    const rien = bedarfsprognose({ sd: SD, jetzt: JETZT });
    expect(rien.zeilen).toBe(null);
    expect(rien.stand.fehlendeQuellen).toContain("weeks");
    expect(bedarfsprognose({ weeks: [wocheKW42()], sd: SD }).stand.fehlendeQuellen).toBe(null);
  });
});

// ============================================================
//  ⑧ LE §8 : UN PLANNING NON LU NE REND PERSONNE DISPONIBLE
// ============================================================
describe("⑧ une disponibilité non lue ne compte ni dans la capacité, ni dans le déficit", () => {
  it("non DÉCLARÉE : la personne va dans `unsicher`, avec son nom", () => {
    const z = bedarfsprognose({
      weeks: [wocheKW42()], sd: SD, verf: VERF, antraege: ANTRAEGE, schulungen: [],
      ...MIT_SPERRE_SA, qualis: QUALIS, jetzt: JETZT,
    }).zeilen.find((x) => x.funktion === "150");
    const noms = z.detail.unsicher.map((x) => x.name).sort();
    expect(noms).toEqual(["C. Muster", "D. Beispiel"]);
    expect(z.detail.unsicher.every((x) => x.grund === UNSICHER.VERFUEGBARKEIT_NICHT_ERKLAERT)).toBe(true);
    // C. Muster : trois jours hors de son plan ; D. Beispiel : deux jours sans
    // déclaration. Cinq journées inconnues, et le déficit n'en profite pas.
    expect(z.unsicher).toBe(5);
    expect(z.defizit).toBe(2);
  });

  it("source NON LUE : le motif change de nom, et la capacité ne gonfle pas", () => {
    const z = bedarfsprognose({
      weeks: [wocheKW42()], sd: SD, verf: null, antraege: ANTRAEGE, schulungen: [],
      ...MIT_SPERRE_SA, qualis: QUALIS, jetzt: JETZT,
    }).zeilen.find((x) => x.funktion === "150");
    expect(z.detail.unsicher.every((x) => x.grund === UNSICHER.VERFUEGBARKEIT_NICHT_GELESEN)).toBe(true);
    // D. Beispiel n'est plus mobilisable sur ses trois jours : la capacité
    // tombe de dix à sept, et le déficit grandit — c'est la mesure du §8.
    expect(z.kapazitaet).toBe(7);
    expect(z.defizit).toBe(5);
    expect(z.gemessen, "une ligne calculée sur une source muette se dit telle").toBe(false);
  });
});

// ============================================================
//  ⑨ LE TÉMOIN POSITIF
// ============================================================
describe("⑨ un monde entièrement mesuré et couvert rend zéro, et le dit", () => {
  it("aucune pièce échue, aucun déficit, et la lecture se déclare complète", () => {
    // Tous les titres valables, le document renouvelé, personne en congé, la
    // disponibilité déclarée pour les quatre SA sur les cinq jours.
    const qualis = QUALIS.map((q) => ({ ...q, ablauf: "2027-06-30" }));
    const maDokumente = [{ ...MA_DOKUMENTE[0], ablaufAm: "2027-06-30" }];
    const verf = {};
    for (const m of MITARBEITER) {
      verf[m.id] = {};
      for (let d = 0; d < 5; d++) verf[m.id][TAG(d)] = "plus";
    }
    const v = ablaufVorschau(welt({ qualis, maDokumente }));
    expect(v.dossiers).toEqual([]);
    expect(v.stand.fehlendeQuellen).toEqual([]);
    const p = bedarfsprognose({
      weeks: [wocheKW42()], sd: SD, verf, antraege: [], schulungen: [], projekte: [],
      maDokumente, dokumentTypen: DOKUMENT_TYPEN, qualis, jetzt: JETZT,
    });
    const sa = p.zeilen.find((x) => x.funktion === "150");
    expect(sa.bedarf).toBe(12);
    // Quatre porteurs du titre SA sur cinq jours : vingt journées mobilisables.
    expect(sa.kapazitaet).toBe(20);
    expect(sa.defizit).toBe(0);
    expect(sa.ueberschuss).toBe(8);
    expect(sa.unsicher).toBe(0);
    expect(sa.gemessen).toBe(true);
    expect(p.stand.fehlendeQuellen).toEqual([]);
  });
});
