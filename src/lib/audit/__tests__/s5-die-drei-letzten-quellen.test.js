// ============================================================
//  S5 · 01.10.2026 — LES TROIS DERNIÈRES SOURCES DE L'AUDIT-PROBE.
//  (Ordre de le propriétaire : « branche les trois dernières sources ».)
//
//  CE QUI MANQUAIT. L'examen rendait trois de ses six lignes « non évaluées »
//  parce que l'écran ne lisait ni les constats du Zeitbefund, ni les
//  Einweisungen, ni le Verlauf. Il le DISAIT, ce qui valait mieux que de
//  l'inventer, mais un Compliance-Radar qui ne juge que la moitié de ses
//  points ne vaut pas grand-chose devant un auditeur.
//
//  CE QUE CE BANC TIENT, et c'est la même règle que partout : brancher une
//  source ne doit pas transformer un inconnu en fait. Chacune des trois garde
//  donc ses trois états, et le banc attaque surtout le troisième :
//    · le constat : un jour dont UNE SEULE ligne attend encore reste INCONNU,
//      il ne devient ni réalisé ni non réalisé ;
//    · l'Einweisung : un jour SANS Zusatz est un inconnu, pas une preuve
//      manquante — le gabarit de la Kontrolle le dit déjà pour son compte ;
//    · le Verlauf : un journal NON LU rend `null`, un journal lu sans entrée
//      qui touche les objets rend `[]`, et les deux ne se montrent pas pareil.
//
//  DEUX ÉTAGES.
//    UNITÉ  — chaque lecture seule, avec ses trois états.
//    CHAÎNE — les trois branchées ensemble jusqu'aux lignes de l'examen.
//
//  DONNÉES INVENTÉES : « A-MUSTER-42 », « Theo Muster », « Gerda Muster ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  feststellungenFuerProbe, einweisungenFuerProbe, verlaufFuerProbe, EINWEISUNG_MIT_NACHWEIS,
} from "../quellen.js";
import { auditProbe } from "../probe.js";
import { dwKey, dsKey } from "../../../modules/durchfuehrung/logic.js";

const JETZT = "2026-10-01T06:00:00.000Z";
const ZIEL = { art: "akte", id: "AKTE-2026-0042", bezeichnung: "Musterstadt Hbf" };
const ZEITRAUM = { von: "2026-09-21", bis: "2026-09-25" };
const WT = "2026-09-21";

/** Deux jours du même bloc, chacun avec deux personnes. */
const TAGE = [
  { sid: `${WT}|0|0`, weekTag: WT, bi: 0, d: 0, tag: "2026-09-21" },
  { sid: `${WT}|0|1`, weekTag: WT, bi: 0, d: 1, tag: "2026-09-22" },
];
const EINSAETZE = [
  { weekTag: WT, block: 0, tag: 0, pi: 0, name: "Theo Muster" },
  { weekTag: WT, block: 0, tag: 0, pi: 1, name: "Gerda Muster" },
  { weekTag: WT, block: 0, tag: 1, pi: 0, name: "Theo Muster" },
];

/** `state:durchfuehrung` tel que la maison le pose : les clés viennent de
 *  `dwKey` et `dsKey`, jamais d'une chaîne écrite à la main (n°323). */
function durch(etats) {
  const D = {};
  for (const { name, block, tag, pi, st } of etats) {
    const w = dwKey(WT, name);
    D[w] = D[w] || { schichten: {} };
    D[w].schichten[dsKey({ block, tag, pi })] = { st };
  }
  return D;
}

// ============================================================
describe("UNITÉ · ① le constat d'une prestation", () => {
  it("un jour dont TOUTES les lignes sont constatées est constaté", () => {
    const r = feststellungenFuerProbe({
      einsaetze: EINSAETZE, tage: TAGE,
      durchfuehrung: durch([
        { name: "Theo Muster", block: 0, tag: 0, pi: 0, st: "durchgefuehrt" },
        { name: "Gerda Muster", block: 0, tag: 0, pi: 1, st: "durchgefuehrt" },
        { name: "Theo Muster", block: 0, tag: 1, pi: 0, st: "durchgefuehrt" },
      ]),
    });
    expect(r.map((x) => x.festgestellt)).toEqual([true, true]);
  });

  it("UN SEUL EINSATZ ENCORE OUVERT laisse le jour INCONNU : il ne devient ni réalisé ni non réalisé", () => {
    const r = feststellungenFuerProbe({
      einsaetze: EINSAETZE, tage: TAGE,
      durchfuehrung: durch([
        { name: "Theo Muster", block: 0, tag: 0, pi: 0, st: "durchgefuehrt" },
        // Gerda du premier jour n'est pas confirmée : le jour attend.
        { name: "Theo Muster", block: 0, tag: 1, pi: 0, st: "durchgefuehrt" },
      ]),
    });
    expect(Object.prototype.hasOwnProperty.call(r[0], "festgestellt"),
      "le premier jour n'a PAS de clé : c'est un inconnu, pas un faux").toBe(false);
    expect(r[1].festgestellt).toBe(true);
  });

  it("un jour dont tout est « nicht_durchgefuehrt » est CONSTATÉ, et non réalisé", () => {
    const r = feststellungenFuerProbe({
      einsaetze: EINSAETZE.slice(2), tage: [TAGE[1]],
      durchfuehrung: durch([{ name: "Theo Muster", block: 0, tag: 1, pi: 0, st: "nicht_durchgefuehrt" }]),
    });
    expect(r[0].festgestellt, "constaté comme NON réalisé : c'est un fait, pas un inconnu").toBe(false);
  });

  it("LA SOURCE MUETTE ne devient pas un constat", () => {
    const r = feststellungenFuerProbe({ einsaetze: EINSAETZE, tage: TAGE, durchfuehrung: null });
    expect(r).toHaveLength(2);
    for (const x of r) expect(Object.prototype.hasOwnProperty.call(x, "festgestellt")).toBe(false);
  });

  it("sans jours, rien n'est évalué", () => {
    expect(feststellungenFuerProbe({ einsaetze: EINSAETZE, durchfuehrung: {}, tage: null })).toBeNull();
    expect(feststellungenFuerProbe({ einsaetze: EINSAETZE, durchfuehrung: {}, tage: [] })).toBeNull();
  });
});

// ============================================================
describe("UNITÉ · ② les Einweisungen", () => {
  it("les deux états qui portent une preuve la portent, les autres non", () => {
    expect(EINWEISUNG_MIT_NACHWEIS).toEqual(["nachweis_erhalten", "unterschrift_ausstehend"]);
    const r = einweisungenFuerProbe({ tage: [
      { sid: "s1", einweisungStatus: "nachweis_erhalten" },
      { sid: "s2", einweisungStatus: "unterschrift_ausstehend" },
      { sid: "s3", einweisungStatus: "erfolgt" },
      { sid: "s4", einweisungStatus: "geplant" },
    ] });
    expect(r.map((x) => x.nachweisId === null)).toEqual([false, false, true, true]);
  });

  it("UN JOUR SANS ZUSATZ est un inconnu, PAS une preuve manquante", () => {
    const r = einweisungenFuerProbe({ tage: [{ sid: "s1" }, { sid: "s2", einweisungStatus: "" }] });
    for (const x of r) {
      expect(Object.prototype.hasOwnProperty.call(x, "nachweisId"),
        "aucune clé : ni rattachée, ni absente").toBe(false);
    }
  });

  it("sans jours, rien n'est évalué", () => {
    expect(einweisungenFuerProbe({ tage: null })).toBeNull();
    expect(einweisungenFuerProbe({ tage: [] })).toBeNull();
  });
});

// ============================================================
describe("UNITÉ · ③ l'historique", () => {
  const LOG = [
    { id: "e1", ref: "AKTE-2026-0042", aktion: "akte_angelegt", ts: "2026-09-22T08:00:00.000Z" },
    { id: "e2", ref: `${WT}|0|0`, aktion: "schicht_bestaetigt", ts: "2026-09-23T08:00:00.000Z" },
    { id: "e3", ref: "AUTRE-AKTE", aktion: "autre", ts: "2026-09-23T08:00:00.000Z" },
    { id: "e4", ref: "AKTE-2026-0042", aktion: "trop_tard", ts: "2026-10-10T08:00:00.000Z" },
  ];

  it("seules les entrées qui touchent les objets lus comptent", () => {
    const r = verlaufFuerProbe({ eintraege: LOG, refs: ["AKTE-2026-0042", `${WT}|0|0`] });
    expect(r.map((x) => x.id)).toEqual(["e1", "e2", "e4"]);
  });

  it("la période se lit sur l'ENTRÉE : un geste hors période ne compte pas", () => {
    const r = verlaufFuerProbe({ eintraege: LOG, refs: ["AKTE-2026-0042", `${WT}|0|0`], zeitraum: ZEITRAUM });
    expect(r.map((x) => x.id), "le geste du 10.10 est hors de la période").toEqual(["e1", "e2"]);
  });

  it("UN JOURNAL NON LU rend null ; un journal lu sans entrée rend une liste vide", () => {
    expect(verlaufFuerProbe({ eintraege: null, refs: ["AKTE-2026-0042"] })).toBeNull();
    expect(verlaufFuerProbe({ eintraege: [], refs: ["AKTE-2026-0042"] })).toEqual([]);
  });

  it("sans aucun identifiant, il n'y a rien à relier — et ce n'est pas un journal non lu", () => {
    expect(verlaufFuerProbe({ eintraege: LOG, refs: [] })).toEqual([]);
    expect(verlaufFuerProbe({ eintraege: LOG, refs: null })).toEqual([]);
  });
});

// ============================================================
describe("CHAÎNE · les trois branchées, jusqu'aux lignes de l'examen", () => {
  const quellen = () => ({
    schichten: feststellungenFuerProbe({
      einsaetze: EINSAETZE, tage: TAGE,
      durchfuehrung: durch([
        { name: "Theo Muster", block: 0, tag: 0, pi: 0, st: "durchgefuehrt" },
        { name: "Gerda Muster", block: 0, tag: 0, pi: 1, st: "durchgefuehrt" },
        { name: "Theo Muster", block: 0, tag: 1, pi: 0, st: "durchgefuehrt" },
      ]),
    }),
    einweisungen: einweisungenFuerProbe({ tage: [
      { sid: TAGE[0].sid, einweisungStatus: "nachweis_erhalten" },
      { sid: TAGE[1].sid, einweisungStatus: "erfolgt" },
    ] }),
    verlauf: verlaufFuerProbe({
      eintraege: [{ id: "e1", ref: "AKTE-2026-0042", aktion: "akte_angelegt", ts: "2026-09-22T08:00:00.000Z" }],
      refs: ["AKTE-2026-0042"], zeitraum: ZEITRAUM,
    }),
  });
  const zeile = (p, punkt) => p.zeilen.find((z) => z.punkt === punkt);

  it("LES TROIS LIGNES SONT DÉSORMAIS JUGÉES, elles ne disent plus « pas lu »", () => {
    const p = auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen: quellen(), jetzt: JETZT });
    expect(zeile(p, "leistungen").gedeckt, "deux jours constatés").toBe(true);
    expect(zeile(p, "einweisung").gedeckt, "une preuve rattachée, une non rattachée").toBe(false);
    expect(zeile(p, "verlauf").gedeckt, "une entrée disponible").toBe(true);
    for (const punkt of ["leistungen", "einweisung", "verlauf"]) {
      expect(zeile(p, punkt).fehlendeQuelle, punkt).toBeNull();
    }
  });

  it("et les comptes sont ceux des sources, pas des nombres inventés", () => {
    const p = auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen: quellen(), jetzt: JETZT });
    expect(zeile(p, "leistungen").zahlen).toMatchObject({ gesamt: 2, festgestellt: 2, ohneFeststellung: 0 });
    expect(zeile(p, "einweisung").zahlen).toMatchObject({ gesamt: 2, zugeordnet: 1, ohneNachweis: 1, ohneStand: 0 });
    expect(zeile(p, "verlauf").zahlen).toMatchObject({ gesamt: 1 });
  });

  it("UN SEUL EINSATZ OUVERT fait retomber la ligne ① à « non évaluée », et elle NOMME le Zeitbefund", () => {
    const q = quellen();
    q.schichten = feststellungenFuerProbe({
      einsaetze: EINSAETZE, tage: TAGE,
      durchfuehrung: durch([{ name: "Theo Muster", block: 0, tag: 0, pi: 0, st: "durchgefuehrt" }]),
    });
    const z = zeile(auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen: q, jetzt: JETZT }), "leistungen");
    expect(z.gedeckt).toBeNull();
    expect(z.fehlendeQuelle).toBe("feststellungen");
    expect(z.ergebnis).toMatch(/Zeitbefund/);
  });

  it("UNE SOURCE LUE MAIS INCOMPLÈTE NE SE DIT PAS « NON LUE » : deux causes, deux phrases", () => {
    // Mesuré à l'écran le 01.10 dès le branchement : quatre jours sur cinq
    // constatés, et la ligne annonçait quand même que les constats « n'ont
    // pas été lus ». Un examen qui se trompe sur la cause de son propre
    // inconnu envoie chercher au mauvais endroit.
    const q = quellen();
    q.schichten = feststellungenFuerProbe({
      einsaetze: EINSAETZE, tage: TAGE,
      durchfuehrung: durch([{ name: "Theo Muster", block: 0, tag: 1, pi: 0, st: "durchgefuehrt" }]),
    });
    const partiel = zeile(auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen: q, jetzt: JETZT }), "leistungen");
    expect(partiel.ergebnis, "la source est lue, elle ne peut pas être dite non lue").not.toMatch(/nicht gelesen/);
    expect(partiel.ergebnis).toMatch(/Zeitbefund ist gelesen/);

    const q2 = quellen();
    q2.schichten = feststellungenFuerProbe({ einsaetze: EINSAETZE, tage: TAGE, durchfuehrung: null });
    const muet = zeile(auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen: q2, jetzt: JETZT }), "leistungen");
    expect(muet.ergebnis, "aucun constat du tout : là, la source est muette").toMatch(/nicht gelesen/);

    // Et les deux restent « non évaluées », nommant la même source.
    for (const z of [partiel, muet]) {
      expect(z.gedeckt).toBeNull();
      expect(z.fehlendeQuelle).toBe("feststellungen");
    }
  });

  it("TÉMOIN — sans les trois sources, les trois lignes redisent « pas lu », chacune nommant la sienne", () => {
    const p = auditProbe({ ziel: ZIEL, zeitraum: ZEITRAUM, quellen: {}, jetzt: JETZT });
    expect(zeile(p, "leistungen").fehlendeQuelle).toBe("schichten");
    expect(zeile(p, "einweisung").fehlendeQuelle).toBe("einweisungen");
    expect(zeile(p, "verlauf").fehlendeQuelle).toBe("verlauf");
  });
});
