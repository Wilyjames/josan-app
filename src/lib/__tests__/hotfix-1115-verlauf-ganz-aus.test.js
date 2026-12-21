// ============================================================
//  HOTFIX 15.11.2026 · ordre du propriétaire : « Enlève la fonction de l'historique, enlève-la complètement ».
//  read_from["verlauf:ganz"] = "aus" : aucun aller au journal (écriture ni lecture). Clé absente : comme avant.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const KARTE = { v: {} };
const RPC = [];
vi.mock("../../supabase.js", () => ({ supabase: { rpc: (n) => { RPC.push(n); return Promise.resolve({ data: [], error: null }); } } }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()), readFromKarte: () => ({ ...KARTE.v }), konfigZuletzt: () => ({ ...KARTE.v }) }));

beforeEach(() => { RPC.length = 0; });

describe("HOTFIX 15.11 · le journal entier éteint par read_from[\"verlauf:ganz\"]", () => {
  it("le schalter : aus → éteint ; absent ou autre valeur → allumé", async () => {
    const { verlaufGanzAus } = await import("../verlaufGanzAus.js");
    KARTE.v = {}; expect(verlaufGanzAus()).toBe(false);
    KARTE.v = { "verlauf:ganz": "an" }; expect(verlaufGanzAus()).toBe(false);
    KARTE.v = { "verlauf:ganz": "aus" }; expect(verlaufGanzAus()).toBe(true);
  });

  it("éteint : la table du journal n'est ni écrite ni lue (0 aller)", async () => {
    KARTE.v = { "verlauf:ganz": "aus" };
    const t = await import("../verlaufTabelle.js");
    expect(await t.tabelleAnhaengen([{ aktion: "x", id: "e1", ts: "2026-11-15T00:00:00Z" }])).toEqual({ neu: 0, bereits: 0 });
    expect(await t.tabelleLesen({})).toEqual({ eintraege: [], abgeschnitten: false });
    expect(await t.tabelleGezielt({ aktionen: ["x"] })).toEqual({ eintraege: [], abgeschnitten: false });
    expect(await t.tabelleRichtigstellungen(["a"])).toEqual([]);
    expect(await t.tabelleZuRefs(["a"])).toEqual([]);
    const a = await import("../verlaufArchivTabelle.js");
    expect(await a.archivTageLesen({})).toEqual({ zeilen: [], abgeschnitten: false });
    expect(RPC).toEqual([]);
  });

  it("éteint : logEreignis rend son entrée sans rien envoyer ; les lectures rendent vide", async () => {
    KARTE.v = { "verlauf:ganz": "aus" };
    const v = await import("../verlauf.js");
    const e = await v.logEreignis({ aktion: "test", domaene: "plan", ref: "r1" });
    expect(e.aktion).toBe("test");
    expect(await v.verlaufListe()).toEqual([]);
    expect(await v.verlaufArchiv()).toEqual([]);
    expect(await v.verlaufListeGezielt({ aktionen: ["test"] })).toEqual([]);
    expect(await v.richtigstellungenMitArchiv({ weekTag: "w", bi: 0, tag: 0 })).toEqual([]);
    expect(RPC).toEqual([]);
  });

  it("allumé (clé absente) : la table est bien appelée, comme avant", async () => {
    KARTE.v = {};
    const t = await import("../verlaufTabelle.js");
    await t.tabelleZuRefs(["a"]);
    expect(RPC).toContain("verlauf_zu_refs");
  });
});
