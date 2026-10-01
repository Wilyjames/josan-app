// ============================================================
//  E1 · U1.4 — LE BANDEAU COMPTE. IL NE POURCENTE PAS.
//
//  Source : KONZEPT-EINSATZSTEUERUNG-360 §6 étape 1 —
//      « Planungsqualität en NOMBRES, jamais en pourcentages. Chaque ligne
//        clique vers la LISTE des Schichten concernées. »
//  Et la forme que §17 donne au même principe :
//      « 11 Schichten nicht bewertbar: Adresse fehlt (7), Schein nicht
//        hinterlegt (4) » — « CETTE LISTE VAUT PLUS QUE L'OPTIMISATION :
//        c'est le plan de nettoyage des données. »
//
//  POURQUOI PAS DE POURCENTAGE. « 92 % de qualité » ne dit à personne quelle
//  Schicht réparer. Un pourcentage se contemple ; un nombre de Schichten se
//  corrige. Et il ment par construction : 92 % sur huit Schichten et 92 %
//  sur deux cents ne demandent pas le même après-midi de travail.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  aucun pourcentage, nulle part — ni valeur, ni chaîne.
//   F2  chaque ligne porte la LISTE des Schichten, pas seulement un compte.
//       Sans la liste, le nombre est une plainte de plus.
//   F3  on compte des SCHICHTEN, pas des constats : deux hommes sans adresse
//       sur la même Schicht font UNE Schicht à réparer, pas deux.
//   F4  un compte à zéro ne produit PAS de ligne. On ne félicite pas.
//   F5  chaque ligne garde son motif ET sa réparation — c'est ce qui la rend
//       actionnable.
//   F6  l'ordre suit la gravité : ce qui empêche, puis ce qui alerte, puis
//       ce qu'on ignore.
// ============================================================
import { describe, it, expect } from "vitest";
// n°393 — la clé se fabrique comme le plan la fabrique, jamais à la main.
import { arbzgSchluessel } from "../../../lib/format.js";
import {
  qualitaetsZeilen, wochenBefund, planungsKontext, EBENE, HINWEIS, SPERRE,
} from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "" };   // sans adresse
const CARLA = { id: "ma-carla", name: "Carla Roth", start: "" };    // sans adresse
const SD = { mitarbeiter: [ANNA, BERND, CARLA] };

// B3 (01.10.2026) : le registre `state:qualis` est LU ET VIDE (`[]`). Sans cette clé il
// serait « pas lu », et le Befund le dirait (HINWEIS.QUALIS_UNGELESEN) : ce banc
// parle d'un contexte complet, donc il le déclare complet.
const kontext = planungsKontext({
  stammdaten: SD,
  qualis: [],
  antraege: [{ typ: "urlaub", status: "genehmigt", mitarbeiterId: ANNA.id,
    name: ANNA.name, von: "2026-08-17", bis: "2026-08-17", art: "Urlaub" }],
  arbzg: { [arbzgSchluessel(ANNA.name, 1)]: [">10h"] },
});

/** Lundi : Anna (en congé) + Bernd et Carla (tous deux sans adresse).
 *  Mardi  : Anna seule, avec un avertissement ArbZG. */
const woche = () => {
  const z = (nom, id) => ({ funktion: "100 SI", gemeldet: nom, maId: id, abgerechnet: "", auto: "" });
  const leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });
  const rang = (paare) => ({ perDay: Array(7).fill(null).map((_, d) => (paare[d] ? z(paare[d][0], paare[d][1]) : leer())) });
  return {
    tag: "KW34", monday: new Date(2026, 7, 17).toISOString(),
    blocks: [{
      addr: "", rechnr: "", titles: ["Frankfurt", "Mainz", "", "", "", "", ""],
      days: Array(7).fill(null).map(() => ({ uhrzeit: "07:00 - 15:00", kunde: "", anr: "" })),
      pers: [
        rang({ 0: [ANNA.name, ANNA.id], 1: [ANNA.name, ANNA.id] }),
        rang({ 0: [BERND.name, BERND.id] }),
        rang({ 0: [CARLA.name, CARLA.id] }),
      ],
      mat: [],
    }],
  };
};

describe("U1.4 — le bandeau compte, il ne pourcente pas", () => {
  const zeilen = qualitaetsZeilen(wochenBefund(kontext, woche()));

  it("F1 · aucun pourcentage, nulle part", () => {
    const dump = JSON.stringify(zeilen);
    expect(dump).not.toContain("%");
    expect(dump).not.toContain("prozent");
    for (const z of zeilen) {
      expect(Number.isInteger(z.anzahl), "un compte est un entier").toBe(true);
      expect(z.anzahl).toBeGreaterThan(0);
    }
  });

  it("F2 · chaque ligne porte la LISTE des Schichten", () => {
    expect(zeilen.length).toBeGreaterThan(0);
    for (const z of zeilen) {
      expect(Array.isArray(z.schichten), `${z.code} sans liste`).toBe(true);
      expect(z.schichten.length, `${z.code} : le compte doit egaler la liste`).toBe(z.anzahl);
      for (const s of z.schichten) {
        expect(Number.isInteger(s.tag)).toBe(true);
        expect(typeof s.baustelle).toBe("string");
      }
    }
  });

  it("F3 · on compte des SCHICHTEN, pas des constats", () => {
    // Bernd ET Carla n'ont pas d'adresse, tous deux le LUNDI : une seule
    // Schicht a reparer, pas deux. Le planificateur ouvre un ecran, pas deux.
    const adr = zeilen.find((z) => z.code === HINWEIS.KEINE_ADRESSE);
    expect(adr, "la ligne « adresse manquante » existe").toBeTruthy();
    expect(adr.anzahl, "deux hommes, une Schicht").toBe(1);
    expect(adr.schichten[0].tag).toBe(0);
    expect(adr.schichten[0].baustelle).toBe("Frankfurt");
  });

  it("F4 · un compte à zéro ne produit pas de ligne", () => {
    const propre = qualitaetsZeilen(wochenBefund(planungsKontext({ stammdaten: SD, qualis: [] }), {
      tag: "KW35", monday: new Date(2026, 7, 24).toISOString(),
      blocks: [{ titles: ["Frankfurt"], days: [{ uhrzeit: "07:00 - 15:00" }],
        pers: [{ perDay: [{ funktion: "100 SI", gemeldet: ANNA.name, maId: ANNA.id, abgerechnet: "", auto: "" }] }],
        mat: [] }],
    }));
    expect(propre, "on ne felicite pas, on signale").toEqual([]);
  });

  it("F5 · chaque ligne garde son motif ET sa réparation", () => {
    for (const z of zeilen) {
      expect(z.text, `${z.code} sans motif`).toBeTruthy();
      expect(z.fix, `${z.code} sans reparation`).toBeTruthy();
    }
  });

  // ---- revue d'etape E1 ----
  it("F7 · deux certificats différents font DEUX lignes, pas une", () => {
    // Tous les verrous documents partagent le code « dokument » mais portent
    // chacun le NOM de leur titre. Grouper par code seul affichait
    // « 3 × BÜP-Schein » pour des Schichten dont l'une manquait d'un ATWS —
    // le bandeau disait de renouveler le mauvais titre, et son interet
    // entier est de dire QUOI reparer.
    const wb = { schichten: [
      { bi: 0, tag: 0, baustelle: "A", a: [{ ebene: "verboten", code: "dokument", text: "BÜP-Schein", fix: "x" }], b: [], d: [] },
      { bi: 0, tag: 1, baustelle: "B", a: [{ ebene: "verboten", code: "dokument", text: "ATWS-Schein", fix: "x" }], b: [], d: [] },
    ] };
    const z = qualitaetsZeilen(wb);
    expect(z).toHaveLength(2);
    expect(z.map((x) => x.text).sort()).toEqual(["ATWS-Schein", "BÜP-Schein"]);
    for (const l of z) expect(l.anzahl).toBe(1);
  });

  it("F6 · l'ordre suit la gravité : empêche, alerte, ignore", () => {
    const rang = { [EBENE.A]: 0, [EBENE.B]: 1, [EBENE.D]: 2 };
    const suite = zeilen.map((z) => rang[z.ebene]);
    expect(suite, "l ordre ne remonte jamais").toEqual([...suite].sort((a, b) => a - b));
    // les trois couches sont bien representees dans ce jeu de donnees
    expect(zeilen.map((z) => z.code)).toContain(SPERRE.ABWESEND);
    expect(zeilen.map((z) => z.code)).toContain(HINWEIS.ARBZG);
    expect(zeilen.map((z) => z.code)).toContain(HINWEIS.KEINE_ADRESSE);
  });
});
