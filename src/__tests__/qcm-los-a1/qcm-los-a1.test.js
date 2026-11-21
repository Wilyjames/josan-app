// ============================================================
//  NUIT 21.11 · R11 (n°28, M3 ji33) — LE BANC DE feat/qcm-los-a1@3074351c06, REJOUÉ SUR LA PROD 726322de76.
//  MESURE (aucune ligne d'app réécrite, aucune clé neuve) :
//   · K0304.11b : EN PROD derrière `statistik.befund_nach_abschluss` (P35, befunde.js#monatsTor) — vert clé allumée ;
//   · A4 : EN PROD derrière `abschluss:lohnkosten_beim_abschluss` (T41 P33) — l'interface a évolué depuis la tête
//     (le rechneur reçoit aussi `periode` et `anker` ; LohnBereich passe `abschlussRechnerFuer(...)`) : les deux
//     assertions de forme de la tête sont remplacées par la même exigence lue sur la forme de la prod ;
//   · A7 : la PROD A TRANCHÉ À L'INVERSE (AUD-D16-G5-002) : le mois courant ne se ferme pas (« erst nach dem
//     Monatsende möglich »), au geste, au bouton, et au dépôt (`abschluss.laufender_monat_zu`, « an » en prod). Le réécrire déferait une décision d'audit de la prod :
//     non repris, signalé à M3. Le banc tient ici la règle de la prod, à sa place.
//   · A2, L2 : verts tels quels.
// ============================================================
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
import { describe, it, expect, beforeEach, afterEach } from "vitest";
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
import { _readFromFuerBank } from "../../data/backendFlag.js";
// R11 : les clés de la prod qui touchent ce banc, telles qu'à la carte de prod 0951Z (toutes « an »).
const KLEFS = { "statistik.befund_nach_abschluss": "an", "abschluss:lohnkosten_beim_abschluss": "an", "abschluss.laufender_monat_zu": "an" };

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const lies = (p) => readFileSync(join(RACINE, p), "utf8");

afterEach(() => { _readFromFuerBank(null); });
beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _readFromFuerBank(KLEFS);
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
  // R11 : la prod a tranché à l'inverse de A7 (AUD-D16-G5-002) — le banc tient SA règle.
  it("[prod AUD-D16-G5-002] le mois courant ne se ferme pas avant sa fin (Berliner Tag)", () => {
    expect(AL.monatLaeuftNoch("2026-10", "2026-10-30")).toBe(true);
    expect(AL.monatLaeuftNoch("2026-09", "2026-10-30")).toBe(false);
    expect(AL.abschliessbarAb("2026-10")).toBe("2026-11-01");
    expect(AL.laufenderMonatWarnung, "A7 non repris : pas de « fermer avec avertissement »").toBeUndefined();
  });
  it("[prod AUD-D16-G5-002] le geste « Monat schließen » refuse le mois courant", () => {
    const src = lies("src/modules/abschluss/components/MonatsAbschluss.jsx");
    expect(src).toMatch(/if \(monatLaeuftNoch\(monat, heuteIso\(\)\)\) \{ toast && toast\(`\$\{tt\("Monat schließen"\)\} — \$\{tt\("erst nach dem Monatsende möglich"\)\}`/);
  });
  it("[prod abschluss.laufender_monat_zu] la porte du dépôt refuse aussi le mois courant (A7 non repris)", async () => {
    const d = new Date();
    const m = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    setVerlaufAkteur({ name: "Chefin", rolle: "Geschäftsführung", drole: "master" });
    await expect(abschlussRepository.schliessen({ monat: m, rolle: "master", akteur: "Geschäftsführung" }))
      .rejects.toThrow(/erst nach dem Monatsende möglich/);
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
    expect(aufrufe).toMatchObject([{ vonMonat: "2026-10", bisMonat: "2026-10" }, { vonMonat: "2026-01", bisMonat: "2026-10" }]);   // R11 : la prod passe aussi periode et anker
    // R11 : la prod (T41 ST-03, relecture paie) dépose À LA CLÔTURE ce que la rentabilité dépose — `abschlussAgregat`
    // lit `res.zeilen` + `lohnSeaue`, plus l'ancien agrégat `lohnkostenJeBaustelle` de la tête. Avec l'entrée de la tête,
    // la prod ne dépose donc rien et le DIT (leer), sans erreur : même exigence (Monat + Jahr, sans geste), autre forme.
    expect(rs.map((r) => [r.key, r.geschrieben, r.fehler])).toEqual([["2026-10", false, null], ["2026", false, null]]);
    expect(rs.every((r) => r.leer === true)).toBe(true);
  });
  it("ein Rechenfehler bricht den Abschluss nicht: er wird gesagt", async () => {
    const rs = await LK.lohnkostenBeimAbschluss("2026-10", () => { throw new Error("kaputt"); });
    expect(rs.every((r) => r.fehler === "kaputt" && !r.geschrieben)).toBe(true);
  });
  it("der Lohn-Monat reicht den zentralen Rechner an den Abschluss", () => {   // R11 : la forme de la prod (T41 ST-03)
    const lb = lies("src/modules/lohn/components/LohnBereich.jsx");
    expect(lb).toMatch(/const lohnkostenRechnen = abschlussRechnerFuer\(/);
    expect(lb).toMatch(/lohnkostenRechnen=\{lohnkostenRechnen\}/);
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

describe("TÉMOIN — clés éteintes : la prod d'aujourd'hui", () => {
  it("un Befund dans un mois clos est refusé ; la clôture ne dépose aucun coût salarial", async () => {
    _readFromFuerBank({});
    setVerlaufAkteur({ name: "Chefin", rolle: "Geschäftsführung", drole: "master" });
    await abschlussRepository.schliessen({ monat: "2026-09", akteur: "Chefin", rolle: "master" });
    setVerlaufAkteur({ name: "Stat", rolle: "Statistiker", drole: "statistiker" });
    await expect(befundRepository.befundAnlegen({ baustelle: "BAU-NORD", titel: "t", besitzerRolle: "verwaltung", frist: "2026-11-10",
      nachweis: "n", betrag: 1, monat: "2026-09", belege: [{ art: "kostenposition", id: "KP-1" }] }, "Stat")).rejects.toThrow(/kein neuer Befund/);
    const aufrufe = [];
    expect(await LK.lohnkostenBeimAbschluss("2026-10", (p) => { aufrufe.push(p); return {}; })).toEqual([]);
    expect(aufrufe).toEqual([]);
  });
});
