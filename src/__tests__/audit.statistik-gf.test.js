// ============================================================
//  AUDIT — STATISTIKER (rentabilité, déficit) et GESCHÄFTSFÜHRUNG (chiffres,
//  digest matinal).
//
//  Wortlaut : « le statistiker doit avoir en sa possession tous les kosten
//  (lohn également) qui remontent pour les chantiers et sur cette base la
//  rentabilité par chantier se calcule toute seule. Si le chantier est
//  déficitaire, le statistiker doit pouvoir analyser ce chantier » ·
//  « le geschäftsführung doit avoir tous les chiffres qui comptent dans tous
//  les abteilungs » · bonus 17.07 : « digest matinal pour la Chefin/GF ».
//
//  Le risque propre à ces deux profils : un chiffre FAUX est plus dangereux
//  qu'un chiffre absent — on prend des décisions dessus. On vérifie donc que
//  chaque euro entre exactement une fois, et du bon côté.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  baustellenBasis, verteileKostenPositionen, kostenZuordnungListe,
  effektiveZuordnung, offeneVorschlaege, positionBetragCt, inPeriode,
} from "../modules/statistik/logic.js";
import { gfKennzahlen, abteilungsKacheln } from "../modules/koordination/logic.js";

const HEUTE = new Date("2026-07-22T00:00:00.000Z");
const einsatz = (o = {}) => ({
  id: "e1", baustelle: "Speyer Bf", kunde: "DB Netz", anr: "A-4711",
  date: new Date("2026-07-20T00:00:00.000Z"), wi: 0, tag: 0,
  wirk: { zaehlt: true, lohn: true, zuschl: true, fuel: true }, ...o,
});

// ============================================================
//  A) La base de la rentabilité : recettes et coûts par chantier
// ============================================================
describe("A) rentabilité par chantier — chaque euro compte une fois", () => {
  it("① salaire, carburant et recette se rangent sous LEUR chantier", () => {
    const E = [einsatz({ id: "e1" }), einsatz({ id: "e2", baustelle: "Karlsruhe Gbf", tag: 1 })];
    const bs = baustellenBasis({
      einsaetze: E,
      lohnBy: { e1: 150, e2: 200 },
      fuelBy: { e1: 40, e2: 10 },
      erloes: { e1: 900, e2: 500 },
      periode: "jahr", ankerIso: HEUTE,
    });
    const speyer = bs.get("Speyer Bf");
    const karlsruhe = bs.get("Karlsruhe Gbf");
    expect(speyer.lohnCt).toBe(15000);
    expect(speyer.kraftstoffCt).toBe(4000);
    expect(speyer.erloesCt).toBe(90000);
    expect(karlsruhe.lohnCt).toBe(20000);
    expect(speyer.kunde).toBe("DB Netz");
  });

  it("② une Schicht qui ne compte pas n'ajoute pas de jour de chantier", () => {
    const E = [
      einsatz({ id: "e1" }),
      einsatz({ id: "e2", tag: 1, wirk: { zaehlt: false, lohn: false, zuschl: false, fuel: false } }),
    ];
    const bs = baustellenBasis({ einsaetze: E, periode: "jahr", ankerIso: HEUTE });
    const row = bs.get("Speyer Bf");
    expect(row.anzahl, "nur die zählende Schicht").toBe(1);
    expect(row.tage).toBe(1);
  });

  it("③ hors période, rien n'entre — un mauvais filtre fausserait tout", () => {
    const E = [einsatz({ date: new Date("2025-03-01") })];
    const bs = baustellenBasis({ einsaetze: E, lohnBy: { e1: 150 }, periode: "monat", ankerIso: HEUTE });
    expect(bs.size).toBe(0);
  });

  it("④ le filtre de période lui-même est correct", () => {
    expect(inPeriode(new Date("2026-07-22"), "monat", HEUTE)).toBe(true);
    expect(inPeriode(new Date("2026-06-30"), "monat", HEUTE)).toBe(false);
    expect(inPeriode(new Date("2026-01-05"), "jahr", HEUTE)).toBe(true);
    expect(inPeriode(new Date("2025-12-31"), "jahr", HEUTE)).toBe(false);
  });

  it("⑤ un chantier sans nom ne fait pas disparaître ses coûts", () => {
    const bs = baustellenBasis({
      einsaetze: [einsatz({ baustelle: "" })], lohnBy: { e1: 100 }, periode: "jahr", ankerIso: HEUTE,
    });
    expect(bs.get("—").lohnCt, "die Kosten müssen irgendwo landen, nicht verschwinden").toBe(10000);
  });
});

// ============================================================
//  B) Les Kosten qui remontent des autres services
// ============================================================
describe("B) les coûts des autres Abteilungen arrivent chez le Statistiker", () => {
  it("⑥ un coût affecté à un chantier y est ajouté", () => {
    const bs = baustellenBasis({ einsaetze: [einsatz()], periode: "jahr", ankerIso: HEUTE });
    verteileKostenPositionen({
      bs, periode: "jahr", ankerIso: HEUTE,
      kostenPositionen: [{ id: "k1", art: "psa", betrag: 300, baustelle: "Speyer Bf",
        datum: "2026-07-20" }],
      decisions: { k1: { status: "manuell", baustelle: "Speyer Bf" } },
    });
    expect(bs.get("Speyer Bf").sonstigeCt).toBe(30000);
  });

  it("⑦ un coût REFUSÉ part en répartition forfaitaire, il n'est pas perdu", () => {
    const bs = baustellenBasis({ einsaetze: [einsatz()], periode: "jahr", ankerIso: HEUTE });
    const r = verteileKostenPositionen({
      bs, periode: "jahr", ankerIso: HEUTE,
      kostenPositionen: [{ id: "k1", art: "sonstiges", betrag: 500, datum: "2026-07-20" }],
      decisions: { k1: { status: "abgelehnt" } },
    });
    expect(bs.get("Speyer Bf").sonstigeCt).toBe(0);
    const pauschal = (r && (r.pauschalCt || r.pauschalTageCt || r.pauschal)) || 0;
    expect(pauschal, "abgelehnte Kosten müssen umgelegt werden, nicht verschwinden").toBeGreaterThan(0);
  });

  it("⑧ un coût au TAUX se calcule sur la base réelle (jours ou Einsätze)", () => {
    expect(positionBetragCt({ satzModus: "satz", satz: 12, einheit: "einsatztag" },
      { einsatztag: 10, einsatz: 4 })).toBe(12000); // 12 € × 10 jours
    expect(positionBetragCt({ satzModus: "satz", satz: 12, einheit: "einsatz" },
      { einsatztag: 10, einsatz: 4 })).toBe(4800);
    expect(positionBetragCt({ betrag: 250 }, {})).toBe(25000);
  });
});

// ============================================================
//  C) La décision de Zuordnung du Statistiker
// ============================================================
describe("C) proposer, accepter, refuser, réaffecter", () => {
  const kp = { id: "k1", art: "kraftstoff", betrag: 120, baustelle: "Speyer Bf", datum: "2026-07-20" };

  it("⑨ sans décision, la proposition reste ouverte", () => {
    const liste = kostenZuordnungListe({ kostenPositionen: [kp], decisions: {} });
    expect(liste[0].status).toBe("vorschlag");
    expect(offeneVorschlaege([kp], {}), "ein offener Vorschlag").toBe(1);
  });

  it("⑩ acceptée → la proposition devient l'affectation", () => {
    const eff = effektiveZuordnung(kp, { status: "bestaetigt" });
    expect(eff.baustelle).toBe("Speyer Bf");
    expect(eff.pauschal).toBeFalsy();
  });

  it("⑪ affectée manuellement → c'est le choix humain qui l'emporte", () => {
    const eff = effektiveZuordnung(kp, { status: "manuell", baustelle: "Karlsruhe Gbf" });
    expect(eff.baustelle).toBe("Karlsruhe Gbf");
  });

  it("⑫ refusée → forfaitaire, jamais rattachée de force", () => {
    const eff = effektiveZuordnung(kp, { status: "abgelehnt" });
    expect(eff.pauschal).toBe(true);
    expect(eff.baustelle).toBeFalsy();
  });

  it("⑬ les décisions prises sortent de la liste des propositions ouvertes", () => {
    expect(offeneVorschlaege([kp], { k1: { status: "bestaetigt" } })).toBe(0);
  });
});

// ============================================================
//  D) Le tableau de bord de la Geschäftsführung
// ============================================================
describe("D) GF : les chiffres qui comptent, dans tous les services", () => {
  it("⑭ le bénéfice = recettes − TOUS les coûts (aucun poste oublié)", () => {
    const k = gfKennzahlen({
      erloese: 100000, lohn: 45000, kraftstoff: 8000, kfzKosten: 5000, verwaltungKosten: 7000,
    });
    expect(k.kostenGesamt).toBe(65000);
    expect(k.gewinn).toBe(35000);
    expect(k.marge).toBe(35);
  });

  it("⑮ sans recette, la marge n'invente pas un pourcentage", () => {
    const k = gfKennzahlen({ erloese: 0, lohn: 1000 });
    expect(k.gewinn).toBe(-1000);
    expect(k.marge, "0 € Umsatz ⇒ keine Marge, nicht 0 % und nicht −∞").toBeNull();
  });

  it("⑯ un déficit s'affiche comme tel — jamais masqué", () => {
    const k = gfKennzahlen({ erloese: 10000, lohn: 12000 });
    expect(k.gewinn).toBeLessThan(0);
    expect(k.marge).toBeLessThan(0);
  });

  it("⑰ les postes vides ne polluent pas la répartition", () => {
    const k = gfKennzahlen({ erloese: 5000, lohn: 3000, kraftstoff: 0, kfzKosten: 0 });
    expect(k.posten.map((p) => p.key)).toEqual(["lohn"]);
  });

  it("⑱ chaque Abteilung a sa tuile, avec un statut qui alerte", () => {
    const kacheln = abteilungsKacheln({
      einsatz: { schichten: 24, unbestaetigt: 5 },
      kraftstoff: { betrag: 800, offen: 3, belegeFehlen: 2 },
      fuhrpark: { kfzKosten: 1200, fahrzeuge: 42, tuevFaellig: 1 },
      verwaltung: { kosten: 500, nichtPlanbar: 2, dokLaeuftAb: 4 },
      lohn: { summe: 45000, mitarbeiter: 65, stunden: 2100 },
      ln: { offen: 12, gesamt: 30, abgelehnt: 1 },
      material: { positionen: 80, radar: 3, nachbestellen: 2 },
      statistiker: { gewinn: 15000, plus: 6, minus: 2 },
    });
    expect(kacheln.length, "kein Bereich darf im Cockpit fehlen").toBeGreaterThanOrEqual(8);
    for (const k of kacheln) {
      expect(k.rolle, "jede Kachel gehört einem Bereich").toBeTruthy();
      expect(["ok", "warn", "kritisch", "gruen", "orange", "rot"]).toContain(String(k.status || "ok"));
    }
    // Là où il y a des anomalies, la tuile ne doit pas rester verte.
    const einsatzK = kacheln.find((k) => k.rolle === "einsatzleiter");
    expect(["ok", "gruen"]).not.toContain(String(einsatzK.status));
  });

  it("⑲ tout à zéro : le cockpit reste lisible, sans NaN", () => {
    const k = gfKennzahlen({});
    expect(k.gewinn).toBe(0);
    expect(k.kostenGesamt).toBe(0);
    expect(Number.isNaN(k.gewinn)).toBe(false);
  });
});
