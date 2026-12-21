// ============================================================
//  NUIT 21.11.2026 (M8.material) — QM : « DEINE ERKLÄRUNG IST GEFRAGT » RESTAIT CHEZ LE
//  MITARBEITER APRÈS SA RÉPONSE.
//
//  Le QM demande une explication (erklaerungAnfordern) : cloche « Deine Erklärung ist gefragt »
//  chez la personne (id nk-erklaerung:<id>, wichtig). Si le QM retire sa question, la cloche tombe
//  (erklaerungZurueckziehen, GS-0 D1 ⑥). Si le Mitarbeiter RÉPOND (erklaerungAbgeben), le QM reçoit
//  « Erklärung eingegangen » — et la demande reste chez lui, à faire, pour une réponse déjà donnée.
//  Clé NEUVE `qm:erklaerung_glocke_faellt_1121`, AUS par défaut (le lot RETIRE une cloche visible) ;
//  le retrait part en tâche de fond, la réponse ne l'attend jamais (règle du train n°1).
//  Magasin de démonstration du module (comme le banc GS-0 D1). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const S = await import("../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { notificationsRepository, _resetDemo } = await import("../../modules/notifications/repository.js");
const { nichtkonformitaetenRepository, nkErklaerungGlockeWeg } = await import("../../lib/audit/nichtkonformitaeten.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");

const KLE = "qm:erklaerung_glocke_faellt_1121";
const QM = { name: "P-Bank Qualitätsmanagement", drole: "qm" };
const MA = { name: "P-Bank-Lukas", drole: "mitarbeiter", maId: "m05" };
const boite = async () => ((await notificationsRepository.meldungenVomTyp(null)) || []).map((n) => n.id);
const still = async () => { for (let i = 0; i < 20; i += 1) await Promise.resolve(); await new Promise((r) => { setImmediate(r); }); };

async function frage() {
  setVerlaufAkteur(QM);
  const n = await nichtkonformitaetenRepository.erfassen({ herkunft: "audit", titel: "P-Bank Helm fehlte", beschreibung: "banc de nuit",
    ziel: { art: "baustelle", id: "P-BANK-B01" }, von: QM.name, drole: "qm" });
  expect(n.refus).toBe(undefined);
  const id = (await nichtkonformitaetenRepository.liste())[0].id;
  const r = await nichtkonformitaetenRepository.erklaerungAnfordern({ id, maId: "m05", name: MA.name, frage: "Warum fehlte der Helm?", von: QM.name, drole: "qm" });
  expect(r.refus).toBe(undefined);
  const e = ((await nichtkonformitaetenRepository.liste()).find((x) => x.id === id).erklaerungen || [])[0];
  return { id, erklaerungId: e.id };
}
async function antworten({ id, erklaerungId }) {
  setVerlaufAkteur(MA);
  const r = await nichtkonformitaetenRepository.erklaerungAbgeben({ id, erklaerungId, antwort: "Der Helm lag im Bus.", von: MA.name, drole: "mitarbeiter" });
  await still();
  return r;
}
const antwortAm = async ({ id, erklaerungId }) => (((await nichtkonformitaetenRepository.liste()).find((x) => x.id === id).erklaerungen || []).find((e) => e.id === erklaerungId) || {}).antwortAm;

beforeEach(async () => {
  for (const k of Object.keys(S.MEM)) delete S.MEM[k];
  _resetDemo(); _readFromFuerBank(null);
  vi.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => { _readFromFuerBank(null); vi.restoreAllMocks(); });

describe("NUIT 21.11 · QM — la demande d'explication tombe quand le Mitarbeiter a répondu", () => {
  it.each([["absente", null], ["vide", { [KLE]: "" }], ["« aus »", { [KLE]: "aus" }], ["« ein »", { [KLE]: "ein" }], ["true (booléen)", { [KLE]: true }]])(
    "témoin des cartes — clé %s : AUS, l'app d'aujourd'hui (la demande reste après la réponse)", async (_n, karte) => {
      _readFromFuerBank(karte);
      const f = await frage();
      expect(await boite()).toContain(`nk-erklaerung:${f.erklaerungId}`);
      const r = await antworten(f);
      expect(r.refus).toBe(undefined);
      expect(await boite()).toContain(`nk-erklaerung:${f.erklaerungId}`);
    });
  it("clé « an » : la réponse retire la demande ; « Erklärung eingegangen » part au QM comme avant", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const f = await frage();
    const r = await antworten(f);
    expect(r.refus).toBe(undefined);
    expect(await antwortAm(f)).toBeTruthy();
    const b = await boite();
    expect(b).not.toContain(`nk-erklaerung:${f.erklaerungId}`);
    expect(b.some((id) => String(id).startsWith(`nk-erklaerung-antwort:${f.erklaerungId}`))).toBe(true);
  });
  it("clé « an » : une réponse REFUSÉE (vide) ne retire rien", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const f = await frage();
    setVerlaufAkteur(MA);
    const r = await nichtkonformitaetenRepository.erklaerungAbgeben({ id: f.id, erklaerungId: f.erklaerungId, antwort: " ", von: MA.name, drole: "mitarbeiter" });
    await still();
    expect(r.refus).toBeTruthy();
    expect(await boite()).toContain(`nk-erklaerung:${f.erklaerungId}`);
  });
  it("clé « an », porte muette puis porte qui lève : la réponse n'attend pas le retrait et reste écrite", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const a = await frage();
    const weg = vi.spyOn(notificationsRepository, "zurueckziehen").mockImplementationOnce(() => new Promise(() => {}))
      .mockImplementationOnce(() => Promise.reject(new Error("42501")));
    const r = await Promise.race([antworten(a), new Promise((x) => { setTimeout(() => x("FIGÉ"), 1500); })]);
    expect(r).not.toBe("FIGÉ");
    expect(await antwortAm(a)).toBeTruthy();
    expect(weg.mock.calls[0][0]).toBe(`nk-erklaerung:${a.erklaerungId}`);
  });
  // CONDITION DE M6 (n°89) : sous AUS, la porte rend la promesse d'ORIGINE elle-même (celle de `aendern`),
  // pas une promesse dérivée — aucun `.then` de plus, aucun tour de microtâche de plus qu'hier.
  it.each([["absente", null], ["vide", { [KLE]: "" }], ["« aus »", { [KLE]: "aus" }], ["« ein »", { [KLE]: "ein" }], ["true (booléen)", { [KLE]: true }], ["« AN »", { [KLE]: "AN" }]])(
    "témoin d'identité — clé %s : la valeur rendue EST la promesse de la porte existante", (_n, karte) => {
      _readFromFuerBank(karte);
      const lauf = Promise.resolve({ ok: true });
      const dann = vi.spyOn(lauf, "then");
      expect(nkErklaerungGlockeWeg("e1", lauf)).toBe(lauf);
      expect(dann).not.toHaveBeenCalled();
    });
  it("témoin d'identité — clé « an » : le retrait se branche derrière la porte, la réponse rendue est la même", async () => {
    _readFromFuerBank({ [KLE]: "an" });
    const weg = vi.spyOn(notificationsRepository, "zurueckziehen").mockResolvedValue(undefined);
    const r = { ok: true };
    const lauf = Promise.resolve(r);
    const aus = nkErklaerungGlockeWeg("e1", lauf);
    expect(aus).not.toBe(lauf);
    expect(await aus).toBe(r);
    await still();
    expect(weg).toHaveBeenCalledWith("nk-erklaerung:e1");
  });
});
