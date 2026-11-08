// KOMM-DESIGN-9 · B5 « Markierte Nachrichten » : le client contre le contrat MARKIERT de B.ks2 (270200 / 270400).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { MARKIERT } from "../../../__tests__/team-dispo-server-k7/_vertrag.js";

const rpc = vi.fn(async () => []);
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: (...a) => rpc(...a).then((data) => ({ data, error: null })) } }));
let welt = null;
vi.mock("../../../lib/demo/kommWelt.js", () => ({ kommWelt: () => welt }));

const { markiertServer, markiertZeile, MARKIERT_QUELLEN, _demoVergessen } = await import("../komm/markiert.js");

beforeEach(() => { rpc.mockClear(); welt = null; _demoVergessen(); });

describe("B5 · markiertServer", () => {
  it("contrat : mêmes RPC et mêmes sources que _vertrag.js MARKIERT", () => {
    expect([...MARKIERT_QUELLEN].sort()).toEqual([...MARKIERT.QUELLEN].sort());
    const src = readFileSync("src/modules/dispoteam/komm/markiert.js", "utf8");
    for (const r of MARKIERT.RPC) expect(src).toContain('"' + r.split("(")[0] + '"');
  });
  it("Nur-Ansicht : rien n'est lu ni écrit, aucun appel serveur", async () => {
    expect(await markiertServer.lesen({ nurLesen: true })).toBe(null);
    expect(await markiertServer.markieren("alle", "x", null, { nurLesen: true })).toBe(null);
    expect(await markiertServer.entmarkieren("alle", "x", { nurLesen: true })).toBe(null);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("serveur : les RPC et leurs arguments", async () => {
    await markiertServer.lesen({});
    await markiertServer.markieren("gruppe", "m1", null, {});
    await markiertServer.entmarkieren("dm", "m2", {});
    expect(rpc.mock.calls).toEqual([["team_markierte_lesen", {}], ["team_nachricht_markieren", { p_quelle: "gruppe", p_id: "m1" }], ["team_nachricht_entmarkieren", { p_quelle: "dm", p_id: "m2" }]]);
  });
  it("source inconnue : refus avant tout appel", async () => {
    await expect(markiertServer.markieren("kv", "m1", null, {})).rejects.toThrow();
    expect(rpc).not.toHaveBeenCalled();
  });
  it("démo (monde komm) : la liste du seed, gestes en mémoire, AUCUN appel serveur", async () => {
    welt = { markierte: [{ quelle: "alle", id: "a2", am: "2026-11-10T07:05:00Z", verfuegbar: true, nachricht: { wer: "MA-1", ts: "2026-11-10T07:00:00Z", text: "Helm", ort: null } }] };
    expect((await markiertServer.lesen({})).map((z) => z.id)).toEqual(["a2"]);
    await markiertServer.markieren("gruppe", "g1", { wer: "Du", ts: "2026-11-11T08:00:00Z", text: "x", ort: { gruppe: "u", name: "U" } }, {});
    expect((await markiertServer.lesen({})).map((z) => z.id)).toEqual(["g1", "a2"]);
    await markiertServer.entmarkieren("alle", "a2", {});
    expect((await markiertServer.lesen({})).map((z) => z.id)).toEqual(["g1"]);
    expect(rpc).not.toHaveBeenCalled();
  });
  it("ligne : « wer · Ort · Zeit », et un message retiré le dit", () => {
    const z = { quelle: "gruppe", id: "g1", verfuegbar: true, nachricht: { wer: "Du", ts: "t", text: "Hallo", ort: { gruppe: "u", name: "Unterweisung" } } };
    expect(markiertZeile(z, () => "16:05")).toMatchObject({ kopf: "Du · Unterweisung · 16:05", text: "Hallo", weg: false });
    expect(markiertZeile({ quelle: "alle", id: "a", verfuegbar: false, nachricht: null })).toMatchObject({ kopf: "Alle Mitarbeiter", weg: true, text: "Nachricht nicht mehr verfügbar" });
  });
  it("Einstellungen : « Markierte Nachrichten » n'est plus un contrôle mort, et la liste suit nurLesen (défaut : rien lu)", () => {
    const src = readFileSync("src/modules/dispoteam/komm/KommRubriken.jsx", "utf8");
    expect(src).not.toMatch(/disabled title=\{tt\("Bald verfügbar"\)\}><Ic n="star" \/>/);
    expect(src).toMatch(/nurLesen = true, toast = null \}\) \{\n {2}const \[markiert, setMarkiert\]/);
  });
});
