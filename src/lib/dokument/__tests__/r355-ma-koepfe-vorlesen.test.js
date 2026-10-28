// ============================================================
//  R3.5.5 · EXT-27 · H6b (28.10.2026) — DIE KÖPFE DES MA-KATALOGS KOMMEN MIT DEM PROFIL.
//  Gemessen (scripts/r355/boot-zeit.mjs, mitarbeiter/390, nach H1–H4/H6) :
//  nach dem Menü erst der Chunk maKatalog, dann `dokumente_wahlkoepfe_lesen`
//  (4722–5056 ms), DANN `dokumente_ketten_lesen` (5142–5427) — bedienbar
//  5542. Die Köpfe brauchen kein Argument : sie können mit dem Profil laufen.
//   ① kopfVorlesen fragt die Köpfe EINMAL ; der erste maDokumenteLesen nimmt
//     sie (kein zweiter Aufruf) ;
//   ② nur einmal : der nächste Lesevorgang fragt wieder frisch ;
//   ③ älter als 15 s : verworfen, frisch gelesen ;
//   ④ Demo / kein Team-Modus : kein Vorlesen ;
//   ⑤ maStartVorladen stößt es für den Mitarbeiter an.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const storage = await import("../../storage.js");
const { maDokumenteLesen, kopfVorlesen, _maKatalogVergessen } = await import("../maKatalog.js");
const DATA = { weeks: [], stammdaten: { mitarbeiter: [] } };
const koepfe = () => vi.fn(async (name) => (name === "dokumente_wahlkoepfe_lesen" ? { data: { liste: [], version: 1 }, error: null } : { data: { liste: [] }, error: null }));

let team;
const teamAn = () => { storage.setDemo(false); team = vi.spyOn(storage, "istTeamModus").mockReturnValue(true); };
afterEach(() => { if (team) team.mockRestore(); team = null; storage.setDemo(true); vi.useRealTimers(); _maKatalogVergessen(); });

describe("R3.5.5 · H6b : Köpfe mit dem Profil", () => {
  it("① einmal vorgelesen, vom ersten Lesen genommen", async () => {
    teamAn(); _maKatalogVergessen();
    const vor = koepfe(); const spaeter = koepfe();
    expect(kopfVorlesen({ rpc: vor })).toBe(true);
    expect(await maDokumenteLesen({ data: DATA, person: { name: "X" }, rpc: spaeter })).toEqual([]);
    expect(vor).toHaveBeenCalledTimes(1);
    expect(spaeter).not.toHaveBeenCalled();
  });
  it("② nur einmal : danach frisch", async () => {
    teamAn(); _maKatalogVergessen();
    kopfVorlesen({ rpc: koepfe() });
    await maDokumenteLesen({ data: DATA, person: { name: "X" }, rpc: koepfe() });
    const zwei = koepfe();
    await maDokumenteLesen({ data: DATA, person: { name: "X" }, rpc: zwei });
    expect(zwei).toHaveBeenCalledWith("dokumente_wahlkoepfe_lesen");
  });
  it("③ älter als 15 s : verworfen", async () => {
    teamAn(); _maKatalogVergessen();
    vi.useFakeTimers(); vi.setSystemTime(new Date("2026-10-28T20:00:00Z"));
    kopfVorlesen({ rpc: koepfe() });
    vi.setSystemTime(new Date("2026-10-28T20:00:16Z"));
    const frisch = koepfe();
    await maDokumenteLesen({ data: DATA, person: { name: "X" }, rpc: frisch });
    expect(frisch).toHaveBeenCalledWith("dokumente_wahlkoepfe_lesen");
  });
  it("④ Demo : kein Vorlesen", () => {
    storage.setDemo(true); _maKatalogVergessen();
    const r = koepfe();
    expect(kopfVorlesen({ rpc: r })).toBe(false);
    expect(r).not.toHaveBeenCalled();
  });
  it("⑤ maStartVorladen stößt es an", () => {
    const SRC = fs.readFileSync(path.join(process.cwd(), "src/lib/maStartVorladen.js"), "utf8");
    expect(SRC).toMatch(/import\("\.\/dokument\/maKatalog\.js"\)\.then\(\(m\) => m\.kopfVorlesen\(\)\)/);
  });
});
