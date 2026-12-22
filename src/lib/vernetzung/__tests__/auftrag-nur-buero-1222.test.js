// fix:auftrag_nur_buero_1222 — hors bureau, aucun ordre n'est demandé au serveur. DONNÉES INVENTÉES, aucun réseau.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
const rpc = vi.fn(async () => ({ data: [], error: null }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a) } }));
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { akteurLeserSetzen, verlaufAkteur } from "../../akteurKarte.js";
import { AUFTRAG_BUERO_SCHALTER } from "../bueroTor1222.js";
import { AUFTRAG_PORTEN } from "../ausfuehren.js";
import { laufTaktKarte, TAKT_SCHALTER, _bancTaktLeeren } from "../laufTakt1221.js";
import "../leserRpc.js";

const an = () => schalterLeserSetzen(() => ({ [AUFTRAG_BUERO_SCHALTER]: "an" })), wer = (a) => akteurLeserSetzen(() => a);
const takt = () => { const lauf = vi.fn(async () => ({})); return [lauf, laufTaktKarte({ [TAKT_SCHALTER]: "an" }, { umgebung: {}, jetzt: 1e12, laden: async () => [{ wirkungLaden: async () => [], vernetzungLauf: lauf }, {}] })]; };
beforeEach(() => { rpc.mockClear(); _bancTaktLeeren(); });
afterEach(() => { schalterLeserSetzen(null); akteurLeserSetzen(null); });

describe("fix:auftrag_nur_buero_1222", () => {
  it("AN, Mitarbeiter : ni ordre, ni lecture, ni passage", async () => {
    an(); wer({ rolle: "mitarbeiter" }); expect(verlaufAkteur()).toBeTruthy();
    expect(await AUFTRAG_PORTEN.anlegen({})).toEqual({ fehler: true, code: "FREIGABE" }); expect(await AUFTRAG_PORTEN.lesen()).toEqual({ fehler: true, code: "FREIGABE" });
    expect(takt()[1]).toBe(null); expect(rpc).not.toHaveBeenCalled();
  });
  it("AN, bureau : comme hier", async () => {
    an(); wer({ rolle: "disposition", drole: "einsatzleiter" }); await AUFTRAG_PORTEN.anlegen({}); await AUFTRAG_PORTEN.lesen(); expect(rpc.mock.calls.map((c) => c[0])).toEqual(["zwilling_auftrag_anlegen", "zwilling_auftraege_lesen"]);
    const [lauf, p] = takt(); await p; expect(lauf).toHaveBeenCalledTimes(1);
  });
  it("AN, compte pas encore connu : le passage attend et ne perd pas son tour ; un geste laisse juger le serveur", async () => {
    an(); expect(takt()[1]).toBe(null); await AUFTRAG_PORTEN.anlegen({}); expect(rpc).toHaveBeenCalledTimes(1);
    wer({ drole: "chefin" }); const [lauf, p] = takt(); await p; expect(lauf).toHaveBeenCalledTimes(1);
  });
  it("AUS : l'appel d'hier, même pour un Mitarbeiter", async () => {
    schalterLeserSetzen(() => ({})); wer({ rolle: "mitarbeiter" }); await AUFTRAG_PORTEN.anlegen({}); expect(rpc).toHaveBeenCalledTimes(1); const [lauf, p] = takt(); await p; expect(lauf).toHaveBeenCalledTimes(1);
  });
});
