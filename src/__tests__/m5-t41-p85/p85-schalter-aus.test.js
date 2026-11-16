// P85 (T41, C-QM) — Notation derrière trois Schalter read_from (Standard AUS = hier) :
//   notation:abzug_nach_grund (K27.4b) · notation:hilfe_objektiv (K27.3b) · notation:relecture_attendue (sim5 O5).
// Les cas EIN : src/__tests__/qcm/k4-qcm-nb1.test.js. Le serveur de P85 (3 migrations) passe par A.mig, pas ici.
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, sGet } from "../../lib/storage.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { durchfuehrungRepository, ABZUG_NACH_GRUND_SCHALTER } from "../../modules/durchfuehrung/repository.js";
import { NOTATION_KEY } from "../../modules/notation/repository.js";
import { RELECTURE_SCHALTER } from "../../modules/notation/hooks.js";

const TAG = "26.10-01.11.26";
const basis = { tag: TAG, akteur: "Nina Brandt", baustelle: "P-9001 Probe Gleis", datumLabel: "Mi 28.10.26",
  schichtDatum: "2026-10-28", name: "Anna Muster", maId: "P-QCM-NB1-MA1" };
const punkte = async () => ((await sGet(NOTATION_KEY, null)) || {}).bewertungEreignisse || [];

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); _readFromFuerBank(null); });

describe("P85 · Schalter AUS = hier", () => {
  it("les clés", () => {
    expect(ABZUG_NACH_GRUND_SCHALTER).toBe("notation:abzug_nach_grund");
    expect(RELECTURE_SCHALTER).toBe("notation:relecture_attendue");
  });
  it("K27.4b AUS : « Krank gemeldet » coûte −5 comme hier", async () => {
    await durchfuehrungRepository.setzen({ ...basis, schichtKey: "b0:t2:p0", status: "nicht_durchgefuehrt", grundId: "krank" });
    const p = (await punkte()).filter((e) => e.refId === `${TAG}:b0:t2:p0`);
    expect(p.map((e) => e.delta)).toEqual([-5]);
  });
  it("K27.3b AUS : le texte d'aide d'hier reste", () => {
    const s = readFileSync("src/modules/notation/components/StellungnahmeBereich.jsx", "utf8");
    expect(s).toContain('{tt("Nur für Disposition & Leitung sichtbar — nie für den Mitarbeiter (§3.4 DSGVO). Objektive Note = Bestätigungs-Quote + LN-Termintreue + Tankbelege + Dokumente.")}');
    expect(s).toContain('try { return schalterAn("notation:hilfe_objektiv"); } catch { return false; }');
  });
  it("O5 AUS : la relecture n'est attendue que sous EIN", () => {
    const s = readFileSync("src/modules/notation/hooks.js", "utf8");
    expect(s).toContain("try { return schalterAn(RELECTURE_SCHALTER); } catch { return false; } })()) await relecture(); else refresh();");
  });
});
