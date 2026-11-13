// ============================================================
//  RÉÉCRITURE DÉCLARÉE · audit-1111 ⑩ (12.11.2026, décision A.chef-lib, terrain ba-07 F8 : GF 234,80 / paie 234,81).
//  Le cas ⑩ figeait l'arrondi BINAIRE de `ct` (37,605 € → 37,60, Math.round sur 3760,4999…) alors que la PAIE arrondit
//  par `geldLinie` (lib/lohn.js) → 37,61. La paie fait foi : `baustellenBasis` arrondit désormais chaque ligne
//  (mois, Lohnart) par `geldLinie`. L'assertion est GARDÉE et porte la valeur de la paie : 269,52 € (= 2 × 134,76)
//  au lieu de 269,50 €. Aucune autre assertion ne bouge.
// ============================================================
//  05.09.2026 · S59 « Das Defizit und das entzogene Recht » + DÉCISION 4 —
//  DEUX SERRURES QUI NE SE CONFONDENT PAS, CINQ POSTES QUI PORTENT LES NOMS
//  DU CAHIER, ET UN CHANTIER QUI ARRONDIT COMME LA PAIE.
//
//  LE CAHIER (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, S59), tableau d'impact,
//  deux lignes voisines :
//    · « Abschluss | La serrure du Lohn refuse un coût Lohn sur 09/2026 » ;
//    · « Abschluss | La serrure du Lohn ne bloque pas un coût Kfz | acceptée,
//      09/2026 ».
//  Et sa décomposition, au terrain de 08:35 : « Lohn 3 640,00 € · Unterkunft
//  800,00 € · Kraftstoff 214,20 € · Material 62,00 € · Kfz 664,00 € » contre
//  4 100,00 € d'Erlös, soit « −1 280,20 €, 5 postes ».
//
//  CE QUI ÉTAIT MESURÉ (2026-09-05/59.fix.json, `offen` ① et ②) :
//   · « La porte ne connaît aujourd'hui qu'UN seul verrou : monatsWache(datum)
//     rejette TOUTE écriture Statistik datée dans un mois clos, sans demander
//     la nature du coût » — le verrou de la paie bloquait une réimputation de
//     frais véhicule, la signature d'échec nommée par le cahier.
//   · « defizitAnalyse décompose aujourd'hui en cinq AUTRES postes : lohn,
//     kraftstoff, material, sonstige, pauschalUmlage. Unterkunft et Kfz n'ont
//     pas de seau propre » — l'écran affichait le bon total et refusait de dire
//     d'où il venait.
//
//  ET LA DÉCISION 4 (ENTSCHEIDUNGEN-26, A/4, sur S09) : « La Statistik agrège
//  comme la paie (par ligne de Lohnart, par mois — n°230). » Mesure de
//  09.fix.json (C) : sur deux nuits identiques, paie 269,51 € contre Statistik
//  269,52 € — un centime, arrondi par SCHICHT au lieu de par ligne.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { baustellenBasis, rentabilitaetJeBaustelle, defizitAnalyse,
  defizitPosten, POSTEN, eur2 } from "../logic.js";
import { monatsWache } from "../repository.js";
import { abschlussRepository } from "../../abschluss/index.js";
import { istLohnKosten, lohnMonatSperrtKosten } from "../../../lib/lohn.js";

const MONAT = "2026-09";
const ANKER = new Date(2026, 8, 15);
const BAU = "P-S41-TUNNEL-OST";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

const monatSchliessen = () => abschlussRepository.schliessen({ monat: MONAT,
  akteur: "Uwe Pfaff", rolle: "lohn", schnappschuss: { monat: MONAT, lohn: { mitarbeiter: 7 } } });

describe("S59 · deux serrures, chacune sur son domaine", () => {
  it("① la serrure du Lohn REFUSE un coût de Lohn sur un mois de paie clos", async () => {
    await monatSchliessen();
    await expect(monatsWache("2026-09-14", "lohn"),
      "un coût de paie doit rester figé dans un mois payé").rejects.toThrow(/abgeschlossen/);
    // …et le refus NOMME la sortie, comme le cahier l'exige.
    await expect(monatsWache("2026-09-14", "lohn")).rejects.toThrow(/Lohn · Monatsabschluss/);
  });

  it("② la serrure du Lohn NE BLOQUE PAS un coût Kfz — c'est la cellule du cahier", async () => {
    await monatSchliessen();
    // Les 664,00 € du fourgon, re-imputés le 02.10 sur 09/2026 : ils passent.
    await expect(monatsWache("2026-09-14", "leasing")).resolves.toBeUndefined();
    await expect(monatsWache("2026-09-14", "steuern")).resolves.toBeUndefined();
    await expect(monatsWache("2026-09-14", "material")).resolves.toBeUndefined();
    await expect(monatsWache("2026-09-14", "kraftstoff")).resolves.toBeUndefined();
    await expect(monatsWache("2026-09-14", "unterkunft")).resolves.toBeUndefined();
  });

  it("③ PRUDENCE DANS CE SENS-LÀ SEULEMENT — un coût qui ne se nomme pas reste sous la serrure", async () => {
    await monatSchliessen();
    for (const inconnu of [null, undefined, "", { kategorie: "" }, { kategorie: null, kategorieFrei: "  " }])
      await expect(monatsWache("2026-09-14", inconnu),
        "on ne relâche pas une serrure d'argent sur une ignorance").rejects.toThrow(/abgeschlossen/);
    // Un mois OUVERT ne demande rien à personne — la garde n'a pas changé de nature.
    await expect(monatsWache("2026-08-14", "lohn")).resolves.toBeUndefined();
  });

  it("la règle elle-même vit du côté du Lohn, et lit les quatre graphies du poste", () => {
    for (const k of ["lohn", "Lohn", "Gehalt", "Lohn/Gehalt", "lohn_gehalt", "Personal"])
      expect(istLohnKosten(k), `« ${k} » n'a pas été reconnu comme un coût de paie`).toBe(true);
    for (const k of ["leasing", "steuern", "material", "kraftstoff", "unterkunft", "verpflegung"])
      expect(istLohnKosten(k), `« ${k} » a été pris pour un coût de paie`).toBe(false);
    expect(istLohnKosten({ kategorie: "frei", kategorieFrei: "Lohn/Gehalt" }),
      "la catégorie libre porte le poste quand la liste dit « frei »").toBe(true);
    expect(lohnMonatSperrtKosten(null), "sans nom, la serrure tient").toBe(true);
  });
});

describe("S59 · le déficit se décompose avec les mots du cahier", () => {
  // Le chantier du terrain, au centime. Le Lohn passe par les Einsätze ; les
  // quatre autres postes sont des positions de coût, chacune sur sa catégorie.
  const einsaetze = [
    { id: "e1", date: "2026-09-14", baustelle: BAU, kunde: "DB InfraGO",
      wirk: { zaehlt: true }, wi: "KW38", tag: 1 },
  ];
  const kp = (id, kategorie, betrag) => ({ id, kategorie, betrag, datum: "2026-09-14",
    baustelle: BAU, verteilungsregel: "direkt" });
  const RES = () => rentabilitaetJeBaustelle({
    einsaetze, lohnBy: { e1: 3640 }, erloes: { e1: 4100 },
    kostenPositionen: [
      kp("k-unterkunft", "unterkunft", 800),
      kp("k-kraftstoff", "kraftstoff", 214.2),
      kp("k-material", "material", 62),
      kp("k-kfz", "leasing", 664),
    ],
    periode: "monat", ankerIso: ANKER,
  });

  it("④ LES CINQ POSTES DU CAHIER + SONSTIGE, ET LEUR SOMME EST LE COÛT", () => {
    const res = RES();
    const row = res.zeilen.find((z) => z.baustelle === BAU);
    // 05.09.2026 · BEFUND LNS-007 — LE BANC SE RESSERRE, IL NE SE DESSERRE PAS.
    // Les cinq postes de S59 sont tous là, aux mêmes euros ; « Kfz » se
    // resserre sur le PARC et un sixième poste porte, sous son propre nom, ce
    // que le sac de Kfz avalait (fremdleistung, verwaltung, ausbildung…).
    // La promesse de S59 — « leur somme EST le coût » — vaut sur les six.
    expect(POSTEN.map((p) => p.key))
      .toEqual(["lohn", "unterkunft", "kraftstoff", "material", "kfz", "pauschal", "sonstige"]);   // 27.10.2026 · Proprietaire « sépare le Kfz » : la Pauschal-Umlage, poste à son nom
    expect(row.lohn).toBe(3640);
    expect(row.unterkunft, "les 800,00 € du logement tombaient dans « Sonstige »").toBe(800);
    expect(row.kraftstoff).toBe(214.2);
    expect(row.material).toBe(62);
    expect(row.kfz, "les 664,00 € du parc tombaient dans « Sonstige » eux aussi").toBe(664);
    expect(row.kosten).toBe(5380.2);
    expect(row.erloes).toBe(4100);
    expect(row.gewinn, "« −1 280,20 €, 5 postes »").toBe(-1280.2);
    expect(row.sonstigeRest, "ce chantier n'a rien hors des cinq du cahier").toBe(0);
    // RIEN NE SE PERD entre la Rentabilität et la Defizit-Analyse.
    const somme = POSTEN.reduce((s, p) => s + Math.round((+row[p.feld || p.key] || 0) * 100), 0);
    expect(eur2(somme)).toBe(row.kosten);
  });

  it("⑤ l'écran du déficit NOMME les postes, avec leurs euros", () => {
    const res = RES();
    const row = res.zeilen.find((z) => z.baustelle === BAU);
    const a = defizitAnalyse(row, res.zeilen);
    expect(a.fehlbetrag).toBe(1280.2);
    const je = Object.fromEntries(a.posten.map((p) => [p.key, p.wert]));
    expect(je).toEqual({ lohn: 3640, unterkunft: 800, kraftstoff: 214.2, material: 62,
      kfz: 664, pauschal: 0, sonstige: 0 });   // 27.10.2026 : « sépare le Kfz »
    expect(a.posten.map((p) => p.label))
      .toEqual(["Lohn", "Unterkunft", "Kfz", "Kraftstoff", "Material", "Pauschal-Umlage", "Sonstige"]); // triés par montant (27.10 : Pauschal-Umlage séparée de Kfz)
    // LNS-007 : chaque poste NOMME ce qui le remplit — le chemin de retour du
    // poste vers la position. Le Lohn, lui, ne vient d'aucune catégorie.
    const quellen = (k) => a.posten.find((p) => p.key === k).quellen.map((q) => q.label);
    expect(quellen("kfz")).toEqual(["Leasing & Miete"]);
    expect(quellen("unterkunft")).toEqual(["Unterkunft & Miete"]);
    expect(quellen("lohn")).toEqual([]);
  });

  it("⑥ la Rentabilität garde Sonstige et Pauschal-Umlage au centime — Unterkunft a sa colonne (R3.4 S2)", () => {
    // R3.4 S2 (28.10.2026) : l'Unterkunft sort de « Sonstige » pour SA colonne ;
    // Kfz reste un sous-total de Sonstige.
    const res = RES();
    const row = res.zeilen.find((z) => z.baustelle === BAU);
    expect(row.sonstige, "664,00 € de parc restent « Sonstige »").toBe(664);
    expect(row.unterkunft, "800,00 € de logement dans leur colonne").toBe(800);
    expect(row.pauschalUmlage).toBe(0);
    expect(res.summe.unterkunft).toBe(800);
    expect(res.summe.kfz).toBe(664);
  });

  it("le poste d'accueil d'une catégorie — une seule autorité, pas trois dérivations", () => {
    expect(defizitPosten("material")).toBe("material");
    expect(defizitPosten("kraftstoff")).toBe("kraftstoff");
    expect(defizitPosten("unterkunft")).toBe("unterkunft");
    // BEFUND LNS-007 : « Kfz » est le poste du PARC, pas le sac de tout ce qui
    // n'a pas de colonne. Ce qui reste garde son nom.
    for (const k of ["leasing", "steuern"])
      expect(defizitPosten(k), "le parc se lit sous Kfz").toBe("kfz");
    for (const k of ["fremdleistung", "verwaltung", "ausbildung", "psa_kleidung", "frei", undefined])
      expect(defizitPosten(k), "et le reste sous son propre nom").toBe("sonstige");
  });
});

describe("Décision 4 · la Statistik agrège comme la paie", () => {
  // Les deux nuits de 09.fix.json (C) : 13.09 et 20.09, 18:00–01:00, 13,50 €/h.
  // Par nuit : Grundlohn 87,75 · Nachtzuschlag 9,40 · Sonntagszuschlag 37,605.
  const NAECHTE = [
    { id: "n1", date: "2026-09-13", baustelle: BAU, wirk: { zaehlt: true }, wi: "KW37", tag: 6 },
    { id: "n2", date: "2026-09-20", baustelle: BAU, wirk: { zaehlt: true }, wi: "KW38", tag: 6 },
  ];
  const EXAKT = 87.75 + 9.4 + 37.605;
  const TEILE = {
    n1: { grund: 87.75, zu: [{ lohnart: 8100, eur: 9.4 }, { lohnart: 8101, eur: 37.605 }] },
    n2: { grund: 87.75, zu: [{ lohnart: 8100, eur: 9.4 }, { lohnart: 8101, eur: 37.605 }] },
  };

  it("⑦ deux nuits identiques valent 269,51 € — le chiffre de la paie, pas 269,52 €", () => {
    const bs = baustellenBasis({ einsaetze: NAECHTE, lohnBy: { n1: EXAKT, n2: EXAKT },
      lohnTeile: TEILE, periode: "monat", ankerIso: ANKER });
    expect(eur2(bs.get(BAU).lohnCt),
      "le chantier arrondissait Schicht par Schicht, la paie Lohnart par Lohnart").toBe(269.51);
    // Les trois lignes de paie, chacune arrondie UNE fois : 175,50 + 18,80 + 75,21.
    expect(175.5 + 18.8 + 75.21).toBe(269.51);
  });

  it("⑧ LA MESURE D'AVANT — l'arrondi par Schicht donnait bien le centime de trop", () => {
    const parSchicht = Math.round(EXAKT * 100) * 2;
    expect(eur2(parSchicht), "c'est le défaut mesuré en 09.fix.json (C)").toBe(269.52);
  });

  it("⑨ SANS `lohnTeile`, on arrondit encore une fois par MOIS — jamais par Schicht", () => {
    // Un appelant ancien, un banc, un import : la règle ne dépend pas de sa
    // bonne volonté. Le total exact de l'Einsatz entre dans la ligne du mois.
    const bs = baustellenBasis({ einsaetze: NAECHTE, lohnBy: { n1: EXAKT, n2: EXAKT },
      periode: "monat", ankerIso: ANKER });
    expect(eur2(bs.get(BAU).lohnCt)).toBe(269.51);
  });

  it("⑩ deux MOIS restent deux lignes — l'arrondi tombe par mois, pas sur l'année", () => {
    const zweiMonate = [
      { id: "a", date: "2026-09-13", baustelle: BAU, wirk: { zaehlt: true }, wi: "KW37", tag: 6 },
      { id: "b", date: "2026-10-11", baustelle: BAU, wirk: { zaehlt: true }, wi: "KW41", tag: 6 },
    ];
    const bs = baustellenBasis({ einsaetze: zweiMonate, lohnBy: { a: EXAKT, b: EXAKT },
      lohnTeile: { a: TEILE.n1, b: TEILE.n2 }, periode: "jahr", ankerIso: ANKER });
    // Chaque mois arrondit SES trois lignes : 87,75 + 9,40 + 37,61 = 134,76 €
    // (le Sonntagszuschlag de 37,605 € s'arrondit COMME LA PAIE, `geldLinie` : 37,61 — audit-1111 ⑩, voir l'en-tête).
    // Deux mois : 269,52 €.
    expect(eur2(bs.get(BAU).lohnCt)).toBe(269.52);
    // ET C'EST LE POINT : fondre les deux mois en une seule ligne rendrait
    // 269,51 € — le cent d'un mois déjà payé se déplacerait avec l'arrivée du
    // suivant. Une ligne d'argent est (un mois, une Lohnart), jamais l'année.
    expect(eur2(bs.get(BAU).lohnCt)).not.toBe(269.51);
  });
});
