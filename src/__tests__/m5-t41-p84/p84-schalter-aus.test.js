// P84 (T41, C-QM) — QCM LOS-Q1 derrière trois Schalter read_from (Standard AUS = hier, au bit près).
//   qm:kontrolle_je_besuch (D8) · qm:nk_bewertung_offen (E4) · qm:nk_eigene_glocke (E4.b).
// Les cas EIN : src/__tests__/qcm-los-q1/qcm-los-q1.test.js.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const S = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const NK = await import("../../lib/audit/nichtkonformitaeten.js");
const E = await import("../../lib/entscheidungen.js");
const K = await import("../../lib/kontrolle.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");

beforeEach(() => { S.setDemo(true); for (const k of Object.keys(S.MEM)) delete S.MEM[k]; _resetDemo(); _readFromFuerBank(null); });
afterEach(() => { setVerlaufAkteur(null); vi.restoreAllMocks(); });

const ZIEL = { art: "akte", id: "AKTE-Q1", bezeichnung: "TEST-Baustelle" };

describe("P84 · Schalter AUS = hier", () => {
  it("les trois clés", () => {
    expect(K.KONTROLLE_JE_BESUCH_SCHALTER).toBe("qm:kontrolle_je_besuch");
    expect(E.NK_BEWERTUNG_OFFEN_SCHALTER).toBe("qm:nk_bewertung_offen");
    expect(NK.NK_EIGENE_GLOCKE_SCHALTER).toBe("qm:nk_eigene_glocke");
  });
  it("E4 AUS : la règle n'est pas dans la table de la maison, et la file ne la produit pas", () => {
    expect(E.ENTSCHEIDUNG_REGELN.map((r) => r.regel)).not.toContain("nk_bewertung_offen");
    expect(E.SCHALTER_REGELN.find((r) => r.regel === "nk_bewertung_offen")).toMatchObject({ schalter: "qm:nk_bewertung_offen", besitzer: "qm" });
  });
  it("E4.b AUS : le QM reçoit la cloche commune d'hier, pas la sienne", async () => {
    setVerlaufAkteur({ name: "TEST-TL", drole: "teamleiter" });
    const spy = vi.spyOn(notificationsRepository, "sende"); const spyAlle = vi.spyOn(notificationsRepository, "sendeAlle");
    await NK.nichtkonformitaetenRepository.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-Q1", ziel: ZIEL, titel: "TEST Abweichung", beschreibung: "TEST", jetzt: "2026-10-30T08:00:00.000Z" });
    const alle = [...spy.mock.calls.map(([n]) => n), ...spyAlle.mock.calls.flatMap(([l]) => l)];
    expect(alle.map((n) => n.typ)).not.toContain("nichtkonformitaet_qm_neu");
    expect(alle.map((n) => n.an)).toContain("dispo:qm");
  });
  it("E4 AUS : nkQuellen rend les deux clés d'hier, pas la troisième", () => {
    expect(Object.keys(NK.nkQuellen([{ id: "NK-1", titel: "neu" }], { jetzt: "2026-10-30T08:00:00.000Z" })).sort()).toEqual(["nkFristUeberschritten", "nkWirksamkeitOffen"]);
  });
  it("D8 AUS : le Schirm garde la chaîne par chantier (art einsatzzeitraum)", () => {
    const s = readFileSync("src/modules/phasec/PhaseCSchirme.jsx", "utf8");
    expect(s).toContain('monate: kontrollZeitraum.monate, art: "einsatzzeitraum" }');
    expect(s).toContain("try { return schalterAn(KONTROLLE_JE_BESUCH_SCHALTER); } catch { return false; }");
  });
});
