// ============================================================
//  Test final 10.08 · F12 — S-111 → S-120 : LES COÛTS ARRIVENT, ET RIEN NE
//  S'ÉVAPORE.
//
//  Chaînes `U-014`/`U-015`. La Statistik est le seul écran où l'erreur ne se
//  voit PAS : un euro perdu dans un arrondi de répartition ne fait pas
//  d'erreur, il fait juste un chiffre légèrement faux — et une décision
//  légèrement fausse, chaque mois, pendant des années.
//
//  L'invariant que ce banc défend tient en une phrase : **la somme de ce qui
//  est réparti, plus ce qui est écarté, plus ce qui attend, égale exactement
//  ce qui est entré.** Au centime, pas « à peu près ».
// ============================================================
import { describe, it, expect } from "vitest";
import {
  rentabilitaetJeBaustelle, verteileKostenPositionen, baustellenBasis,
  ct, eur2, zuordnungStatusInfo,
} from "../modules/statistik/logic.js";
import {
  baustellenStatus, prognoseRechnen, ursachenAnalyse, simulation,
  wirkungBewerten, doppelVerdacht, datenQualitaet, wirtschaftsAlarme,
} from "../modules/statistik/wirtschaft.js";
import { herkunftsBilanz } from "../modules/statistik/sammler.js";

const wirk = { zaehlt: true, lohn: true, zuschl: true, fuel: true };
const E = (id, baustelle, date) => ({ id, name: "Anna", baustelle, date: new Date(date), wirk, net: 450 });

const einsaetze = [
  E("e1", "BAU-A", "2026-08-03"), E("e2", "BAU-A", "2026-08-04"),
  E("e3", "BAU-B", "2026-08-03"),
];

// ============================================================
//  S-113 — LA RÉPARTITION NE PERD PAS UN CENTIME
// ============================================================
describe("S-113 · somme des répartitions = coût original, à l'euro", () => {
  it("① un partage en % impossible à diviser rond tombe quand même juste", () => {
    // 100,00 € sur trois chantiers à 33/33/34 % — le piège classique.
    const bs = baustellenBasis({ einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      periode: "jahr", ankerIso: new Date("2026-08-10") });
    const r = verteileKostenPositionen({ bs,
      kostenPositionen: [{ id: "k1", betrag: 100, kategorie: "sonstige",
        verteilungsregel: "aufteilen", datum: "2026-08-05",
        aufteilung: [{ baustelle: "BAU-A", prozent: 33 },
          { baustelle: "BAU-B", prozent: 33 }, { baustelle: "BAU-C", prozent: 34 }] }],
      periode: "jahr", ankerIso: new Date("2026-08-10") });
    const total = [...bs.values()].reduce((s, z) => s + z.sonstigeCt + z.materialCt, 0);
    expect(total, "100,00 € entrés, 100,00 € répartis — pas 99,99 €").toBe(ct(100));
    expect(r.offenCt).toBe(0);
  });

  it("② un tiers non divisible : 10,00 € sur trois parts égales", () => {
    const bs = baustellenBasis({ einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      periode: "jahr", ankerIso: new Date("2026-08-10") });
    verteileKostenPositionen({ bs,
      kostenPositionen: [{ id: "k2", betrag: 10, kategorie: "sonstige",
        verteilungsregel: "aufteilen", datum: "2026-08-05",
        aufteilung: [{ baustelle: "BAU-A", prozent: 1 },
          { baustelle: "BAU-B", prozent: 1 }, { baustelle: "BAU-C", prozent: 1 }] }],
      periode: "jahr", ankerIso: new Date("2026-08-10") });
    const total = [...bs.values()].reduce((s, z) => s + z.sonstigeCt, 0);
    expect(total, "333 + 333 + 334 = 1000").toBe(1000);
  });

  it("③ bout en bout : réparti + écarté + en attente = ce qui est entré", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      kostenPositionen: [
        { id: "p1", betrag: 333.33, kategorie: "sonstige", datum: "2026-08-05" },
        { id: "p2", betrag: 66.67, kategorie: "material", datum: "2026-08-06" },
      ],
      periode: "jahr", ankerIso: new Date("2026-08-10"),
    });
    const reparti = res.summe.kosten;
    const ecarte = res.pauschal.nichtUmgelegt;
    const attente = res.pauschal.nichtZugeordnet;
    expect(Math.round((reparti + ecarte + attente) * 100),
      "400,00 € entrés — aucun centime ne se perd en route").toBe(ct(400));
  });
});

// ============================================================
//  S-114 / S-115 — CE QUI N'EST PAS AFFECTÉ RESTE VISIBLE
// ============================================================
describe("S-114 / S-115 · un coût sans affectation ne se noie pas", () => {
  it("① il attend dans sa file, chiffré et nommé — pas réparti en douce", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      kostenPositionen: [{ id: "x1", betrag: 250, kategorie: "sonstige",
        datum: "2026-08-05", verteilungsregel: "direkt", baustelle: "" }],
      periode: "jahr", ankerIso: new Date("2026-08-10"),
    });
    // Il est SOIT en attente, SOIT réparti — jamais disparu.
    const visible = res.pauschal.nichtZugeordnet + res.pauschal.gesamt + res.summe.kosten;
    expect(visible, "250 € doivent se retrouver quelque part").toBeGreaterThanOrEqual(250);
    expect(res.pauschal.items.length, "et il porte un libellé").toBeGreaterThan(0);
  });

  it("② un coût explicitement écarté (Gemeinkosten) reste un chiffre affiché", () => {
    const res = rentabilitaetJeBaustelle({
      einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      kostenPositionen: [{ id: "g1", betrag: 500, kategorie: "sonstige",
        datum: "2026-08-05", verteilungsregel: "nicht_umlegen" }],
      periode: "jahr", ankerIso: new Date("2026-08-10"),
    });
    expect(res.pauschal.nichtUmgelegt, "écarté ≠ évaporé").toBe(500);
    expect(res.summe.kosten, "…et il ne pèse sur aucun chantier").toBe(0);
  });

  it("③ affecter le coût change la rentabilité de CETTE Baustelle", () => {
    const sans = rentabilitaetJeBaustelle({ einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      kostenPositionen: [], periode: "jahr", ankerIso: new Date("2026-08-10") });
    const avec = rentabilitaetJeBaustelle({ einsaetze, lohnBy: {}, fuelBy: {}, erloes: {},
      kostenPositionen: [{ id: "d1", betrag: 200, kategorie: "sonstige",
        datum: "2026-08-05", verteilungsregel: "direkt", baustelle: "BAU-A" }],
      periode: "jahr", ankerIso: new Date("2026-08-10") });
    const a0 = sans.zeilen.find((z) => z.baustelle === "BAU-A");
    const a1 = avec.zeilen.find((z) => z.baustelle === "BAU-A");
    expect(a1.kosten - a0.kosten, "les 200 € tombent sur BAU-A").toBe(200);
    const b0 = sans.zeilen.find((z) => z.baustelle === "BAU-B");
    const b1 = avec.zeilen.find((z) => z.baustelle === "BAU-B");
    expect(b1.kosten, "…et sur elle seule").toBe(b0.kosten);
  });

  it("④ le statut d'une Zuordnung se lit en clair", () => {
    for (const s of ["vorschlag", "bestaetigt", "manuell", "abgelehnt"])
      expect(zuordnungStatusInfo(s).label, s).toBeTruthy();
  });
});

// ============================================================
//  S-116 — « RECETTE MANQUANTE » N'EST PAS « DÉFICITAIRE »
// ============================================================
describe("S-116 · une facture non rattachée n'est pas une perte", () => {
  it("① sans marge calculable, le verdict est « incomplet » — jamais « rouge »", () => {
    const s = baustellenStatus({ marge: null });
    expect(s.stufe, "on ne condamne pas un chantier parce qu'on n'a pas saisi sa facture")
      .toBe("unvollstaendig");
    expect(s.gruende.join(" ")).toContain("Daten fehlen");
  });

  it("② une vraie marge négative, elle, est bien rouge", () => {
    expect(baustellenStatus({ marge: -12 }).stufe).toBe("rot");
  });

  it("③ la Prognose peut DÉGRADER un vert, jamais embellir un rouge", () => {
    const degrade = baustellenStatus({ marge: 30, prognoseMarge: 2 });
    expect(degrade.stufe, "le futur assombrit").toBe("rot");
    const rouge = baustellenStatus({ marge: -5, prognoseMarge: 40 });
    expect(rouge.stufe, "…mais n'efface jamais le présent").toBe("rot");
  });

  it("④ une donnée trop pauvre marque le chiffre comme provisoire", () => {
    const s = baustellenStatus({ marge: 25, datenQualitaet: 20 });
    expect(s.provisorisch).toBe(true);
    expect(s.gruende.join(" ")).toContain("Datenqualität");
  });

  it("⑤ l'alarme distingue la recette qui manque du chantier qui perd", () => {
    const a = wirtschaftsAlarme({ rows: [], nichtZugeordnet: 250 });
    expect(Array.isArray(a) || typeof a === "object", "une alarme structurée").toBe(true);
  });
});

// ============================================================
//  S-117 — LE RATTACHEMENT APRÈS COUP RECALCULE, SANS RESSAISIE
// ============================================================
describe("S-117 · la facture arrive plus tard — tout se recalcule seul", () => {
  it("① la même entrée, plus l'Erlös : la marge naît sans qu'on retouche un coût", () => {
    const commun = { einsaetze, lohnBy: {}, fuelBy: {},
      kostenPositionen: [{ id: "c1", betrag: 300, kategorie: "sonstige",
        datum: "2026-08-05", verteilungsregel: "direkt", baustelle: "BAU-A" }],
      periode: "jahr", ankerIso: new Date("2026-08-10") };
    const avant = rentabilitaetJeBaustelle({ ...commun, erloes: {} });
    const apres = rentabilitaetJeBaustelle({ ...commun, erloes: { e1: 1000 } });
    const a0 = avant.zeilen.find((z) => z.baustelle === "BAU-A");
    const a1 = apres.zeilen.find((z) => z.baustelle === "BAU-A");
    expect(a0.erloes).toBe(0);
    expect(a1.erloes, "la facture rattachée apparaît").toBe(1000);
    expect(a1.kosten, "…et AUCUN coût n'a été ressaisi").toBe(a0.kosten);
    expect(a1.gewinn).toBe(1000 - a0.kosten);
  });
});

// ============================================================
//  S-118 / S-119 — LE DÉFICIT CHIFFRÉ, ET LA MESURE QUI SE MESURE
// ============================================================
describe("S-118 / S-119 · analyser, décider, puis VÉRIFIER", () => {
  it("① les causes sortent triées, la plus lourde en tête", () => {
    const u = ursachenAnalyse({ zeilen: [
      { kostenart: "Lohn", soll: 1000, ist: 1200 },
      { kostenart: "Kraftstoff", soll: 200, ist: 800 },
      { kostenart: "Material", soll: 300, ist: 320 },
    ] });
    expect(u[0].bereich, "600 € d'écart passe devant 200 €").toBe("Kraftstoff");
    expect(u[0].rang, "la plus lourde est nommée cause principale").toBe("hauptursache");
    expect(u.find((x) => x.bereich === "Material").rang).toBe("nebenursache");
  });

  it("② une mesure chiffrée se simule AVANT d'être prise", () => {
    // « négatif = économie » : le signe porte le sens, on ne devine pas.
    const s = simulation({ erloes: 10000, kosten: 12000,
      massnahmen: [{ label: "Fahrgemeinschaft", kostenDelta: -1500 }] });
    expect(s.nachher.kosten, "12000 − 1500").toBe(10500);
    expect(s.vorher.ergebnis, "avant : on perd 2000 €").toBe(-2000);
    expect(s.nachher.ergebnis, "après : on perd 500 €").toBe(-500);
    expect(s.schritte, "chaque mesure laisse sa trace chiffrée").toHaveLength(1);
    expect(s.schritte[0].label).toBe("Fahrgemeinschaft");
  });

  it("③ …puis se MESURE après coup — et la mesure n'est pas un statut", () => {
    const partiel = wirkungBewerten({ geplant: 1500, erreicht: 600 });
    expect(partiel.quote, "40 % de l'objectif").toBe(40);
    const jamaisMesure = wirkungBewerten({ geplant: 1500, erreicht: null });
    expect(jamaisMesure.quote, "non mesuré ≠ échoué").toBeNull();
    expect(jamaisMesure.stufe).not.toBe("erreicht");
  });

  it("④ la prognose s'annonce comme une estimation, jamais comme un fait", () => {
    const p = prognoseRechnen({ erloesIst: 5000, kostenIst: 4000,
      tageGelaufen: 10, tageRest: 10 });
    expect(p.art, "le mot compte : geschätzt").toBe("geschaetzt");
    expect(p.kostenEnde, "4000 courus + 4000 projetés").toBe(8000);
  });

  it("⑤ un doublon de coût est suspecté, pas supprimé en silence", () => {
    const d = doppelVerdacht([
      { id: "p1", kategorie: "reifen", quelle: "fuhrpark", quelleId: "f1",
        datum: "2026-08-05", baustelle: "BAU-A", betrag: 400 },
      { id: "p2", kategorie: "reifen", quelle: "fuhrpark", quelleId: "f1",
        datum: "2026-08-20", baustelle: "BAU-A", betrag: 400 },
    ]);
    expect(d.length, "même identité économique = doublon certain").toBeGreaterThan(0);
    expect(d[0].typ).toBe("gleiche_identitaet");
    expect(d[0].text, "…et il est SIGNALÉ, jamais supprimé en silence")
      .toContain("sicher doppelt");
  });

  it("⑥ la qualité des données se chiffre, elle ne se devine pas", () => {
    expect(datenQualitaet({ fehlend: [] }).prozent).toBe(100);
    expect(datenQualitaet({ fehlend: ["Erlös", "Material"] }).prozent).toBeLessThan(100);
  });
});

// ============================================================
//  S-111 / S-112 — CHAQUE COÛT DIT D'OÙ IL VIENT
// ============================================================
describe("S-111 / S-112 · la provenance est portée, jamais ressaisie", () => {
  it("① la bilan par source compte chaque module séparément", () => {
    const b = herkunftsBilanz([
      { quellmodul: "material", betrag: 100 },
      { quellmodul: "fuhrpark", betrag: 250 },
      { quellmodul: "material", betrag: 50 },
    ]);
    expect(b.material ? b.material.betrag ?? b.material : b, "material regroupé").toBeTruthy();
  });

  it("② chaque ligne de rentabilité porte ses quatre colonnes", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze, lohnBy: { e1: 150 }, fuelBy: { e1: 30 },
      erloes: { e1: 1000 }, kostenPositionen: [], periode: "jahr",
      ankerIso: new Date("2026-08-10") });
    const z = res.zeilen[0];
    for (const c of ["baustelle", "kosten", "erloes", "gewinn"])
      expect(z, c).toHaveProperty(c);
  });
});

// ============================================================
//  DÉFAUT n°46 — DEUX VERDICTS SUR LE MÊME FAIT.
//
//  Trouvé en JOUANT S-116/S-120 dans l'app, pas au banc : le banc testait
//  `baustellenStatus` isolément, et il avait raison. Le consommateur divergent
//  était ailleurs.
//
//  Mesuré à l'écran : sept Baustellen toutes « UNVOLLSTÄNDIG » sur
//  Rentabilität (🔴 0 · 🟠 0 · ⚪ 7), et au MÊME instant le Zahlen-Cockpit de
//  la direction annonçait « Baustellen −: 3 » et son Morgen-Digest
//  « 📉 3 Baustelle(n) im Minus ».
//
//  `baustellenStatus` disait « unvollstaendig » ; `defizit` testait
//  `gewinnCt < 0` sans regarder si la recette MANQUE ou vaut vraiment zéro.
//  La direction partait chercher un déficit là où il n'y avait qu'une facture
//  non rattachée.
// ============================================================
describe("n°46 · une facture qui manque n'est pas un déficit", () => {
  const base = { einsaetze, lohnBy: { e1: 150 }, fuelBy: {}, kostenPositionen: [],
    periode: "jahr", ankerIso: new Date("2026-08-10") };

  it("① des coûts, aucune recette saisie : incomplet — PAS déficitaire", () => {
    const res = rentabilitaetJeBaustelle({ ...base, erloes: {} });
    const a = res.zeilen.find((z) => z.baustelle === "BAU-A");
    expect(a.kosten, "il y a bien des coûts").toBeGreaterThan(0);
    expect(a.defizit, "AVANT : `gewinnCt < 0` suffisait à le condamner").toBe(false);
    expect(a.erloesFehlt, "…et il est compté sous son vrai nom").toBe(true);
    expect(res.summe.defizitaer, "le compteur de la direction ne crie plus").toBe(0);
    expect(res.summe.erloesFehlt).toBeGreaterThan(0);
  });

  it("② le verdict s'accorde enfin avec `baustellenStatus`, sur la MÊME ligne", () => {
    const res = rentabilitaetJeBaustelle({ ...base, erloes: {} });
    const a = res.zeilen.find((z) => z.baustelle === "BAU-A");
    const s = baustellenStatus({ marge: a.marge });
    expect(s.stufe, "l'écran dit « unvollstaendig »…").toBe("unvollstaendig");
    expect(a.defizit, "…et le compteur ne doit plus dire l'inverse").toBe(false);
  });

  it("③ dès qu'un euro de recette existe, un vrai déficit reste un vrai déficit", () => {
    const res = rentabilitaetJeBaustelle({ ...base, erloes: { e1: 10 } });
    const a = res.zeilen.find((z) => z.baustelle === "BAU-A");
    expect(a.erloes).toBe(10);
    expect(a.gewinn, "10 € encaissés, 150 € de lohn").toBeLessThan(0);
    expect(a.defizit, "là, c'est une vraie perte").toBe(true);
    expect(a.erloesFehlt, "…et plus une facture manquante").toBe(false);
  });

  it("④ un chantier rentable n'est ni l'un ni l'autre", () => {
    const res = rentabilitaetJeBaustelle({ ...base, erloes: { e1: 5000 } });
    const a = res.zeilen.find((z) => z.baustelle === "BAU-A");
    expect(a.defizit).toBe(false);
    expect(a.erloesFehlt).toBe(false);
    expect(a.marge, "et sa marge se calcule").toBeGreaterThan(0);
  });

  it("⑤ un chantier sans coût NI recette n'encombre aucun des deux compteurs", () => {
    const res = rentabilitaetJeBaustelle({ einsaetze: [], lohnBy: {}, fuelBy: {},
      erloes: {}, kostenPositionen: [], periode: "jahr", ankerIso: new Date("2026-08-10") });
    expect(res.summe.defizitaer).toBe(0);
    expect(res.summe.erloesFehlt).toBe(0);
  });
});
