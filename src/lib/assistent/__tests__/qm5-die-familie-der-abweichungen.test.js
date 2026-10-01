// ============================================================
//  QM5 · 01.10.2026 — LA FAMILLE « ABWEICHUNGEN » DU JOSAN-ASSISTENT.
//  (Concept version 4, lot G, poste 15 : « Assistant qualité. Matin : écarts
//   ouverts, mesures à vérifier, informations manquantes ».)
//
//  UNIT — ce que la famille tient toute seule : elle est au registre des
//  questions avec sa source, son droit et son exemple ; elle reconnaît les
//  trois formes dans les six langues, les mots dans n'importe quel ordre ; le
//  DROIT se juge avant toute lecture ; et trois états, jamais un zéro inventé.
//
//  KETTE — du texte de la question à la réponse mise en forme : une phrase de
//  tête qui répond seule, des blocs titrés par l'état DÉRIVÉ du dossier, une
//  carte par dossier, les réserves à part, et un geste qui n'écrit rien.
//
//  LE CORPUS — dix questions mal écrites, parce que personne ne tape une
//  phrase de manuel sur un téléphone : sans accents, sans point
//  d'interrogation, en capitales, avec une faute de frappe, en six langues.
//
//  CE QU'IL NE PROUVE PAS, ET IL LE DIT : un banc n'est pas un navigateur. La
//  lisibilité de la réponse à l'écran se mesure ailleurs.
//
//  MONDE INVENTÉ : « Musterstadt Hbf », « Alpha », « Theo Muster »,
//  « Gerda Muster ». Aucune donnée réelle.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  FRAGE, FRAGEN, frageErkennen, frageStellen, abweichungenAntwort, REFUS,
} from "../faktenraum.js";
import { formulieren } from "../formulierung.js";
import { gliedern, sprechtext } from "../lesart.js";

const JETZT = "2026-10-05T08:00:00.000Z";
const ORT = "Musterstadt Hbf";
const QM = { drole: "qm", person: { name: "Gerda Muster" } };

/** Deux dossiers : l'un à Musterstadt avec une mesure dont la date est passée,
 *  l'autre ailleurs. Rien n'est clos : les deux sont donc ouverts. */
const REGISTRE = [
  { id: "NK-1", titel: "GSM-R-Gerät fehlte", erfasstVon: "Theo Muster",
    erfasstAm: "2026-10-01T08:00:00.000Z", schwere: "mittel", wesentlich: false,
    ziel: { art: "baustelle", id: ORT, bezeichnung: ORT },
    massnahmen: [{ id: "M1", text: "Gerät nachliefern", art: "korrektur",
      verantwortlich: "Gerda Muster", frist: "2026-10-02" }] },
  { id: "NK-2", titel: "Absperrung unvollständig", erfasstVon: "Theo Muster",
    erfasstAm: "2026-10-01T09:00:00.000Z",
    ziel: { art: "baustelle", id: "Alpha", bezeichnung: "Alpha" } },
];

const welt = (abweichungen) => ({ jetzt: JETZT, abweichungen });

// ------------------------------------------------------------ UNIT
describe("QM5 · UNIT — la famille est déclarée, et son droit se juge d'abord", () => {
  it("elle est au registre des questions, avec sa source, son droit et son exemple", () => {
    const def = FRAGEN[FRAGE.ABWEICHUNGEN];
    expect(def, "la famille n'est pas déclarée").toBeTruthy();
    expect(typeof def.darf).toBe("function");
    expect(def.quelle).toContain("nichtkonformitaeten");
    expect(def.beispiel).toBeTruthy();
  });

  it("LE DROIT AVANT LA LECTURE : sans la vue, aucun fait ne sort, même registre plein", () => {
    // Un refus qui laisserait passer un compte trahirait que la question
    // aurait eu une réponse. On vérifie donc les deux : le refus, ET le vide.
    const r = frageStellen("Welche Abweichungen sind offen?",
      { drole: "mitarbeiter", person: { name: "Theo Muster" } }, welt(REGISTRE));
    expect(r.refus).toBe(REFUS.kein_recht_abweichungen);
    expect(r.antwort).toBeNull();
    expect(JSON.stringify(r)).not.toContain("GSM-R");
  });

  it("et le témoin : un profil qui a la vue reçoit bien sa réponse", () => {
    const r = frageStellen("Welche Abweichungen sind offen?", QM, welt(REGISTRE));
    expect(r.refus).toBeNull();
    expect(r.antwort.gemessen).toBe(true);
  });
});

describe("QM5 · UNIT — trois états, et jamais un zéro inventé", () => {
  it("registre NON LU : la réponse le dit, et ne montre aucune liste", () => {
    const a = abweichungenAntwort({ drole: "qm" }, welt(null));
    expect(a.gemessen).toBe(false);
    expect(a.grund).toBe("abweichungen_ungelesen");
    expect(a.offen).toBeUndefined();
  });

  it("registre LU ET VIDE : la réponse compte zéro, et c'est un vrai zéro", () => {
    const a = abweichungenAntwort({ drole: "qm" }, welt([]));
    expect(a.gemessen).toBe(true);
    expect(a.offen).toEqual([]);
    expect(a.ueberfaellig).toEqual([]);
  });

  it("registre LU : les dossiers ouverts, et la mesure dont la date est passée", () => {
    const a = abweichungenAntwort({ drole: "qm" }, welt(REGISTRE));
    expect(a.offen).toHaveLength(2);
    expect(a.ueberfaellig).toHaveLength(1);
    expect(a.ueberfaellig[0].frist).toBe("2026-10-02");
    expect(a.ueberfaellig[0].verantwortlich).toBe("Gerda Muster");
  });

  it("le chantier est un FILTRE, et « Musterstadt » trouve « Musterstadt Hbf »", () => {
    const a = abweichungenAntwort({ drole: "qm", ort: "Musterstadt" }, welt(REGISTRE));
    expect(a.offen).toHaveLength(1);
    expect(a.offen[0].ort).toBe(ORT);
    const b = abweichungenAntwort({ drole: "qm", ort: "Nirgendwo" }, welt(REGISTRE));
    expect(b.offen, "un chantier inconnu ne rend pas TOUT").toEqual([]);
  });

  it("et un filtre d'UNE OU DEUX LETTRES ne filtre pas tout en faisant semblant", () => {
    // Le morceau au milieu d'un nom ne vaut qu'à partir de trois lettres :
    // « a » trouverait les deux chantiers, et la réponse dirait « à a, deux
    // écarts sont ouverts » pour un filtre qui n'a rien filtré.
    expect(abweichungenAntwort({ drole: "qm", ort: "a" }, welt(REGISTRE)).offen).toEqual([]);
    expect(abweichungenAntwort({ drole: "qm", ort: "st" }, welt(REGISTRE)).offen).toEqual([]);
    // LE TÉMOIN : trois lettres, et le morceau compte de nouveau.
    expect(abweichungenAntwort({ drole: "qm", ort: "Alp" }, welt(REGISTRE)).offen)
      .toHaveLength(1);
  });

  it("CE QU'UNE PERSONNE VOIT vient du module, pas de l'assistant", () => {
    // Un profil qui ne peut que signaler ne voit que SES dossiers : la borne
    // est `nkSichtbarFuer`, la même que les deux écrans du registre.
    const a = abweichungenAntwort(
      { drole: "lohn", person: { name: "Theo Muster" } }, welt(REGISTRE));
    expect(a.offen, "il a signalé les deux").toHaveLength(2);
    const b = abweichungenAntwort(
      { drole: "lohn", person: { name: "Gerda Muster" } }, welt(REGISTRE));
    expect(b.offen, "elle n'a rien signalé").toEqual([]);
  });
});

// ------------------------------------------------------------ LE CORPUS
describe("QM5 · UNIT — dix questions mal écrites, et la famille les reconnaît", () => {
  const CORPUS = [
    ["welche abweichungen sind offen", "de"],
    ["ABWEICHUNGEN OFFEN???", "de"],
    ["welche massnahme ist ueberfaellig", "de"],
    ["Welche Maßnahme ist überfällig?", "de"],
    ["zeig mir die offenen abweichungen bitte", "de"],
    ["quels ecarts sont ouverts", "fr"],
    ["wich deviations are open", "en"],
    ["hangi uygunsuzluklar acik", "tr"],
    ["ktore odstepstwa sa otwarte", "pl"],
    ["ce abateri sunt deschise", "ro"],
  ];

  it("les dix, avec leur langue", () => {
    for (const [text, sprache] of CORPUS) {
      const r = frageErkennen(text);
      expect(r, `non reconnue : ${text}`).toBeTruthy();
      expect(r.id, text).toBe(FRAGE.ABWEICHUNGEN);
      expect(r.sprache, text).toBe(sprache);
    }
  });

  it("et la troisième forme, qui ne porte AUCUN mot du fait", () => {
    // « Was ist bei X offen ? » : le mot « ouvert » et un LIEU, et seulement
    // quand aucune autre famille n'a reconnu la phrase.
    const r = frageErkennen("Was ist bei Musterstadt Hbf offen");
    expect(r.id).toBe(FRAGE.ABWEICHUNGEN);
    expect(r.nurOrtUndOffen).toBe(true);
    expect(frageStellen("Was ist bei Musterstadt Hbf offen", QM, welt(REGISTRE))
      .parameter.ort).toBe(ORT);
  });

  it("LE TÉMOIN NÉGATIF : elle ne vole aucune des quatre autres questions", () => {
    expect(frageErkennen("Wer arbeitet am 2. Oktober?").id).toBe(FRAGE.TAGESLAGE);
    expect(frageErkennen("Was fehlt für meine Schicht?").id).toBe(FRAGE.WAS_FEHLT);
    expect(frageErkennen("Bereite den LN der KW 40 für Musterbahn vor").id)
      .toBe(FRAGE.LN_VORBEREITEN);
    expect(frageErkennen("Wer kann am 2. Oktober in Musterstadt die SA machen?").id)
      .toBe(FRAGE.WER_KANN);
    expect(frageErkennen("Wie wird das Wetter morgen?"), "une phrase inconnue reste inconnue")
      .toBeNull();
  });
});

// ------------------------------------------------------------ KETTE
describe("QM5 · KETTE — du texte à la réponse mise en forme", () => {
  const rendre = (text, kontext = QM, w = welt(REGISTRE)) =>
    gliedern(formulieren(frageStellen(text, kontext, w), "de"));

  it("une phrase de tête répond seule, et elle porte le compte", () => {
    const g = rendre("Welche Abweichungen sind offen?");
    expect(g.kopf, "aucune phrase de tête").toBeTruthy();
    expect(g.kopf.text).toContain("2");
    expect(g.kopf.text).toContain("offen");
  });

  it("les blocs portent le nom de l'ÉTAT, pas un titre par défaut", () => {
    const g = rendre("Welche Abweichungen sind offen?");
    const titres = g.bloecke.map((b) => b.titel);
    expect(titres, "un bloc est resté sans nom").not.toContain("Fakten");
    expect(g.bloecke.some((b) => b.id === "massnahme_ueberfaellig")).toBe(true);
  });

  it("chaque dossier est une CARTE : son titre, son état, son chantier", () => {
    const g = rendre("Welche Abweichungen sind offen?");
    const cartes = g.bloecke.flatMap((b) => b.karten);
    expect(cartes.length).toBeGreaterThanOrEqual(2);
    const une = cartes.find((k) => k.name === "GSM-R-Gerät fehlte");
    expect(une, "le dossier de Musterstadt n'est pas une carte").toBeTruthy();
    expect(une.zeile).toContain(ORT);
  });

  it("la réserve du droit vit À PART, jamais dans les faits", () => {
    const g = rendre("Welche Abweichungen sind offen?");
    expect(g.hinweise.length).toBeGreaterThan(0);
    expect(g.hinweise.some((h) => /Zugang/.test(h.text))).toBe(true);
    expect(g.bloecke.flatMap((b) => b.saetze).some((s) => /Zugang/.test(s.text))).toBe(false);
  });

  it("UN SEUL GESTE, et il n'écrit rien : il ouvre l'écran du registre", () => {
    const f = formulieren(frageStellen("Welche Abweichungen sind offen?", QM, welt(REGISTRE)), "de");
    expect(f.gesten).toHaveLength(1);
    expect(f.gesten[0].art).toBe("navigation");
    expect(f.gesten[0].ziel).toEqual({ view: "abweichungen" });
    expect(f.gesten[0].text).toBeTruthy();
  });

  it("registre non lu : une réserve, aucun fait, aucun geste", () => {
    const f = formulieren(frageStellen("Welche Abweichungen sind offen?", QM, welt(null)), "de");
    expect(f.gesten).toEqual([]);
    const g = gliedern(f);
    expect(g.bloecke).toEqual([]);
    expect(JSON.stringify(g)).toContain("nicht gelesen");
  });

  it("la VOIX dit les faits et jamais les sources", () => {
    const f = formulieren(frageStellen("Welche Abweichungen sind offen?", QM, welt(REGISTRE)), "de");
    const v = sprechtext(f);
    expect(v, "rien à dire").toBeTruthy();
    expect(v, "une source est lue à voix haute").not.toContain("Quelle");
    expect(v).toContain("offen");
  });
});
