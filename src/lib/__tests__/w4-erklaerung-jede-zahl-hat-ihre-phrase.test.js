// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — ETAGE UNITE : L'EXPLICATION.
//
//  Ce que ce banc epingle, et pourquoi chacun de ces points est une panne
//  possible et non une preference :
//
//   ① CHAQUE POIDS A SA PHRASE. Un terme du score sans ligne d'explication
//      est un terme que personne ne peut contester — et la maison en a
//      deja paye le prix avec l'etoile manuelle, qui pesait x8 sans que
//      l'ecran le dise.
//   ② LA SOMME DES RAISONS EST LE SCORE. Si les deux divergent, l'ecran
//      raconte une autre histoire que le classement : c'est le pire des
//      faux verts, celui qui a l'air vrai.
//   ③ UNE VALEUR INCONNUE S'ECRIT « nicht bekannt » ET NE PESE PAS. Un
//      tarif horaire a 0 EUR affiche « 0 EUR » se lit « le moins cher » —
//      l'exact contraire de ce que la donnee dit.
//   ④ LES ⛔ SONT EN TETE, AVEC LE MOTIF DE LA PORTE. Un refus range apres
//      neuf lignes de points se lit apres qu'on a deja choisi.
//   ⑤ UN TERME QUI NE PESE PAS GARDE SA LIGNE (U2.1 F5).
//   ⑥ LA SECTION « WARUM » NE FABRIQUE AUCUN POURCENTAGE. Les criteres
//      sans borne le DISENT ; ils ne recoivent pas une part inventee sur
//      une somme qui melange le borne et le non borne.
//
//  Fixtures INVENTEES, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { kandidatScore, GEWICHT, SCHEIN_GEWICHT } from "../planungsAssistent.js";
import {
  kandidatErklaerung, erklaerungSumme, erklaerungText,
  gewichtsUebersicht, gewichtsBasis, spanneVon, RICHTUNG,
  UNBEKANNT_TEXT, KEINE_ANGABE_TEXT, EINHEIT,
} from "../planungsErklaerung.js";
import { SPERRE } from "../../modules/einsatzsteuerung/logic.js";

const ANNA = { id: "ma-anna", name: "Anna Weber", start: "Beispielweg 7, 64546 Rodgau" };
const BERND = { id: "ma-bernd", name: "Bernd Klein", start: "Musterweg 5, 55116 Mainz" };
const CARLA = { id: "ma-carla", name: "Carla Nolte", start: "" };
const SD = {
  mitarbeiter: [ANNA, BERND, CARLA],
  loehne: { "ma-anna": { std: 17.5 }, "ma-bernd": { std: 21 } },
};
const DATUM = new Date(2026, 7, 19);
const CTX = {
  sd: SD, stammdaten: SD,
  monatsMinuten: { "Anna Weber": 1200, "Bernd Klein": 400 },
  wochenMinuten: { "Anna Weber": 300, "Bernd Klein": 900 },
  qualis: [{ maId: "ma-anna", name: "Sicherungsposten-Schein" }],
  arbzg: { "Anna Weber|2": [">10h"] },
  verfuegbar: (n) => (n === "Anna Weber" ? "plus" : ""),
};
const OPT = { datum: DATUM, tag: 2, funktion: "100 SI", adresse: "Hauptstr. 1, 64546 Rodgau" };
const kand = (name, extra = {}) => ({ name, ...OPT, ...extra });

describe("W4 ① — chaque poids du score a sa phrase", () => {
  it("les neuf termes de `scoreBeitraege` sont TOUS presents, nommes et chiffres", () => {
    const g = kandidatErklaerung(kand(ANNA.name), CTX);
    const codes = g.filter((x) => x.richtung !== RICHTUNG.SPERRE).map((x) => x.code).sort();
    expect(codes).toEqual([
      "arbzg", "monatsLast", "naehe", "note", "satz", "schein",
      "willArbeiten", "wochenLast", "zertifikat",
    ]);
    for (const x of g) {
      expect(typeof x.text, `${x.code} sans phrase`).toBe("string");
      expect(x.text.length, `${x.code} : phrase vide`).toBeGreaterThan(0);
      expect(Number.isFinite(x.punkte), `${x.code} sans points`).toBe(true);
      expect(["+", "-", "⛔", "0"]).toContain(x.richtung);
      expect(typeof x.wertText).toBe("string");
    }
  });

  it("le poids surchargeable voyage : un bareme autre change les points, pas les phrases", () => {
    const autre = { ...GEWICHT, willArbeiten: 250 };
    const normal = kandidatErklaerung(kand(ANNA.name), CTX);
    const surcharge = kandidatErklaerung(kand(ANNA.name, { gewichte: autre }), CTX);
    const phr = (l) => l.map((x) => x.code).sort().join("|");
    expect(phr(normal)).toBe(phr(surcharge));
    const p = (l) => l.find((x) => x.code === "willArbeiten").punkte;
    expect(p(normal)).toBe(GEWICHT.willArbeiten);
    expect(p(surcharge)).toBe(250);
  });

  it("le terme « bereits eingeplant » n'apparait QUE si le bareme le porte", () => {
    const sans = kandidatErklaerung(kand(ANNA.name, { bereitsGeplant: true }), CTX);
    expect(sans.some((x) => x.code === "bereitsGeplant")).toBe(false);
    const avec = kandidatErklaerung(
      kand(ANNA.name, { bereitsGeplant: true, gewichte: { ...GEWICHT, bereitsGeplant: -70 } }), CTX);
    const t = avec.find((x) => x.code === "bereitsGeplant");
    expect(t).toBeTruthy();
    expect(t.punkte).toBe(-70);
    expect(t.richtung).toBe(RICHTUNG.MINUS);
  });
});

describe("W4 ② — la somme des raisons expliquees EST le score", () => {
  const FORMEN = [
    { ...OPT },
    { ...OPT, adresse: null },
    { ...OPT, datum: null },
    { ...OPT, tag: null },
    { ...OPT, funktion: null },
    { datum: null, tag: null, funktion: null, adresse: null },
    {},
  ];
  it("sur sept formes d'options et sur quatre personnes, y compris un inconnu", () => {
    for (const name of [ANNA.name, BERND.name, CARLA.name, "Niemand Da"]) {
      for (const [i, o] of FORMEN.entries()) {
        const g = kandidatErklaerung({ name, ...o }, CTX);
        expect(erklaerungSumme(g), `${name} · forme ${i} : l'explication a DIVERGE du classement`)
          .toBeCloseTo(kandidatScore(name, CTX, o), 2);
      }
    }
  });

  it("un refus de la porte ne DEPLACE pas le score — il le remplace", () => {
    const gruende = [{ code: SPERRE.ABWESEND, text: "Urlaub genehmigt", von: "2026-08-17", bis: "2026-08-21" }];
    const sans = kandidatErklaerung(kand(ANNA.name), CTX);
    const avec = kandidatErklaerung(kand(ANNA.name, { gruende }), CTX);
    expect(erklaerungSumme(avec)).toBeCloseTo(erklaerungSumme(sans), 6);
    expect(avec.filter((x) => x.richtung === RICHTUNG.SPERRE)).toHaveLength(1);
    expect(avec.find((x) => x.richtung === RICHTUNG.SPERRE).punkte).toBe(0);
  });
});

describe("W4 ③ — une valeur inconnue s'ecrit, elle ne se chiffre pas", () => {
  it("un tarif absent n'est JAMAIS « 0 EUR » : c'est « nicht bekannt », et il pese zero", () => {
    // Carla n'a aucun taux enregistre — `rateFor` rend 0.
    const t = kandidatErklaerung(kand(CARLA.name), CTX).find((x) => x.code === "satz");
    expect(t.wert).toBe(0);
    expect(t.unbekannt).toBe(true);
    expect(t.wertText).toBe(UNBEKANNT_TEXT);
    expect(t.punkte).toBe(0);
    expect(t.richtung).toBe(RICHTUNG.NULL);
    expect(EINHEIT.satz).toBe("EUR/h");
    // …et le terme d'Anna, lui, porte bien son nombre.
    const a = kandidatErklaerung(kand(ANNA.name), CTX).find((x) => x.code === "satz");
    expect(a.unbekannt).toBe(false);
    expect(a.wertText).toBe("17.5");
  });

  it("sans adresse de Baustelle, la proximite dit « nicht bekannt » au lieu de valoir 0", () => {
    const t = kandidatErklaerung(kand(ANNA.name, { adresse: null }), CTX).find((x) => x.code === "naehe");
    expect(t.unbekannt).toBe(true);
    expect(t.wertText).toBe(UNBEKANNT_TEXT);
    expect(t.punkte).toBe(0);
  });

  it("une personne qui n'a rien declare dit « keine Angabe » — un FAIT, pas un trou", () => {
    const t = kandidatErklaerung(kand(BERND.name), CTX).find((x) => x.code === "willArbeiten");
    expect(t.wertText).toBe(KEINE_ANGABE_TEXT);
    expect(t.unbekannt).toBe(false);
    expect(t.punkte).toBe(0);
  });

  it("la note eteinte porte SON motif, celui que le score a deja donne", () => {
    const t = kandidatErklaerung(kand(ANNA.name), CTX).find((x) => x.code === "note");
    expect(t.unbekannt).toBe(true);
    expect(t.punkte).toBe(0);
    expect(t.grund.length).toBeGreaterThan(0);
  });
});

describe("W4 ④ — les ⛔ en tete, avec le motif de la porte", () => {
  const gruende = [
    { code: SPERRE.DOKUMENT, text: "Prüfungsschein", fehlt: true, funktionen: [] },
    { code: SPERRE.ABWESEND, text: "Urlaub genehmigt", von: "2026-08-17", bis: "2026-08-21" },
  ];
  it("ils ouvrent la liste, un par motif, et ils portent le texte de `sperrText`", () => {
    const g = kandidatErklaerung(kand(ANNA.name, { gruende }), CTX);
    expect(g[0].richtung).toBe(RICHTUNG.SPERRE);
    expect(g[1].richtung).toBe(RICHTUNG.SPERRE);
    expect(g[2].richtung).not.toBe(RICHTUNG.SPERRE);
    expect(g[0].text).toContain("Prüfungsschein");
    expect(g[1].text).toContain("Urlaub genehmigt");
    expect(g[0].code).toBe(`sperre:${SPERRE.DOKUMENT}`);
  });

  it("le motif garde ses BORNES quand un formateur de date est passe", () => {
    const label = (d) => `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.`;
    const g = kandidatErklaerung(kand(ANNA.name, { gruende }), CTX, (x) => x, { dateLabel: label });
    expect(g[1].text).toContain("17.08.");
    expect(g[1].text).toContain("21.08.");
  });

  it("aucun refus invente : sans `gruende`, aucune ligne ⛔", () => {
    expect(kandidatErklaerung(kand(ANNA.name), CTX).some((x) => x.richtung === RICHTUNG.SPERRE)).toBe(false);
  });
});

describe("W4 ⑤ — un terme qui ne pese pas garde sa ligne, a la fin", () => {
  it("les termes a zero sont TOUS presents et TOUS apres ceux qui pesent", () => {
    const g = kandidatErklaerung(kand(CARLA.name), CTX);
    const pesants = g.filter((x) => x.punkte);
    const inertes = g.filter((x) => !x.punkte && x.richtung !== RICHTUNG.SPERRE);
    expect(inertes.length).toBeGreaterThan(0);
    const premierInerte = g.findIndex((x) => !x.punkte && x.richtung !== RICHTUNG.SPERRE);
    const dernierPesant = g.map((x) => !!x.punkte).lastIndexOf(true);
    expect(premierInerte).toBeGreaterThan(dernierPesant);
    // …et l'ordre des pesants est celui de la valeur absolue decroissante.
    for (let i = 1; i < pesants.length; i++) {
      expect(Math.abs(pesants[i - 1].punkte)).toBeGreaterThanOrEqual(Math.abs(pesants[i].punkte));
    }
  });

  it("`erklaerungText` rend une ligne lisible, ⛔ compris, sans jamais tomber", () => {
    const t = erklaerungText(kandidatErklaerung(kand(ANNA.name, {
      gruende: [{ code: SPERRE.NICHT_VERFUEGBAR, text: "nicht verfügbar" }],
    }), CTX));
    expect(t.startsWith("⛔")).toBe(true);
    expect(erklaerungText(null)).toBe("");
    expect(erklaerungText([null, undefined])).toBe("");
  });
});

describe("W4 ⑥ — la section « Warum » ne fabrique aucun pourcentage", () => {
  it("les criteres BORNES portent une part, les autres disent « nicht begrenzt »", () => {
    const u = gewichtsUebersicht();
    const parCode = Object.fromEntries(u.map((x) => [x.code, x]));
    for (const c of ["schein", "willArbeiten", "naehe", "note", "wochenLast"]) {
      expect(parCode[c].anteil, `${c} : la part doit exister`).not.toBeNull();
      expect(parCode[c].anteil).toBeGreaterThan(0);
      expect(parCode[c].grund).toBe("");
    }
    for (const c of ["satz", "monatsLast", "zertifikat", "arbzg"]) {
      expect(parCode[c].anteil, `${c} : aucune part ne doit etre inventee`).toBeNull();
      expect(parCode[c].spanne).toBeNull();
      expect(parCode[c].grund.length).toBeGreaterThan(0);
      expect(parCode[c].gewichtJeEinheit).not.toBeNull();
    }
  });

  it("la somme des parts bornees fait exactement 1 — jamais 1 plus un reste invente", () => {
    const somme = gewichtsUebersicht().filter((x) => x.anteil != null)
      .reduce((s, x) => s + x.anteil, 0);
    expect(somme).toBeCloseTo(1, 10);
  });

  it("l'amplitude du Schein est celle du bareme, pas un nombre ecrit a la main", () => {
    expect(spanneVon("schein")).toBe(Math.abs(SCHEIN_GEWICHT.ja - SCHEIN_GEWICHT.abgelaufen));
    expect(spanneVon("wochenLast")).toBe(Math.abs(GEWICHT.wochenLastMax));
    expect(spanneVon("satz")).toBeNull();
  });

  it("la base est NOMMEE : on sait sur quoi la part est calculee", () => {
    const b = gewichtsBasis();
    expect(b.begrenzt).toContain("schein");
    expect(b.ohneGrenze).toContain("satz");
    expect(b.summe).toBeGreaterThan(0);
  });

  it("un bareme a zero ne se divise pas — la part vaut `null`, jamais NaN", () => {
    const zero = { willArbeiten: 0, note: 0, satz: 0, monatsLast: 0,
      zertifikatExpiriert: 0, arbzgWarnung: 0, wochenLastMax: 0, wochenLast: 0 };
    for (const x of gewichtsUebersicht(zero)) {
      expect(Number.isNaN(x.anteil)).toBe(false);
      if (x.anteil != null) expect(Number.isFinite(x.anteil)).toBe(true);
    }
  });
});
