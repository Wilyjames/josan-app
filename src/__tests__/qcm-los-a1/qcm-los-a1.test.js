// ============================================================
//  QCM LOS-A1 (Inhaber, 30.10.2026, docs/INHABER-ENTSCHEIDE/QCM-2026-10-30.md)
//  Geld/Statistik : A2, A4, A7, K0304.11b, L2.
//
//   A2  « Marge assurée » → « Budget restant » maintenant, vrais coûts plus tard.
//   A4  coût salarial archivé automatiquement, à la clôture du mois de paie.
//   A7  clôturer le mois en cours : autorisé, AVEC un avertissement.
//   K0304.11b  constat et tâche possibles dans un mois clos, sans toucher à
//       ses chiffres.
//   L2  Statistik sans coûts : la page, avec un bandeau d'avertissement
//       (déjà là — on le tient ici pour qu'il ne parte pas).
//
//  ROUGE AVANT (base r363 `ad11ace5f`) : A2 lit « Marge gesichert » ;
//  `laufenderMonatWarnung`, `lohnkostenBeimAbschluss`, `lohnkostenAgregatVon`,
//  `abschlussPerioden`, `kategorienSpanne` n'existent pas ; un Befund dans un
//  mois clos est refusé (« kein neuer Befund », befunde.js:108).
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { forecast } from "../../modules/projekte/nachtrag.js";
import * as AL from "../../modules/abschluss/logic.js";
import * as LK from "../../modules/statistik/lohnkosten.js";
import { befundRepository } from "../../modules/statistik/befunde.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  if (typeof LK._ablageVersuchtLeeren === "function") LK._ablageVersuchtLeeren();
});

describe("QCM A2 · « Restbudget » statt « Marge gesichert »", () => {
  it("der Satz des Forecasts sagt Restbudget", () => {
    const f = forecast({ budgetCt: 100000, istKostenCt: 80000, erloesGesichertCt: 100000 });
    expect(f.text).toContain("200,00 € Restbudget");
    expect(f.text).not.toMatch(/Marge gesichert/);
  });
  it("der Projektschirm zeigt das Etikett Restbudget", () => {
    const schirm = lies("src/modules/projekte/components/ProjekteBereich.jsx");
    expect(schirm).toContain('{tt("Restbudget")}: {euro(f.margeSicherCt / 100)}');
    expect(schirm).not.toContain('tt("Marge gesichert")');
  });
});

describe("QCM A7 · laufenden Monat schließen: erlaubt, mit Warnung", () => {
  it("Warnung nur für den laufenden Monat (Berliner Tag)", () => {
    expect(typeof AL.laufenderMonatWarnung).toBe("function");
    const heute = new Date("2026-10-30T12:00:00Z");
    expect(AL.laufenderMonatWarnung("2026-10", heute)).toBe(AL.LAUFENDER_MONAT_WARNUNG);
    expect(AL.laufenderMonatWarnung("2026-09", heute)).toBe("");
    expect(AL.laufenderMonatWarnung("2026-13", heute)).toBe("");
    // 31.10. 23:30 UTC ist in Berlin schon der 01.11.
    expect(AL.laufenderMonatWarnung("2026-11", new Date("2026-10-31T23:30:00Z"))).toBe(AL.LAUFENDER_MONAT_WARNUNG);
  });
  it("die Frage vor dem Schließen trägt die Warnung", () => {
    const src = lies("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(src).toMatch(/tt\(laufenderMonatWarnung\(monat\)\)/);
  });
  it("Schließen des laufenden Monats bleibt erlaubt (kein Sperren)", async () => {
    const d = new Date();
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    setVerlaufAkteur({ name: "Chefin", rolle: "Geschäftsführung", drole: "master" });
    const rec = await abschlussRepository.schliessen({ monat: m, rolle: "master", akteur: "Geschäftsführung" });
    expect(rec.status).toBe("geschlossen");
  });
});

describe("QCM A4 · Lohnkosten je Baustelle beim Lohn-Monatsabschluss", () => {
  const JE = { baustellen: { "BAU-A": { baustelle: "BAU-A", gesamt: 1234.56 }, "BAU-B": { baustelle: "BAU-B", gesamt: 100 } },
    ohneBaustelle: { kategorien: 50, mindest: 0 } };
  it("Agregat aus dem zentralen Rechner: Cent je Baustelle + benannte Eimer", () => {
    expect(typeof LK.lohnkostenAgregatVon).toBe("function");
    expect(LK.lohnkostenAgregatVon(JE)).toEqual({ "BAU-A": 123456, "BAU-B": 10000, "#ohneBaustelle:kategorien": 5000 });
    expect(LK.lohnkostenAgregatVon(null)).toEqual({});
  });
  it("Perioden des Abschlusses: der Monat und das Jahr bis zu ihm", () => {
    expect(LK.abschlussPerioden("2026-10")).toEqual([
      { key: "2026-10", vonMonat: "2026-10", bisMonat: "2026-10" },
      { key: "2026", vonMonat: "2026-01", bisMonat: "2026-10" }]);
    expect(LK.abschlussPerioden("2026-13")).toEqual([]);
  });
  it("Abwesenheiten einer Spanne: Monat für Monat aneinandergereiht", () => {
    const fuer = (m) => new Map(m === "2026-01" ? [["anna", [{ datum: "2026-01-05" }]]]
      : m === "2026-02" ? [["anna", [{ datum: "2026-02-03" }]], ["ben", [{ datum: "2026-02-04" }]]] : []);
    const s = LK.kategorienSpanne(fuer, "2025-12", "2026-02");
    expect(s.get("anna")).toHaveLength(2);
    expect(s.get("ben")).toHaveLength(1);
  });
  it("der Abschluss legt Monat und Jahr ab, ohne Geste in der Statistik", async () => {
    setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
    const aufrufe = [];
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", (p) => { aufrufe.push(p); return JE; });
    expect(aufrufe).toEqual([{ vonMonat: "2026-10", bisMonat: "2026-10" }, { vonMonat: "2026-01", bisMonat: "2026-10" }]);
    expect(rs.map((r) => [r.key, r.geschrieben, r.fehler])).toEqual([["2026-10", true, null], ["2026", true, null]]);
    const liste = await LK.lohnkostenRepository.liste();
    expect(liste["2026-10"]).toMatchObject({ "BAU-A": 123456, "BAU-B": 10000 });
    expect(liste["2026"]).toMatchObject({ "BAU-A": 123456 });
  });
  it("ein Rechenfehler bricht den Abschluss nicht: er wird gesagt", async () => {
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", () => { throw new Error("kaputt"); });
    expect(rs.every((r) => r.fehler === "kaputt" && !r.geschrieben)).toBe(true);
  });
  it("der Lohn-Monat reicht den zentralen Rechner an den Abschluss", () => {
    const lb = lies("src/modules/lohn/components/LohnBereich.jsx");
    expect(lb).toMatch(/lohnkostenRechnen=\{\(\{ vonMonat, bisMonat \}\) => lohnkostenJeBaustelle\(\{ einsaetze, sd, konfig, ist, befund, vonMonat, bisMonat, statusMap, kategorienJeMa: kategorienSpanne\(kategorienJeMaFuer, vonMonat, bisMonat\), sonderfaelle \}\)\}/);
    const ma = lies("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(ma).toMatch(/if \(lohnkostenRechnen\) lohnkostenBeimAbschluss\(monat, lohnkostenRechnen\)/);
  });
});

describe("QCM K0304.11b · Befund und Aufgabe im geschlossenen Monat", () => {
  const BEFUND = { baustelle: "BAU-NORD", titel: "Nach dem Abschluss entdeckt", besitzerRolle: "verwaltung",
    frist: "2026-11-10", nachweis: "Die Position ist storniert.", betrag: 960, vorherWert: -2400, monat: "2026-09",
    belege: [{ art: "kostenposition", id: "KP-1" }, { art: "kostenposition", id: "KP-2" }] };
  const schliessen = async () => {
    setVerlaufAkteur({ name: "Chefin", rolle: "Geschäftsführung", drole: "master" });
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "master" });
    setVerlaufAkteur({ name: "Wilfrid", rolle: "Statistiker", drole: "statistiker" });
  };
  it("Befund anlegen und Aufgabe verknüpfen gehen; der Befund trägt »nachAbschluss«", async () => {
    await schliessen();
    const b = await befundRepository.befundAnlegen(BEFUND, "Wilfrid");
    expect(b.nachAbschluss).toBe(true);
    const mit = await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Wilfrid" });
    expect(mit.status).toBe("in_arbeit");
    expect(mit.aufgabeNachAbschluss).toBe(true);
  });
  it("die Zahlen des Monats bleiben: der Schnappschuss ist unverändert", async () => {
    await schliessen();
    const vorher = JSON.stringify((await abschlussRepository.fuerMonat("2026-09")).schnappschuss ?? null);
    await befundRepository.befundAnlegen(BEFUND, "Wilfrid");
    const nach = await abschlussRepository.fuerMonat("2026-09");
    expect(nach.status).toBe("geschlossen");
    expect(JSON.stringify(nach.schnappschuss ?? null)).toBe(vorher);
  });
  it("Rückweg: ein nach dem Abschluss angelegter Befund lässt sich zurücknehmen und trennen", async () => {
    await schliessen();
    const b = await befundRepository.befundAnlegen(BEFUND, "Wilfrid");
    await befundRepository.aufgabeVerknuepfen({ id: b.id, akteur: "Wilfrid" });
    const getrennt = await befundRepository.aufgabeTrennen({ id: b.id, grund: "falsche Baustelle", akteur: "Wilfrid" });
    expect(getrennt.aufgabeId).toBeNull();
    const weg = await befundRepository.befundZuruecknehmen({ id: b.id, grund: "doppelt angelegt", akteur: "Wilfrid" });
    expect(weg.status).toBe("zurueckgenommen");
  });
  it("Messen bleibt gesperrt: Abschluss eines Befundes im geschlossenen Monat wird abgelehnt", async () => {
    await schliessen();
    const b = await befundRepository.befundAnlegen(BEFUND, "Wilfrid");
    await expect(befundRepository.befundAbschliessen({ id: b.id, nachherWert: 0, grund: "x", akteur: "Wilfrid" }))
      .rejects.toThrow(/abgeschlossen/);
  });
});

describe("QCM L2 · Statistik ohne Lohnkosten: die Seite, mit Warnband (Beleg)", () => {
  it("das Band steht über der Tabelle, die Tabelle bleibt", () => {
    const sb = lies("src/modules/statistik/components/StatistikBereich.jsx");
    expect(sb).toMatch(/\{lohnUnbekannt && !!res\.zeilen\.length &&\s*<div className="warn-gross" role="alert" data-testid="renta-ohne-lohn">/);
    expect(sb).toContain('tt("Ohne Lohnkosten — die Marge ist unvollständig.")');
    expect(sb).toContain('const lohnUnbekannt = lohnDatenFehlen && !ausAgregat;');
  });
});
