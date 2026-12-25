// Zurückgeben und wieder zurück, durch die echten Türen (JUMEAU-3, 25.12.2026) : wer ihn geschickt hat, bekommt den Grund wirklich ; « Rückgängig » lässt nichts übrig. Erfundene Daten.
import { beforeEach, describe, expect, it, vi } from "vitest";
const { M } = vi.hoisted(() => ({ M: { kv: {}, glocken: [] } }));
vi.mock("../../../lib/storage.js", async (orig) => { const klon = (x) => (x == null ? x : structuredClone(x)); return { ...(await orig()), dualSchreiben: () => false, frischGelesen: () => true, sGet: async (k, d) => klon(k in M.kv ? M.kv[k] : d), sSet: async (k, v) => { M.kv[k] = klon(v); return true; }, seriellesRepository: (_k, roh) => roh }; });
vi.mock("../../../lib/verlauf.js", async (orig) => ({ ...(await orig()), logEreignis: async () => {} }));
vi.mock("../../notifications/repository.js", async (orig) => ({ ...(await orig()), notificationsRepository: { sende: async (n) => { M.glocken.push(["da", n.an, n.id, n.text]); }, zurueckziehenAlle: async (l) => { for (const id of l) M.glocken.push(["weg", id]); } } }));
vi.mock("../../../data/repositories/planung.js", () => ({ planungRepository: { readWeek: async () => null } }));
const { lnpTueren } = await import("../../assistent/voll1224/lnPruefen.js"), { dokumentRueckweg } = await import("../../../lib/dokument/rueckweg1224.js"), { D_ZUORDNUNG, entscheidungEintrag, neuesDokument, normDokument } = await import("../../../lib/dokument/objekt.js");

const K = "21.12-27.12.26|0|1", REC = { st: "hochgeladen", ts: "2026-12-22T16:00:00Z", fileId: "f1", wer: "Max Muster", quelle: "sakra" }, P = { key: K, st: REC.st, ts: REC.ts, fileId: "f1", titel: "Hanau", iso: "2026-12-22", weekTag: "21.12-27.12.26", bi: 0, d: 1 };
beforeEach(() => { M.glocken = []; M.kv = { "state:ln": { [K]: REC }, "app:stammdaten": { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Eva Doppelt" }, { id: "m3", name: "Eva Doppelt" }] } }; });
describe("Leistungsnachweis zurückgeben", () => {
  it("der Grund geht an den, der ihn geschickt hat ; Rückgängig stellt den Nachweis genau wieder her und sagt es ihm", async () => {
    const T = lnpTueren(), r = await T.lnZurueckgeben({ posten: [P], grundId: "unterschrift_fehlt", note: "", von: "Lena" }); expect(r.ok).toBe(true); expect(M.kv["state:ln"][K].st).toBe("abgelehnt"); expect(M.glocken.some((g) => g[0] === "da" && g[1] === "ma:m1" && g[2] === `ln-abgelehnt:${K}`)).toBe(true);
    M.glocken = []; expect(await T.lnRueckgabeZurueck({ ergebnis: r, von: "Lena" })).toMatchObject({ ok: true }); expect(M.kv["state:ln"][K]).toEqual(REC); expect(M.glocken).toContainEqual(["weg", `ln-abgelehnt:${K}`]); expect(M.glocken.some((g) => g[0] === "da" && g[1] === "ma:m1")).toBe(true);
  });
  it("schickt er inzwischen einen neuen, bleibt der ; zweimal zurück geht nicht", async () => {
    const T = lnpTueren(), r = await T.lnZurueckgeben({ posten: [P], grundId: "unleserlich", note: "", von: "Lena" }); M.kv["state:ln"][K] = { ...REC, fileId: "f2" }; expect((await T.lnRueckgabeZurueck({ ergebnis: r, von: "Lena" })).ok).toBe(false); expect(M.kv["state:ln"][K].fileId).toBe("f2");
  });
  it("zwei Personen mit demselben Namen : niemand wird geraten, und es wird gesagt", async () => {
    M.kv["state:ln"][K] = { ...REC, wer: "Eva Doppelt" }; const r = await lnpTueren().lnZurueckgeben({ posten: [P], grundId: "unleserlich", note: "", von: "Lena" }); expect(r.hinweis).toContain("keine Nachricht"); expect(M.glocken.some((g) => String(g[1]).startsWith("ma:"))).toBe(false);
  });
});
it("die Zuordnung eines Blattes geht zurück, auch auf « leer » ; nach einer anderen Änderung nicht mehr", async () => {
  const am = "2026-12-25T08:00:00.000Z", d = normDokument({ ...neuesDokument({ vorlage: "LNW-FWD" }), id: "b1", version: 1, zustand: "Entwurf", erstelltAm: "2026-12-24T08:00:00.000Z" }); const z = { ...d, baustelle: "KW|1", zeitraum: { von: "2026-12-21", bis: "2026-12-22" }, geaendertAm: am, entscheidungen: [entscheidungEintrag({ art: D_ZUORDNUNG, am, von: "Lena", version: 1, vorher: { baustelle: null, zeitraum: null, sids: null, kunde: null, vorlage: d.vorlage }, nachher: { baustelle: "KW|1" } })] };
  M.kv["state:dokumente"] = [{ ...z, geaendertAm: "2026-12-25T09:00:00.000Z" }]; await expect(dokumentRueckweg.zuordnungZuruecknehmen({ id: "b1", am, akteur: "Lena", grund: "x" })).rejects.toThrow();
  M.kv["state:dokumente"] = [z]; await dokumentRueckweg.zuordnungZuruecknehmen({ id: "b1", am, akteur: "Lena", grund: "Irrtum" }); const n = M.kv["state:dokumente"][0]; expect([n.baustelle, n.zeitraum]).toEqual([null, null]); expect(n.entscheidungen).toHaveLength(2);
});
