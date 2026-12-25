// Z4 · 25.12.2026 — DIE SAMMEL-FREIGABE BEI LANGSAMEM NETZ : ein Gang für den Monat und die Prüfungen, dann EIN Schreiben. Dieselben Sperren, dieselbe Spur, und sie wartet nie auf sich selbst.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const KEY = "state:lohnfreigabe", ruhe = (ms) => new Promise((r) => setTimeout(r, ms));
let netz, spur, lager;
vi.mock("../../../supabase.js", () => ({ supabase: null, hasSupabase: false, supabaseConfigured: false }));
beforeEach(() => {
  vi.resetModules(); spur = []; lager = { [KEY]: "{}" };
  globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
  netz = 40; globalThis.window = { storage: {
    async get(k) { spur.push(["lesen", k, Date.now()]); await ruhe(netz); return lager[k] == null ? null : { value: lager[k] }; },
    async set(k, v) { spur.push(["schreiben", k, Date.now()]); await ruhe(netz); lager[k] = v; return { ok: true }; } }, addEventListener() {}, removeEventListener() {}, localStorage: globalThis.localStorage };
});
afterEach(() => { delete globalThis.window; delete globalThis.localStorage; });
const P = [{ name: "Probe Eins", mitarbeiterId: "p1" }, { name: "Probe Zwei", mitarbeiterId: "p2" }], sd = { mitarbeiter: [{ id: "p1", name: "Probe Eins" }, { id: "p2", name: "Probe Zwei" }] };
const holen = async () => (await import("../sammelfreigabe.js")).lohnSammelRepository;
const args = { akteur: "Übung", drole: "lohn" }, monat = async () => { await ruhe(netz * 2); return { monat: "2026-11", kandidaten: P, nur: ["p1", "p2"], stammdaten: sd, lohnRes: null }; };

describe("Sammel-Freigabe in einem Gang", () => {
  it("liest ihre Prüfungen, während der Monat noch geladen wird, und schreibt die Karte einmal", async () => {
    const repo = await holen(), alle = [KEY, "state:monatsabschluss", "state:lohnklaerung"], da = () => alle.filter((k) => spur.some((x) => x[0] === "lesen" && x[1] === k)); let vorher = [];
    // `laden` ist erst fertig, wenn die Prüfungen gelesen sind : gingen sie erst danach hinaus, käme nach fünf Sekunden das Nein
    const r = await repo.sammelFreigeben({ ...args, laden: async () => { for (let i = 0; i < 500 && da().length < 3; i += 1) await ruhe(10); vorher = da(); return monat(); } });
    expect(vorher).toEqual(alle); expect(r.freigegeben.map((x) => x.mitarbeiterId)).toEqual(["p1", "p2"]);
    expect(spur.filter((x) => x[0] === "schreiben" && x[1] === KEY)).toHaveLength(1);
  }, 60000);
  it("ein geschlossener Monat, den `laden` erst nennt, bleibt zu", async () => {
    lager["state:monatsabschluss"] = JSON.stringify({ "2026-11": { status: "geschlossen" } });
    await expect((await holen()).sammelFreigeben({ ...args, laden: monat })).rejects.toThrow(/geschlossen/u); expect(spur.some((x) => x[0] === "schreiben" && x[1] === KEY)).toBe(false);
  });
  it("sagt `laden` nein, wird nichts geschrieben", async () => {
    const r = await (await holen()).sammelFreigeben({ ...args, laden: async () => ({ abbruch: { ok: false } }) }); expect(r).toEqual({ abbruch: { ok: false } }); expect(spur.some((x) => x[0] === "schreiben")).toBe(false);
  });
  it("fällt `laden`, sagt es die Tür, und die nächste Freigabe geht", async () => {
    const repo = await holen(); await expect(repo.sammelFreigeben({ ...args, laden: async () => { throw new Error("weg"); } })).rejects.toThrow("weg");
    expect((await repo.sammelFreigeben({ ...args, laden: monat })).freigegeben).toHaveLength(2);
  });
  it("der Monat, IN der Schlange gelesen, wartet nicht auf sich selbst", async () => {
    const { lohnKetteLesen } = await import("../kette1223/lesen.js"); netz = 2;
    const lauf = (await holen()).sammelFreigeben({ ...args, laden: async () => { const D = await lohnKetteLesen({ monat: "2026-11", profil: "lohn", heute: "2026-12-10" }); return { abbruch: { darf: D.darf } }; } });
    expect(await Promise.race([lauf, ruhe(20000).then(() => "steht still")])).toEqual({ abbruch: { darf: true } });
  }, 30000);
  it("die Wochen gehen mit dem Index hinaus, und es gilt der Index von jetzt", async () => {
    const { wochenFrisch } = await import("../kette1223/lesen.js"); let index = ["A", "B"], stand = 1; const rufe = [];
    const q = { planungRepository: { listWeeks: async () => { rufe.push("index"); await ruhe(20); rufe.push("index da"); return index; } }, wochenLesen: async (t) => { rufe.push(t.join()); return t.map((x) => ({ tag: x, stand })); } };
    expect((await wochenFrisch(q)).map((w) => w.tag)).toEqual(["A", "B"]); expect(rufe).toEqual(["index", "index da", "A,B"]);
    rufe.length = 0; index = ["B", "C"]; stand = 2;   // eine Woche weg, eine neu, beide frisch
    expect(await wochenFrisch(q)).toEqual([{ tag: "B", stand: 2 }, { tag: "C", stand: 2 }]); expect(rufe).toEqual(["A,B", "index", "index da", "C"]);
    rufe.length = 0; const wieder = q.wochenLesen; let erst = true; q.wochenLesen = async (t) => { if (erst) { erst = false; throw new Error("Netz"); } return wieder(t); };
    expect((await wochenFrisch(q)).map((w) => w.tag)).toEqual(["B", "C"]);   // fällt das Vorab-Lesen, wird ganz normal gelesen
  });
  it("Rückgängig : alle in einem Schreiben, je Person ihre Spur ; wer seither neu freigegeben ist, bleibt", async () => {
    const r = await (await holen()).sammelFreigeben({ ...args, laden: monat }), { lohnRepository } = await import("../repository.js"); spur.length = 0;
    const liste = r.freigegeben.map((x) => ({ mitarbeiterId: x.mitarbeiterId, ts: x.freigabeTs })); liste[1].ts = "andere"; const p = { monat: "2026-11", grund: "Probe", ...args };
    expect(await lohnRepository.freigabenZuruecknehmen({ ...p, liste })).toMatchObject({ recs: [{ mitarbeiterId: "p1", freigabeZurueckGrund: "Probe" }], nicht: ["p2"] });
    expect(spur.filter((x) => x[0] === "schreiben" && x[1] === KEY)).toHaveLength(1); const k = JSON.parse(lager[KEY]); expect([k["2026-11|p1"].status, k["2026-11|p2"].status]).toEqual(["zurückgenommen", "freigegeben"]);
    await expect(lohnRepository.freigabenZuruecknehmen({ ...p, grund: " ", liste })).rejects.toThrow(/Grund/u); await expect(lohnRepository.freigabenZuruecknehmen({ ...p, drole: "fahrer", liste })).rejects.toThrow();
    lager["state:monatsabschluss"] = JSON.stringify({ "2026-11": { status: "geschlossen" } }); await expect(lohnRepository.freigabenZuruecknehmen({ ...p, liste })).rejects.toThrow(/geschlossen/u);
  });
});
