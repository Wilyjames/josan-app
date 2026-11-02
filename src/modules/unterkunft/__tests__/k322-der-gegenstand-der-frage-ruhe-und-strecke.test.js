// ============================================================
//  02.10.2026 — WORTLAUT 322 : LA QUESTION AVAIT UN OBJET, ET JE L'AI MANQUÉ.
//
//  CE BANC NAÎT D'UN ÉCRAN, pas d'une relecture. Monde de démonstration,
//  02.10 à 00 h 06 : la bannière du tour disait
//
//    « 21 Fälle geprüft · 0 neu · 0 entfernt
//      Übergangen: Adresse der Baustelle unbekannt (5: …) »
//
//  et la liste, juste en dessous, portait cinq fois « UNTERKUNFT PRÜFEN » avec
//  pour motif « Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h) ». Le
//  premier de ces cinq affichait « ENTFERNUNG (EINFACH) 78.2 km · BERECHNET ».
//
//  Donc l'écran demandait un examen, la machine se taisait, et le motif du
//  silence envoyait remplir un carnet d'adresses pendant qu'une distance
//  mesurée dormait sur la même fiche. Deux manques dans une seule garde :
//
//   ① une distance RELEVÉE ne comptait pas, parce que la garde ne regardait
//      que l'estimation par PLZ, laquelle exige les DEUX adresses ;
//   ② onze heures de repos (ArbZG §5), mesurées entre deux Schichten réelles,
//      ne comptaient pas non plus.
//
//  ET LA PORTE D'ORIGINE RESTE FERMÉE : la famille « ruhe » seule, qui compte
//  les jours d'affilée sans regarder la distance, n'ouvre toujours rien. C'est
//  pour elle que la garde existe, et le dernier cas de ce banc la retient.
//
//  Aucune donnée personnelle : noms inventés (« … Muster »).
// ============================================================
import { describe, it, expect } from "vitest";
import { kandidatenAuswahl, UEBERGANGEN_TEXT, uebergangenGrund,
  streckeGemessen, ruheVerstossGemessen } from "../pruefung.js";

const PORTANT = { tragfaehig: true, vollstaendig: true, fehlt: [] };

/** UN CAS SANS AUCUN OBJET, volontairement : ni candidat par la distance, ni
 *  argent, ni estimation de proximité, ni adresse de chantier. C'est le cas
 *  que la garde écarte, et chaque essai ci-dessous n'ajoute QUE le fait qu'il
 *  met à l'épreuve. Le monde de démonstration le posait ainsi. */
const nackt = (o = {}) => ({
  mitarbeiterId: "m1", mitarbeiterName: "Anton Muster", baustelle: "Musterstadt",
  tage: ["2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02"],
  orientierung: "unterkunft_pruefen",
  motiv: ["Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h)"],
  stand: "ohne_bedarf", plzStufe: "", signalFamilien: ["ruhe"],
  routeKm: null, erholung: { gemessen: true, anzahl: 0, kleinsteStunden: null },
  _start: "90402 Nürnberg", _ziel: "", ...o });

const tour = (f) => kandidatenAuswahl({ faelle: [f], kandidaten: [], praemissen: PORTANT });

describe("Un repos mesuré trop court est un objet", () => {
  it("le cas de l'écran s'inscrit : 1 h de repos, chantier sans adresse", () => {
    const { anlegen, uebergangen } = tour(nackt({
      erholung: { gemessen: true, anzahl: 2, kleinsteStunden: 1 } }));
    expect(uebergangen, "l'écran demandait un examen et la machine se taisait").toEqual([]);
    expect(anlegen).toHaveLength(1);
    expect(anlegen[0].mitarbeiterName).toBe("Anton Muster");
    expect(anlegen[0].quelle).toBe("automatisch");
    expect(anlegen[0].grund).toContain("ArbZG");
  });

  it("mais chez quelqu'un dont on SAIT qu'il habite à côté, le motif nomme le PLAN", () => {
    const { anlegen, uebergangen } = tour(nackt({
      plzStufe: "nah", _ziel: "68159 Mannheim Hbf",
      erholung: { gemessen: true, anzahl: 2, kleinsteStunden: 1 } }));
    expect(anlegen).toEqual([]);
    expect(uebergangen).toHaveLength(1);
    expect(uebergangen[0].grund).toBe("ruhe_aber_nah");
    // Et le texte envoie au bon endroit : un logement ne répare pas un plan.
    expect(UEBERGANGEN_TEXT.ruhe_aber_nah).toContain("Schichtplan");
    expect(UEBERGANGEN_TEXT.ruhe_aber_nah).toContain("Ruhezeit");
  });

  it("UN PLAN NON LU N'EST PAS UN REPOS SUFFISANT", () => {
    // `gemessen: false` veut dire « je n'ai pas regardé ». Le prendre pour
    // « aucun repos trop court » inscrirait un inconnu comme un fait, et le
    // prendre pour une violation inscrirait l'entreprise entière.
    expect(ruheVerstossGemessen({ erholung: { gemessen: false, anzahl: 3 } })).toBe(false);
    expect(ruheVerstossGemessen({ erholung: { gemessen: true, anzahl: 0 } })).toBe(false);
    expect(ruheVerstossGemessen({})).toBe(false);
    expect(ruheVerstossGemessen(null)).toBe(false);
    expect(ruheVerstossGemessen({ erholung: { gemessen: true, anzahl: 1 } })).toBe(true);
  });
});

describe("Une distance relevée est un objet, et le motif ne ment pas", () => {
  it("78,2 km mesurés suffisent, carnet d'adresses vide ou non", () => {
    const { anlegen, uebergangen } = tour(nackt({ routeKm: 78.2 }));
    expect(uebergangen).toEqual([]);
    expect(anlegen).toHaveLength(1);
  });

  it("le motif n'accuse JAMAIS le carnet d'adresses quand la distance est connue", () => {
    // Le défaut exact de l'écran : « Adresse der Baustelle unbekannt » sur une
    // fiche qui affichait 78,2 km BERECHNET.
    const avecMesure = { _start: "90402 Nürnberg", _ziel: "", routeKm: 78.2, plzStufe: "" };
    expect(uebergangenGrund(avecMesure)).not.toBe("baustellen_adresse_unbekannt");
    expect(uebergangenGrund(avecMesure)).not.toBe("wohnort_unbekannt");
    // Et quand le carnet manque VRAIMENT, il est nommé.
    expect(uebergangenGrund({ _start: "90402 Nürnberg", _ziel: "", routeKm: null }))
      .toBe("baustellen_adresse_unbekannt");
    expect(uebergangenGrund({ _start: "", _ziel: "", routeKm: null }))
      .toBe("wohnort_unbekannt");
  });

  it("ZÉRO N'EST PAS UNE MESURE, et une chaîne non plus", () => {
    expect(streckeGemessen({ routeKm: 0 })).toBe(false);
    expect(streckeGemessen({ routeKm: null })).toBe(false);
    expect(streckeGemessen({ routeKm: "78,2" })).toBe(false);
    expect(streckeGemessen({ routeKm: Number.NaN })).toBe(false);
    expect(streckeGemessen({ routeKm: 78.2 })).toBe(true);
    expect(streckeGemessen(null)).toBe(false);
  });
});

describe("La porte d'origine reste fermée", () => {
  it("la famille « ruhe » SEULE n'ouvre rien — c'est pour elle que la garde existe", () => {
    // Cinq jours d'affilée, aucune distance relevée, aucun repos trop court
    // mesuré : le même homme à cinq kilomètres et le même à trois cents
    // sortaient identiques. Il ne s'inscrit pas.
    const { anlegen, uebergangen } = tour(nackt());
    expect(anlegen).toEqual([]);
    expect(uebergangen).toHaveLength(1);
    expect(uebergangen[0].grund).toBe("baustellen_adresse_unbekannt");
  });

  it("chaque motif rendu porte son texte — aucun code nu ne sort à l'écran", () => {
    const cas = [
      { _start: "", _ziel: "", routeKm: null },
      { _start: "a", _ziel: "", routeKm: null },
      { _start: "a", _ziel: "b", routeKm: null, plzStufe: "nah" },
      { _start: "a", _ziel: "b", routeKm: null, plzStufe: "nah",
        erholung: { gemessen: true, anzahl: 1 } },
      { _start: "a", _ziel: "b", routeKm: null, plzStufe: "fern" },
    ];
    for (const c of cas) {
      const g = uebergangenGrund(c);
      expect(UEBERGANGEN_TEXT[g], "motif sans texte: " + g).toBeTruthy();
    }
  });
});

// ------------------------------------------------------------
//  02.10 — LA MÊME PHRASE NE SE DIT PAS DEUX FOIS.
//
//  Lu sur la fiche d'un candidat au navigateur : « Ruhezeit zwischen zwei
//  Schichten nur 1 h (ArbZG: 11 h) » y figurait DEUX FOIS. Deux producteurs
//  écrivent la même phrase — `signalFuerFall` l'ajoute aux raisons du signal,
//  `erholungGrund` la rend pour l'écran — et je les collais bout à bout.
//  Un motif qui bégaie fait douter du reste.
// ------------------------------------------------------------
describe("Le motif d'un candidat ne bégaie pas", () => {
  it("la phrase du repos n'apparaît qu'une fois, même si deux sources la portent", () => {
    const RUHE = "Ruhezeit zwischen zwei Schichten nur 1 h (ArbZG: 11 h)";
    const { anlegen } = tour(nackt({
      motiv: ["5 Tage in Folge täglich hin und zurück", RUHE],
      erholung: { gemessen: true, anzahl: 2, kleinsteStunden: 1 } }));
    expect(anlegen).toHaveLength(1);
    const g = anlegen[0].grund;
    expect(g.split(RUHE).length - 1, "la même phrase deux fois sur la même fiche").toBe(1);
    // …et l'autre raison n'a pas disparu avec le dédoublonnage.
    expect(g).toContain("5 Tage in Folge");
  });

  it("deux raisons DIFFÉRENTES restent deux raisons", () => {
    const { anlegen } = tour(nackt({
      motiv: ["450,00 € Tank für 5 Tage", "5 Tage in Folge täglich hin und zurück"],
      erholung: { gemessen: true, anzahl: 1, kleinsteStunden: 2 } }));
    const g = anlegen[0].grund;
    expect(g).toContain("450,00 €");
    expect(g).toContain("5 Tage in Folge");
    expect(g).toContain("ArbZG");
  });
});
