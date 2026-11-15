// ============================================================
//  14.11.2026 · train 41 · P1 P33 (= ST-03, QCM A4) — couloir LE-a (lohnein),
//  repris par M1.a3-sql (M5). Source feat/qcm-los-a1 @3074351c06, part A4.
//  À la clôture du Lohn-Monat, le coût salarial par chantier (mois + année
//  jusqu'au mois) se dépose tout seul — SOUS
//  read_from["abschluss:lohnkosten_beim_abschluss"] = "an". AUS : rien.
//  Cas repris de la source (qcm-los-a1.test.js, bloc A4) + le cas AUS.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const SCH = { an: false };
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => (k === "abschluss:lohnkosten_beim_abschluss" ? SCH.an : false) }));

const { MEM, setDemo } = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const LK = await import("../../modules/statistik/lohnkosten.js");
const lies = (p) => readFileSync(join(process.cwd(), p), "utf8");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  if (typeof LK._ablageVersuchtLeeren === "function") LK._ablageVersuchtLeeren();
  SCH.an = false;
});

const JE = { baustellen: { "BAU-A": { baustelle: "BAU-A", gesamt: 1234.56 }, "BAU-B": { baustelle: "BAU-B", gesamt: 100 } },
  ohneBaustelle: { kategorien: 50, mindest: 0 } };

describe("P33 · AUS = la clôture d'aujourd'hui", () => {
  it("clé absente : rien n'est calculé, rien n'est déposé", async () => {
    setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
    const aufrufe = [];
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", (p) => { aufrufe.push(p); return JE; });
    expect(rs).toEqual([]);
    expect(aufrufe).toEqual([]);
    expect(await LK.lohnkostenRepository.liste()).toEqual({});
  });
});

describe("P33 · AN : le Lohn-Monatsabschluss dépose le coût par chantier", () => {
  it("agrégat du calcul central : centimes par chantier + seaux nommés", () => {
    expect(LK.lohnkostenAgregatVon(JE)).toEqual({ "BAU-A": 123456, "BAU-B": 10000, "#ohneBaustelle:kategorien": 5000 });
    expect(LK.lohnkostenAgregatVon(null)).toEqual({});
  });
  it("périodes de la clôture : le mois, et l'année jusqu'à lui ; un mois illisible : rien", () => {
    expect(LK.abschlussPerioden("2026-10")).toEqual([
      { key: "2026-10", vonMonat: "2026-10", bisMonat: "2026-10" },
      { key: "2026", vonMonat: "2026-01", bisMonat: "2026-10" }]);
    expect(LK.abschlussPerioden("2026-13")).toEqual([]);
  });
  it("absences d'une spanne : mois après mois, bout à bout", () => {
    const fuer = (m) => new Map(m === "2026-01" ? [["anna", [{ datum: "2026-01-05" }]]]
      : m === "2026-02" ? [["anna", [{ datum: "2026-02-03" }]], ["ben", [{ datum: "2026-02-04" }]]] : []);
    const s = LK.kategorienSpanne(fuer, "2025-12", "2026-02");
    expect(s.get("anna")).toHaveLength(2);
    expect(s.get("ben")).toHaveLength(1);
  });
  // REMPLACÉ le 15.11.2026 (relecture paie NON ; OUI de M5 …8eet) : le rechne rend le résultat de la
  // RENTABILITÉ ({ res, lohnSeaue, lohnDatenFehlen }), et le dépôt est le sien (seaux compris).
  it("la clôture dépose le mois et l'année, sans geste dans la Statistik", async () => {
    SCH.an = true;
    setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
    const aufrufe = [];
    const ERG = { res: { zeilen: [{ baustelle: "BAU-A", lohn: 1234.56 }, { baustelle: "BAU-B", lohn: 100 }] }, lohnSeaue: { kategorien: 50, mindest: 0, buero: 0 }, lohnDatenFehlen: false };
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", (p) => { aufrufe.push(p); return ERG; });
    expect(aufrufe).toEqual([{ vonMonat: "2026-10", bisMonat: "2026-10", periode: "monat", anker: "2026-10-15" },
      { vonMonat: "2026-01", bisMonat: "2026-10", periode: "jahr", anker: "2026-10-15" }]);
    expect(rs.map((r) => [r.key, r.geschrieben, r.fehler])).toEqual([["2026-10", true, null], ["2026", true, null]]);
    const liste = await LK.lohnkostenRepository.liste();
    expect(liste["2026-10"]).toMatchObject({ "BAU-A": 123456, "BAU-B": 10000, "#ohneBaustelle:kategorien": 5000 });
    expect(liste["2026"]).toMatchObject({ "BAU-A": 123456 });
  });
  // AJOUTÉ le 15.11.2026 (M5 …8eet) : l'ancienne forme (le calcul central seul, sans les seaux de l'entreprise) ne dépose RIEN.
  it("un rechne à l'ancienne forme (sans seaux de l'entreprise) : aucun dépôt", async () => {
    SCH.an = true;
    setVerlaufAkteur({ name: "Chefin", rolle: "GF", drole: "chefin" });
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", () => JE);
    expect(rs.map((r) => [r.key, r.geschrieben, r.leer, r.ohneSeaue])).toEqual([["2026-10", false, true, true], ["2026", false, true, true]]);
    expect(await LK.lohnkostenRepository.liste()).toEqual({});
    expect(LK.abschlussAgregat({ res: { zeilen: [{ baustelle: "BAU-A", lohn: 1 }] }, lohnSeaue: null })).toBe(null);
    expect(LK.abschlussAgregat({ res: { zeilen: [{ baustelle: "BAU-A", lohn: 1 }] }, lohnSeaue: { buero: 2 }, lohnDatenFehlen: true })).toBe(null);
  });
  it("une erreur de calcul ne casse pas la clôture : elle est dite", async () => {
    SCH.an = true;
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", () => { throw new Error("kaputt"); });
    expect(rs.length).toBe(2);
    expect(rs.every((r) => r.fehler === "kaputt" && !r.geschrieben)).toBe(true);
  });
  it("le Lohn-Monat passe la rentabilité à la clôture", () => {
    const lb = lies("src/modules/lohn/components/LohnBereich.jsx");
    // REMPLACÉ le 15.11.2026 (OUI de M5 …8eet) : le Lohn-Monat passe la RENTABILITÉ (abschlussRechnerFuer), plus le calcul central seul.
    expect(lb).toMatch(/const lohnkostenRechnen = abschlussRechnerFuer\(\{ data, rechnreg, ist, befund, konfig: kfg, statusMap \}\);/);
    expect(lb).toMatch(/const gemein = \{ einsaetze, sd, konfig: kfg, ist, statusMap, lohnkostenRechnen, toast,/);
    expect(lb).toMatch(/goto=\{goto\} lohnkostenRechnen=\{lohnkostenRechnen\}/);
    const ma = lies("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(ma).toMatch(/if \(lohnkostenRechnen\) lohnkostenBeimAbschluss\(monat, lohnkostenRechnen\)/);
  });
});
