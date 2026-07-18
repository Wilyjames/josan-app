// Tests de la ZUORDNUNG des Tankbelege par le KRAFTSTOFF-Manager (Wortlaut 18.07
// §111) : cibles Baustellenkästen, rattachement AUTOMATIQUE (schichtId/nom),
// liste du Leitstand avec statut (manuell/auto/pauschal/offen) et la
// PAUSCHALISATION des Besondere Fahrten non rattachables.
import { describe, it, expect } from "vitest";
import {
  baustellenkaesten, tankbelegAutoBaustelle, tankbelegeLeitstand, pauschalKraftstoff,
} from "../logic.js";

const WT = "2026-W30";
// Semaine minimale (shape legacy blocks/days/titles/addr) — 2 Baustellen.
const week = {
  tag: WT, monday: "2026-07-20T00:00:00.000Z",
  blocks: [
    { titles: ["Kaiserslautern Hbf", "Kaiserslautern Hbf"], addr: "Hauptbahnhof Kaiserslautern",
      days: [{ uhrzeit: "07:00-19:00", kunde: "InfraGo", anr: "A-2291" }, { uhrzeit: "07:00-17:00" }] },
    { titles: ["Mannheim Rbf"], addr: "Mannheim Hauptbahnhof",
      days: [null, { uhrzeit: "06:00-16:00", kunde: "DB Netz", anr: "A-2301" }] },
    { titles: [], addr: "", days: [] }, // bloc vide → ignoré
  ],
};

describe("baustellenkaesten", () => {
  it("produit un Kasten par bloc non vide, clé `${tag}|${bi}`, avec titre + adresse", () => {
    const k = baustellenkaesten([week]);
    expect(k.map((x) => x.key)).toEqual([`${WT}|0`, `${WT}|1`]);
    expect(k[0]).toMatchObject({ key: `${WT}|0`, weekTag: WT, bi: 0, title: "Kaiserslautern Hbf", addr: "Hauptbahnhof Kaiserslautern" });
    expect(k[1].title).toBe("Mannheim Rbf");
  });
  it("état vide : pas de semaine → []", () => {
    expect(baustellenkaesten(null)).toEqual([]);
    expect(baustellenkaesten([])).toEqual([]);
  });
});

describe("tankbelegAutoBaustelle — Zuordnung automatique (conso du Mitarbeiter mit Auto)", () => {
  const kaesten = baustellenkaesten([week]);
  it("matche par schichtId → Kasten du bloc de la Schicht", () => {
    const r = tankbelegAutoBaustelle({ schichtId: `${WT}_1_1_0` }, kaesten);
    expect(r).toEqual({ key: `${WT}|1`, baustelle: "Mannheim Rbf" });
  });
  it("matche par nom de Baustelle (schichtInfo/zielAdresse) quand pas de schichtId", () => {
    expect(tankbelegAutoBaustelle({ zielAdresse: "Kaiserslautern Hbf" }, kaesten))
      .toEqual({ key: `${WT}|0`, baustelle: "Kaiserslautern Hbf" });
    expect(tankbelegAutoBaustelle({ schichtInfo: { baustelle: "Mannheim Rbf" } }, kaesten).key).toBe(`${WT}|1`);
  });
  it("matche aussi par ADRESSE du Kasten (canal nom élargi)", () => {
    expect(tankbelegAutoBaustelle({ zielAdresse: "Mannheim Hauptbahnhof" }, kaesten).key).toBe(`${WT}|1`);
  });
  it("aucune correspondance → null", () => {
    expect(tankbelegAutoBaustelle({ zielAdresse: "Autohof A6 Kirchheim" }, kaesten)).toBe(null);
    expect(tankbelegAutoBaustelle(null, kaesten)).toBe(null);
  });
});

// --- Jeu d'Anfragen genehmigt (jointes .beleg) pour le Leitstand ---
const mkBeleg = (id, betrag) => ({ id, belegBetrag: betrag, betragGesendet: betrag, status: "geprueft", createdAt: "2026-07-21T08:00:00Z" });
const A_AUTO = { id: "a-auto", status: "abgeschlossen", name: "Bertan", schichtId: `${WT}_0_1_0`,
  besonderheit: false, betragFreigegeben: 13, beleg: mkBeleg("b-auto", 13) };
const A_MANU = { id: "a-manu", status: "abgeschlossen", name: "Mesut", schichtId: `${WT}_1_1_0`,
  besonderheit: false, betragFreigegeben: 20, beleg: mkBeleg("b-manu", 20) };
const A_PAUS = { id: "a-paus", status: "abgeschlossen", name: "Teddy", besonderheit: true,
  besonderheitGrund: "Sammel-Betankung", zielAdresse: "Autohof A6 Kirchheim",
  betragFreigegeben: 42, beleg: mkBeleg("b-paus", 42) };
const A_BESM = { id: "a-besm", status: "abgeschlossen", name: "Franck", besonderheit: true,
  besonderheitGrund: "Material", zielAdresse: "Zentrallager Rodgau",
  betragFreigegeben: 12, beleg: mkBeleg("b-besm", 12) };
const A_OFFEN = { id: "a-offen", status: "abgeschlossen", name: "Max", schichtId: "2099-W01_0_0_0",
  besonderheit: false, betragFreigegeben: 8, beleg: mkBeleg("b-offen", 8) };
const A_EINGEREICHT = { id: "a-e", status: "eingereicht", name: "Nix", besonderheit: true,
  betragVorschlag: 5, beleg: mkBeleg("b-e", 5) }; // pas genehmigt → exclu

const anfragen = [A_AUTO, A_MANU, A_PAUS, A_BESM, A_OFFEN, A_EINGEREICHT];
const kaesten = baustellenkaesten([week]);
// b-manu = Schicht confirmé manuellement ; b-besm = Besondere override.
const zuordnung = {
  "b-manu": { baustelleKey: `${WT}|1`, baustelle: "Mannheim Rbf", note: "manuell" },
  "b-besm": { baustelleKey: `${WT}|0`, baustelle: "Kaiserslautern Hbf", note: "override" },
};

describe("tankbelegeLeitstand — statut de rattachement par Tankbeleg", () => {
  const liste = tankbelegeLeitstand({ anfragen, zuordnung, kaesten });
  const byId = Object.fromEntries(liste.map((t) => [t.belegId, t]));

  it("exclut les Anfragen non genehmigt", () => {
    expect(byId["b-e"]).toBeUndefined();
    expect(liste).toHaveLength(5);
  });
  it("manuell : Zuordnung explicite prime (Schicht confirmé ET Besondere override)", () => {
    expect(byId["b-manu"].status).toBe("manuell");
    expect(byId["b-manu"].baustelle).toBe("Mannheim Rbf");
    expect(byId["b-besm"].status).toBe("manuell");
    expect(byId["b-besm"].baustelle).toBe("Kaiserslautern Hbf");
  });
  it("auto : Schicht rattachable non encore persistée → Vorschlag", () => {
    expect(byId["b-auto"].status).toBe("auto");
    expect(byId["b-auto"].autoKey).toBe(`${WT}|0`);
    expect(byId["b-auto"].autoBaustelle).toBe("Kaiserslautern Hbf");
  });
  it("pauschal : Besondere Fahrt non rattachable", () => {
    expect(byId["b-paus"].status).toBe("pauschal");
    expect(byId["b-paus"].baustelleKey).toBe(null);
  });
  it("offen : Schicht dont le Kasten n'est pas trouvé", () => {
    expect(byId["b-offen"].status).toBe("offen");
  });
});

describe("pauschalKraftstoff — Kosten des Besondere Fahrten sur toutes les Baustellen", () => {
  const fuelreq = {
    anfragen,
    transaktionen: anfragen.map((a) => ({ id: "tx-" + a.id, anfrageId: a.id })),
    belege: anfragen.map((a) => ({ ...a.beleg, transaktionId: "tx-" + a.id })),
  };
  it("pool = Besondere genehmigt non rattachables (exclut l'override manuel et les rattachables)", () => {
    const p = pauschalKraftstoff(fuelreq, { kaesten, tankbelegZuordnung: zuordnung });
    expect(p.belege.map((x) => x.anfrageId)).toEqual(["a-paus"]); // a-besm exclu (override), a-auto/a-manu = Schicht
    expect(p.summe).toBe(42);
    expect(p.anzahlBelege).toBe(1);
  });
  it("répartit à parts égales sur TOUS les Baustellenkästen", () => {
    const p = pauschalKraftstoff(fuelreq, { kaesten, tankbelegZuordnung: zuordnung });
    expect(p.anzahlBaustellen).toBe(2);
    expect(p.proBaustelle).toBe(21); // 42 / 2
  });
  it("sans Zuordnung : la Besondere override redevient pauschal", () => {
    const p = pauschalKraftstoff(fuelreq, { kaesten, tankbelegZuordnung: {} });
    expect(p.belege.map((x) => x.anfrageId).sort()).toEqual(["a-besm", "a-paus"]);
    expect(p.summe).toBe(54); // 42 + 12
  });
  it("aucun Kasten → proBaustelle = 0 (pas de division par zéro)", () => {
    const p = pauschalKraftstoff(fuelreq, { kaesten: [], tankbelegZuordnung: zuordnung });
    expect(p.proBaustelle).toBe(0);
    expect(p.summe).toBe(42);
  });
});
