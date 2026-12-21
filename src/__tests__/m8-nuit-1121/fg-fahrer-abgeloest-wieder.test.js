// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188 b) — FAHRGEMEINSCHAFT · « du fährst nicht mehr » RESTAIT LUE AU SECOND REMPLACEMENT.
//
//  fahrerWechseln prévient l'ANCIEN conducteur par une cloche à id FIXE (fg-fahrer-abgeloest:<fg>:<ancien>) dont le
//  texte ne dit que la Fahrt et le nouveau conducteur. A conduit, B le remplace (A lit la cloche), la Disposition
//  remet A (« Neuer Fahrer — du fährst », autre cloche), puis B le remplace de nouveau : la cloche repart mot pour
//  mot, `sende` la garde telle quelle, LUE — le dernier avis non lu de A dit qu'il conduit.
//  Même famille que fg-empfang / fg-ausfall (n°84) : un champ de plus, l'instant du fait. Backend KV réel.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo, sSet } from "../../lib/storage.js";
import { fahrgemeinschaftenRepository, FAHRGN_KEY, _fgGlockenRuhe } from "../../modules/fahrgemeinschaft/repository.js";
import { _kvBackend, _resetDemo } from "../../modules/notifications/repository.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";

const A = { art: "ma", id: "F1", name: "P-Bank-Fahrer" };
const WELT = () => ({ fahrgemeinschaften: [{ id: "fg1", datum: "2026-11-25", status: "Bestätigt", baustelle: "BS-Nord", fahrzeugId: "privat",
  fahrer: { maId: "F1", name: "P-Bank-Fahrer" }, mitfahrer: [{ maId: "M1", name: "P-Bank-Mit" }] }] });
const ID = "fg-fahrer-abgeloest:fg1:F1";
const glocke = async () => (await _kvBackend.list(A)).find((n) => n.id === ID) || null;
const pause = () => new Promise((r) => { setTimeout(r, 5); });
const wechsel = async (id, name) => { await fahrgemeinschaftenRepository.fahrerWechseln("fg1", { fahrerId: id, fahrerName: name }, "Dienstplan", "Dispo-Bank"); await _fgGlockenRuhe(); };

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Dispo-Bank", rolle: "disposition", drole: "einsatzleiter" });
  await sSet(FAHRGN_KEY, WELT());
});

describe("NUIT 21.11 · Fahrgemeinschaft — « du fährst nicht mehr » (fg-fahrer-abgeloest) re-sonne au second remplacement", () => {
  it("témoin : le premier remplacement sonne chez l'ancien conducteur", async () => {
    await wechsel("B2", "P-Bank-Zwei");
    const g = await glocke();
    expect(g.titel).toBe("Fahrgemeinschaft: du fährst nicht mehr"); expect(g.text).toContain("neuer Fahrer: P-Bank-Zwei");
    expect(g.gelesen_am).toBeFalsy();
  });
  it("remplacé, remis au volant, remplacé de nouveau par le même homme : la cloche est de nouveau NON LUE", async () => {
    await wechsel("B2", "P-Bank-Zwei");
    await _kvBackend.markGelesen(A, ID); await pause();
    expect((await glocke()).gelesen_am).toBeTruthy();
    await wechsel("F1", "P-Bank-Fahrer"); await pause();
    await wechsel("B2", "P-Bank-Zwei");
    const g = await glocke();
    expect(g.titel).toBe("Fahrgemeinschaft: du fährst nicht mehr");
    expect(g.gelesen_am, "le second remplacement est un second fait").toBeFalsy();
    expect(typeof g.seit).toBe("string");
  });
});
