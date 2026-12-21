// ============================================================
//  30.10.2026 · QCM LOS-NB1 (Bewertung) — die Fälle, die KEINE Datenbank
//  brauchen : K27.3b (die Beschreibung) und K27.4b (der Grund des Ausfalls).
//  Die drei Server-Fälle (K26.7d, K27.15b, K27.6b) stehen in
//  `k4-qcm-nb1-pglite.test.js`.
//
//  Jeder `describe` trägt den WORTLAUT der Inhaber-Antwort, damit sich die
//  Bank gegen die Entscheidung lesen lässt und nicht gegen meinen Code.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { objektiveNote, zuverlaessigkeitWert, AUTO_QUELLEN } from "../../modules/notation/logic.js";   // P85 : la règle de la décision n°20   // P85 (T41) : ce banc joue les Schalter EIN ; les cas AUS : src/__tests__/m5-t41-p85/p85-schalter-aus.test.js
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { notationRepository, NOTATION_KEY } from "../../modules/notation/repository.js";
import { ausfallNoteDelta, AUSFALL_OHNE_NOTE, AUSFALL_DELTA, AUSFALL_GRUENDE }
  from "../../modules/durchfuehrung/logic.js";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const quelle = (p) => fs.readFileSync(path.join(WURZEL, p), "utf8");

const TAG = "26.10-01.11.26";
const DATUM = "2026-10-28";
const MA = "P-QCM-NB1-MA1";
const basis = { tag: TAG, akteur: "Nina Brandt", baustelle: "P-9001 Probe Gleis",
  datumLabel: "Mi 28.10.26", schichtDatum: DATUM, name: "Anna Muster", maId: MA };
const ausfall = (grundId, schichtKey = "b0:t2:p0") =>
  ({ ...basis, schichtKey, status: "nicht_durchgefuehrt", grundId });

const punkte = async () => ((await sGet(NOTATION_KEY, null)) || {}).bewertungEreignisse || [];
// `refId` der Pforte ist `<Wochen-Tag>:<Schicht>` (repository.js, `nimmNoteZurueck`
// und `bewertungEinmalig` lesen dieselbe Klef) — nicht das ISO-Datum.
const fuerSchicht = async (schichtKey) =>
  (await punkte()).filter((e) => e.refId === `${TAG}:${schichtKey}`);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _readFromFuerBank({ "notation:abzug_nach_grund": "an", "notation:hilfe_objektiv": "an", "notation:relecture_attendue": "an" });
});

// ------------------------------------------------------------
describe("K27.4b — « Non pour la maladie et l'annulation par l'entreprise ; remplacement à décider »", () => {
  it("① die Regel ist eine Regel, kein Zufall : Krankheit und Stornierung kosten 0, der Rest kostet −5", () => {
    expect(ausfallNoteDelta("krank")).toBe(0);
    expect(ausfallNoteDelta("storniert")).toBe(0);
    expect(ausfallNoteDelta("nicht_erschienen")).toBe(AUSFALL_DELTA);
    expect(ausfallNoteDelta("verspaetet_weg")).toBe(AUSFALL_DELTA);
    expect(ausfallNoteDelta("sonstiges")).toBe(AUSFALL_DELTA);
    // Jeder Grund des Katalogs ist beurteilt — keiner fällt durch.
    for (const g of AUSFALL_GRUENDE) expect([0, AUSFALL_DELTA], g.id).toContain(ausfallNoteDelta(g.id));
    // Und die Liste nennt GENAU die zwei, die der Inhaber benannt hat.
    expect([...AUSFALL_OHNE_NOTE].sort()).toEqual(["krank", "storniert"]);
  });

  it("② « remplacement à décider » : bis entschieden ist, bleibt « ersetzt » bei −5", () => {
    expect(ausfallNoteDelta("ersetzt")).toBe(AUSFALL_DELTA);
    expect(AUSFALL_OHNE_NOTE).not.toContain("ersetzt");
  });

  it("③ AM TOR, nicht nur in der Logik : « Krank gemeldet » bucht keinen Punkt", async () => {
    await durchfuehrungRepository.setzen(ausfall("krank"));
    expect(await fuerSchicht("b0:t2:p0")).toEqual([]);
  });

  it("④ « Einsatz kurzfristig storniert » bucht auch keinen", async () => {
    await durchfuehrungRepository.setzen(ausfall("storniert", "b0:t2:p1"));
    expect(await fuerSchicht("b0:t2:p1")).toEqual([]);
  });

  it("⑤ « Nicht erschienen (ohne Abmeldung) » bucht weiter −5 — die Regel schaltet nicht alles ab", async () => {
    await durchfuehrungRepository.setzen(ausfall("nicht_erschienen", "b0:t2:p2"));
    const p = await fuerSchicht("b0:t2:p2");
    expect(p.length, "ein Punkt").toBe(1);
    expect(p[0].delta).toBe(-5);
  });

  it("⑥ den Grund KORRIGIEREN nimmt den Punkt zurück — eine Anschuldigung überlebt ihre Korrektur nicht", async () => {
    await durchfuehrungRepository.setzen(ausfall("nicht_erschienen", "b0:t2:p3"));
    expect((await fuerSchicht("b0:t2:p3")).length, "erst −5").toBe(1);
    await durchfuehrungRepository.setzen(ausfall("krank", "b0:t2:p3"));
    expect(await fuerSchicht("b0:t2:p3"), "nach der Korrektur: weg").toEqual([]);
  });

  it("⑦ eine 0 wird nicht GEBUCHT : « nichts zu buchen » ist nicht « eine Null buchen »", async () => {
    await durchfuehrungRepository.setzen(ausfall("krank", "b0:t2:p4"));
    expect((await punkte()).some((e) => e.delta === 0),
      "kein Punkt mit Delta 0 — ein Vorwurf ohne Gewicht stünde trotzdem in der Übersicht").toBe(false);
  });

  it("⑧ ein Punkt aus einer ANDEREN Quelle bleibt unberührt, auch wenn der Grund nichts kostet", async () => {
    await notationRepository.bewertungEinmalig({ mitarbeiterId: MA, quelle: "stellungnahme",
      delta: -5, refTabelle: "stellungnahmen", refId: "st-1", notiz: "andere Sache",
      erstelltVon: "Nina Brandt" });
    await durchfuehrungRepository.setzen(ausfall("krank", "b0:t2:p5"));
    expect((await punkte()).filter((e) => e.refId === "st-1").length,
      "die Rücknahme trifft nur die Schicht, die sie nennt").toBe(1);
  });
});

// ------------------------------------------------------------
describe("K27.3b — « Garder le bouton et corriger la description »", () => {
  const SCHIRM = "modules/notation/components/StellungnahmeBereich.jsx";

  it("① der Knopf BLEIBT — « garder le bouton »", () => {
    const s = quelle(SCHIRM);
    expect(s, "die objektiven Schnellknöpfe stehen weiter da")
      .toMatch(/data-anker="notation\.notation\.bewertung-hinzufuegen"/);
    expect(s).toMatch(/objektivBuchen\(m\.id, a\)/);
  });

  it("② die Beschreibung zählt die fünf Quellen nicht mehr wie Rechenposten auf", () => {
    const s = quelle(SCHIRM);
    expect(s, "der alte Satz ist weg")
      .not.toContain("Objektive Note = Bestätigungs-Quote + Pünktlichkeit + LN-Termintreue + Tankbelege + Dokumente.");
  });

  it("③ sie sagt jetzt, WIE jede Quelle in die Note kommt", () => {
    const s = quelle(SCHIRM);
    expect(s).toContain("Bestätigungs-Quote, laufend aus den Antworten gerechnet");
    expect(s).toContain("LN-Termintreue, Tankbelege und Dokumente zählen nur, wenn sie hier per Knopf gebucht werden");
    // P85 (T41) : la phrase de la source sur la Pünktlichkeit N'EST PAS reprise. Décision n°20 de l'Inhaber (05.09.2026, S65,
    // citée par src/modules/notation/__tests__/regeln.test.js l.94 et mod-notation 11 @402eab2dc4) : le check-in PROPOSE,
    // un homme accepte, et le retard accepté pèse sur la note GLOBALE, jamais sur l'objective. Le banc vérifie la RÈGLE
    // (le calcul), puis que le texte EIN ne nomme pas la Pünktlichkeit parmi les composantes de la note objective.
    const e = [{ mitarbeiterId: "m1", quelle: "puenktlichkeit", delta: -5 }, { mitarbeiterId: "m1", quelle: "ln_verspaetung", delta: -3 }];
    expect(AUTO_QUELLEN, "la Pünktlichkeit n'est pas une source de la note objective").not.toContain("puenktlichkeit");
    expect(objektiveNote(e), "un retard accepté ne touche pas l'objective").toBe(97);
    expect(zuverlaessigkeitWert(e), "il pèse sur la globale").toBe(92);
    const ein = (s.match(/\{tt\("Nur für Disposition & Leitung sichtbar[^"]*Bestätigungs-Quote, laufend[^"]*"\)\}/) || [""])[0];
    expect(ein, "le texte EIN est là").toContain("Objektive Note =");
    expect(ein, "et ne compte pas la Pünktlichkeit").not.toContain("Pünktlichkeit");
  });

  it("④ und sie bleibt im tt() — eine Beschreibung, die nicht übersetzt, ist für die Hälfte des Hauses keine", () => {
    const s = quelle(SCHIRM);
    expect(s.match(/\{tt\("Nur für Disposition & Leitung sichtbar[^"]*"\)\}/),
      "der Satz steht ganz in einem einzigen tt()").toBeTruthy();
  });
});
