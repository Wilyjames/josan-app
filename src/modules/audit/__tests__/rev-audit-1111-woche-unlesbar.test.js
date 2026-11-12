// ============================================================
//  11.11.2026 · REV-AUDIT 7 — TRANCHÉ (délégation de le propriétaire) : une semaine
//  du plan dont la lecture tombe ne disparaît plus en silence.
//  `mappeQuellenLaden` écartait la semaine illisible (`out.filter(Boolean)`) :
//  ses jours n'existaient plus, et la chaîne pouvait dire « vorhanden » sur la
//  moitié lue. Maintenant la semaine manquante se compte (`wochenFehlend`), et
//  aucun maillon n'est déclaré « vorhanden » ; un « fehlt » mesuré reste vrai.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { MAILLON_STAND } from "../../../lib/audit/auditMappe.js";

const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leerTag = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const leerPers = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const WOCHE = { tag: "KW45", monday: new Date(2026, 10, 2), blocks: [
  { addr: "", rechnr: "", titles: ["", "LESE-BAU", "", "", "", "", ""],
    days: [leerTag, { ...leerTag, uhrzeit: "07:00-15:00", kunde: "Test" }, ...Array(5).fill(leerTag)],
    pers: [{ perDay: [leerPers, { ...leerPers, funktion: "100 SI", gemeldet: "Andrei" }, ...Array(5).fill(leerPers)] }],
    mat: [] },
] };
const IN_ORDNUNG = {
  "state:ln": { "KW45|0|1": { st: "geprueft" } },
  "state:elkontrolle": { "KW45|0|1": { status: "bestaetigt" } },
};

async function lader(lesen) {
  vi.resetModules();
  vi.doMock("../../../data/repositories/planung.js", () => ({ planungRepository: {
    listWeeks: async () => ["KW44", "KW45"], readWeek: lesen } }));
  vi.doMock("../../../lib/storage.js", async (orig) => ({ ...(await orig()),
    sGet: async (k, d) => (k in IN_ORDNUNG ? IN_ORDNUNG[k] : d), frischGelesen: () => true }));
  vi.doMock("../../../lib/dokument/listenLeser.js", () => ({ dokumenteListeAbfrage: () => ({ queryFn: async () => [] }) }));
  const m = await import("../mappeQuellen.js");
  return { q: await m.mappeQuellenLaden(), wochenBefunde: m.wochenBefunde };
}
afterEach(() => {
  vi.doUnmock("../../../data/repositories/planung.js"); vi.doUnmock("../../../lib/storage.js");
  vi.doUnmock("../../../lib/dokument/listenLeser.js"); vi.resetModules();
});
const mess = (wb, q) => wb({ aNummer: "LESE-BAU", stichtag: "2026-11-05", jetzt: new Date(2026, 10, 5, 12), ...q });

describe("REV-AUDIT 7 · une semaine illisible ne fait pas un « vorhanden »", () => {
  it("toutes les semaines lues : la chaîne en ordre dit « vorhanden »", async () => {
    const { q, wochenBefunde } = await lader(async (t) => (t === "KW45" ? WOCHE : { ...WOCHE, tag: "KW44", monday: new Date(2026, 9, 26), blocks: [] }));
    expect(q.wochenFehlend).toBe(0);
    const b = mess(wochenBefunde, q);
    expect([b.leistungsnachweis, b.kontrolle]).toEqual([MAILLON_STAND.DA, MAILLON_STAND.DA]);
  }, 60000);

  it("KW44 tombe (exception) : comptée, et rien n'est déclaré « vorhanden »", async () => {
    const { q, wochenBefunde } = await lader(async (t) => { if (t === "KW44") throw new Error("Netz"); return WOCHE; });
    expect(q.wochenFehlend).toBe(1);
    expect(q.weeks).toHaveLength(1);
    const b = mess(wochenBefunde, q);
    expect([b.leistungsnachweis, b.kontrolle, b.leistungsnachweis_hinweis]).toEqual([undefined, undefined, undefined]);
    expect(b.besetzung, "un manque mesuré reste vrai").toBe(MAILLON_STAND.FEHLT);
  }, 60000);

  it("KW44 rend `null` (lecture tombée sans miroir) : même règle", async () => {
    const { q } = await lader(async (t) => (t === "KW44" ? null : WOCHE));
    expect(q.wochenFehlend).toBe(1);
  }, 60000);
});
