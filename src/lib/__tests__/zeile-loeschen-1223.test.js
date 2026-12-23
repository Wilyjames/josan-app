// ============================================================
//  23.12 — l'Einsatzleitung efface UNE LIGNE du Wochenplan.
//  Avant : l'app demandait au serveur un effacement réservé à la direction. Le serveur refusait, mais les
//  pièces du compte rendu (Durchführung) de la ligne et ses chats étaient déjà effacés, les chats des Kästen
//  suivants déjà décalés d'un rang ; la ligne, elle, restait. (Photos, LN, factures : archivées, pas touchées.)
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";

const log = vi.hoisted(() => []);
vi.mock("../storage.js", async (orig) => {
  const echt = await orig();
  return { ...echt, sSet: async (key, val, ...rest) => { log.push("sSet:" + key); return echt.sSet(key, val, ...rest); } };
});
// Le serveur d'aujourd'hui : `config.write` (direction) garde le passage d'effacement et la levée d'une marque.
vi.mock("../../supabase.js", () => ({ supabase: {
  rpc: async (nom) => {
    log.push("rpc:" + nom);
    if (/^baustellen_loeschlauf|^baustelle_tabellen_loeschen|^divergenz_quelle/.test(nom)) return { data: null, error: { code: "42501", message: "Diese Rolle darf keinen Loeschlauf oeffnen" } };
    if (nom === "baustelle_lohnmonate_gesperrt") return { data: [], error: null };
    if (nom === "app_state_probe") return { data: "ok", error: null };
    return { data: null, error: null };
  },
  from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null }) }) }) }),
} }));

const { MEM, sGet, sSet, setDemo, setGlobalDemo } = await import("../storage.js");
const { baustellenLoeschplan, baustelleSidecarsLoeschen } = await import("../baustelleCascade.js");
const { setVerlaufAkteur } = await import("../verlauf.js");

const W = "05.10-11.10.26";
const block = (titel) => ({ addr: "", rechnr: "", titles: [titel, "", "", "", "", "", ""], pers: [], mat: [],
  days: Array.from({ length: 7 }, (_, d) => ({ uhrzeit: d ? "" : "07:00-15:00", kunde: "", ln: "", re: "", status: "" })) });
const CHAT = (bi) => `b_05-10-11-10-26_b${bi}`;
const wochen = () => [{ tag: W, monday: "2026-10-05T00:00:00.000Z", blocks: [block("Bank A"), block("Bank B"), block("Bank C")] }];

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(false); setGlobalDemo(false);
  setVerlaufAkteur({ name: "Bank", drole: "einsatzleiter" });
  await sSet("state:baustellenfotos", { [`${W}|1`]: [{ id: "p1", fileId: "f-b" }], [`${W}|2`]: [{ id: "p2", fileId: "f-c" }] });
  await sSet("state:durchfuehrung", { [`${W}_anna`]: { schichten: { "b1:t0:p0": { fileId: "f-durch" } } } });
  await sSet("file:f-durch", "INHALT");
  await sSet("state:chatindex", [CHAT(1), CHAT(2)]);
  await sSet("chat:konv:" + CHAT(1), [{ t: "Bank B" }]); await sSet("chat:konv:" + CHAT(2), [{ t: "Bank C" }]);
  await sSet("app:stammdaten", { baustellenAdr: { "Bank B": "Musterweg 1" } });
  log.length = 0;
});

describe("eine Zeile löschen als Einsatzleitung", () => {
  it("geht durch: die Zeile ist weg, das Foto des Nachbarn bleibt bei ihm", async () => {
    const plan = baustellenLoeschplan(wochen(), { weekTag: W, bi: 1, bis: [1] });
    const erg = await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "einsatzleiter" }).then((r) => r, async (e) => {
      const lage = { datei: await sGet("file:f-durch", null), chatB: await sGet("chat:konv:" + CHAT(1), null), chatC: await sGet("chat:konv:" + CHAT(2), null) };
      throw new Error(`Nein vom Server, aber schon geändert: ${JSON.stringify(lage)} — ${e.message}`);
    });
    expect(erg.kaesten).toBe(1);
    expect(await sGet("state:baustellenfotos", {})).toEqual({ [`${W}|1`]: [{ id: "p2", fileId: "f-c" }] });
    expect(await sGet("chat:konv:" + CHAT(1), null)).toEqual([{ t: "Bank C" }]);
    expect(await sGet("state:chatindex", [])).toEqual([CHAT(1)]);
    expect(log).not.toContain("sSet:file:f-c");
  });
  it("fragt den Server nicht nach dem Löschlauf der Leitung und lässt die Adressen in Ruhe", async () => {
    const plan = baustellenLoeschplan(wochen(), { weekTag: W, bi: 1, bis: [1] });
    await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "einsatzleiter" }).catch(() => {});
    expect(log.filter((x) => /loeschlauf|tabellen_loeschen/.test(x))).toEqual([]);
    expect(log).not.toContain("sSet:app:stammdaten");
  });
  it("eine ganze Baustelle bleibt der Leitung vorbehalten: Nein, bevor etwas gelöscht ist", async () => {
    const plan = baustellenLoeschplan(wochen(), { baustellen: ["Bank B"] });
    const e = await baustelleSidecarsLoeschen(plan, { wer: "Bank", drole: "einsatzleiter" }).then(() => null, (x) => x);
    expect(e && e.verweigert).toBe(true);
    expect(log.filter((x) => x.startsWith("sSet:file:") || x === "sSet:state:baustellenfotos")).toEqual([]);
  });
});
