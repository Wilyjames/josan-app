// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, n°188 C « fg-retraits », constat Projektierung n°7, 8, 9) — BANC ROUGE PUIS VERT.
//  Clé neuve AUS fahrgemeinschaft:retraits_1121. Backend KV réel des cloches (comme le banc du lot B). DONNÉES INVENTÉES.
//   n°7 : fg-ausfall:<fg>:<ma> tombe chez l'équipage quand la Disposition pose un nouveau conducteur ;
//   n°8 : fg-empfang:<fg>:<wer> (« X kommt mit », chez le conducteur) tombe quand X retire sa Zusage, ou se désiste ;
//   n°9 : « Fahrer fehlt — Mitarbeiter entfernt » (fg-fahrer-fehlt:<ma>:<jour>) tombe au nouveau conducteur, sauf si
//         une autre FG du même jour attend encore un conducteur pour le même départ.
//  Témoins AUS (absente, "", "aus", "ein", true, "AN") : rien ne tombe, aucun champ écrit. Morsure : BANC_MORSURE=1.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";   vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-11-25T09:00:00+01:00") });   // Z5 23.12 : le jour du départ ; un trajet d'un jour passé ne se réécrit plus
import { MEM, setDemo, setGlobalDemo, sSet, sGet } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository as R, FAHRGN_KEY, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { notificationsRepository, _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const K = "fahrgemeinschaft:retraits_1121";
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
const TAG = "2026-11-25";
const fg = (id, fahrer, mit = [{ maId: "M1", name: "P-Bank-Mit" }]) => ({ id, datum: TAG, status: "Bestätigt", baustelle: "BS-" + id, fahrzeugId: "privat", fahrer, mitfahrer: mit });
const F1 = { maId: "F1", name: "P-Bank-Fahrer" };
const hat = async (wer, id) => (await _kvBackend.list(wer)).some((n) => n.id === id);
const MA = (id) => ({ art: "ma", id });
const DISPO = { art: "dispo", drole: "fahrgemeinschaft" };
const ruhe = async () => { await _fgGlockenRuhe(); await new Promise((r) => { setTimeout(r, 10); }); };
const wechsel = async (id) => { await R.fahrerWechseln(id, { fahrerId: "B2", fahrerName: "P-Bank-Zwei" }, "Dienstplan", "Dispo-Bank"); await ruhe(); };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Dispo-Bank", rolle: "disposition", drole: "einsatzleiter" });
});
afterEach(() => { _readFromFuerBank(null); });

async function n7() {
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [fg("fg1", F1)] });
  for (const ma of ["M1", "F1"]) await notificationsRepository.sende({ id: `fg-ausfall:fg1:${ma}`, an: "ma:" + ma, typ: "fahrgemeinschaft_fahrer_ausgefallen", prioritaet: "wichtig", titel: "Fahrer ausgefallen", text: "die Einsatzleitung organisiert neu" });
  const vorher = await hat(MA("M1"), "fg-ausfall:fg1:M1");
  await wechsel("fg1");
  return { vorher, m1: await hat(MA("M1"), "fg-ausfall:fg1:M1"), f1: await hat(MA("F1"), "fg-ausfall:fg1:F1") };
}
async function n8(absage) {
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: [fg("fg1", F1)] });
  await R.empfangBestaetigen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "P-Bank-Mit"); await ruhe();
  const vorher = await hat(MA("F1"), "fg-empfang:fg1:M1");
  if (absage) await R.mitfahrtAbsagen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "krank", "P-Bank-Mit");
  else await R.empfangZurueckziehen("fg1", { maId: "M1", name: "P-Bank-Mit" }, "doch nicht", "P-Bank-Mit");
  await ruhe();
  return { vorher, nach: await hat(MA("F1"), "fg-empfang:fg1:M1") };
}
async function n9(zweiteFg) {
  const liste = [fg("fg1", F1), ...(zweiteFg ? [fg("fg2", { ...F1 }, [{ maId: "M2", name: "P-Bank-Mit2" }])] : [])];
  await sSet(FAHRGN_KEY, { fahrgemeinschaften: liste });
  await R.mitarbeiterEntfernt("F1", "Bank"); await ruhe();
  const id = `fg-fahrer-fehlt:F1:${TAG}`;
  const vorher = await hat(DISPO, id);
  await wechsel("fg1");
  const fgs = (await sGet(FAHRGN_KEY, {})).fahrgemeinschaften || [];
  return { vorher, nach: await hat(DISPO, id), feld: fgs.some((x) => "fahrerEntferntId" in x) };
}

describe("n°188 C · fg-retraits — la cloche tombe quand le fait est réglé (clé « an »)", () => {
  it("n°7 : nouveau conducteur → fg-ausfall tombe chez l'équipage", async () => {
    _readFromFuerBank({ [K]: AN });
    const r = await n7();
    expect(r.vorher).toBe(true);
    expect(r.m1, "passager").toBe(false); expect(r.f1, "ancien conducteur").toBe(false);
  });
  it("n°8 : Zusage retirée → « X kommt mit » tombe chez le conducteur", async () => {
    _readFromFuerBank({ [K]: AN });
    const r = await n8(false);
    expect(r.vorher).toBe(true); expect(r.nach).toBe(false);
  });
  it("n°8 : Absage après la Zusage → « X kommt mit » tombe", async () => {
    _readFromFuerBank({ [K]: AN });
    const r = await n8(true);
    expect(r.vorher).toBe(true); expect(r.nach).toBe(false);
  });
  it("n°9 : départ du conducteur, puis nouveau conducteur → « Fahrer fehlt » tombe", async () => {
    _readFromFuerBank({ [K]: AN });
    const r = await n9(false);
    expect(r.vorher).toBe(true); expect(r.nach).toBe(false);
  });
  it("n°9 contre-cas : une autre FG du même jour attend encore → « Fahrer fehlt » reste", async () => {
    _readFromFuerBank({ [K]: AN });
    const r = await n9(true);
    expect(r.vorher).toBe(true); expect(r.nach).toBe(true);
  });
});

describe("n°188 C · TÉMOINS — clé ÉTEINTE : rien ne tombe, aucun champ écrit (l'app d'hier)", () => {
  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`clé ${name}`, async () => {
      _readFromFuerBank(wert === undefined ? {} : { [K]: wert });
      const a = await n7(); expect(a.m1).toBe(true); expect(a.f1).toBe(true);
      for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
      const b = await n8(false); expect(b.nach).toBe(true);
      for (const k of Object.keys(MEM)) delete MEM[k]; _resetDemo();
      const c = await n9(false); expect(c.nach).toBe(true); expect(c.feld, "aucun champ fahrerEntferntId").toBe(false);
    });
});
