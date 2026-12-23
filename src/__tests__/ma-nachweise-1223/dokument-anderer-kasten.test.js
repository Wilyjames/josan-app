// MA-2 · 23.12.2026 — EIN LN AM ANDEREN KASTEN DERSELBEN BAUSTELLE. Der Plan des Mitarbeiters trägt nur seine Kästen ; der LN (und
// die Checkliste) hängt am ersten Kasten der Baustelle. Wer am zweiten arbeitet, sah ihn nie und las « Alles erledigt ». Welt erfunden.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { emptyBlock } from "../../lib/woche.js";
vi.mock("../../lib/storage.js", async (o) => ({ ...(await o()), DEMO: false, istTeamModus: () => true, ausstehendeSchreibungen: () => [] }));
const { maDokumenteLesen, maUnklareWurzeln, dokumentWahlkopf, _maKatalogVergessen } = await import("../../lib/dokument/maKatalog.js");
const { dokumenteZurUnterschrift, einsaetzeDesDokuments } = await import("../../lib/sakra-mappe.js");
const TAG = "21.12-27.12.26", JETZT = new Date("2026-12-23T10:00:00");
const kasten = (name, funktion, anr) => { const b = emptyBlock(); b.titles[0] = "Musterstadt Gbf"; b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde Eins", anr };
  b.pers = [{ perDay: Array(7).fill(null).map(() => ({})) }]; b.pers[0].perDay[0] = { gemeldet: name, funktion }; return b; };
const woche = (blocks) => ({ weeks: [{ tag: TAG, monday: new Date(2026, 11, 21).toISOString(), blocks }], stammdaten: { mitarbeiter: [] } });
const SEIN = woche([kasten("Enno Sandmark", "150 SA", "A-1"), emptyBlock()]);        // was das Telefon bekommt
const GANZ = woche([kasten("Enno Sandmark", "150 SA", "A-1"), kasten("Linus Tannreich", "150 SA", "A-2")]);
const ICH = { name: "Enno Sandmark", maId: null, drole: "mitarbeiter" };
const dok = (id, x = {}) => ({ id, wurzel: id, version: 1, vorlage: "LNW-FWD", zustand: "gesendet", baustelle: `${TAG}|1`, baustellen: [`${TAG}|0`, `${TAG}|1`],
  zeitraum: { von: "2026-12-21", bis: "2026-12-25" }, tabellen: { blatt1: [{ gemeldet: "Enno Sandmark" }] }, ...x });
const rpc = (docs) => { const ruf = []; return { ruf, f: async (n, a) => { ruf.push([n, a]); if (/wahlkoepfe/.test(n)) return { data: { liste: docs.map(dokumentWahlkopf), version: 1, am: "x" }, error: null };
  const w = a.p_wurzeln || a.p_ids; return { data: { liste: docs.filter((d) => w.includes(d.wurzel)), version: 1, am: "x" }, error: null }; } }; };
beforeEach(() => { _maKatalogVergessen(); vi.useFakeTimers({ now: JETZT, toFake: ["Date"] }); return () => vi.useRealTimers(); });

describe("der LN am anderen Kasten kommt beim Mitarbeiter an", () => {
  it("gelesen, ihm zugeordnet und unter « zur Unterschrift »", async () => {
    const r = rpc([dok("ln")]); const l = await maDokumenteLesen({ data: SEIN, person: ICH, rpc: r.f });
    expect(l.map((d) => d.id)).toEqual(["ln"]); expect(einsaetzeDesDokuments(SEIN, l[0]).map((e) => e.name)).toEqual(["Enno Sandmark"]);
    expect(dokumenteZurUnterschrift(SEIN, l, ICH).liste.map((z) => z.id)).toEqual(["ln"]);
  });
  it("ein Dokument einer FREMDEN Baustelle wird nicht behalten", async () => {
    const r = rpc([dok("fremd", { baustellen: [`${TAG}|1`] })]); expect(await maDokumenteLesen({ data: SEIN, person: ICH, rpc: r.f })).toEqual([]); });
  it("eng gehalten : andere A-Nummer, alte Tage, Kasten mit Leuten → nicht einmal gelesen", () => {
    const u = (d, data = SEIN) => [...maUnklareWurzeln(data, [dokumentWahlkopf(d)], ICH, JETZT)];
    expect(u(dok("a"))).toEqual(["a"]); expect(u(dok("a", { anr: "A-2" }))).toEqual([]); expect(u(dok("a", { anr: "A-1" }))).toEqual(["a"]);
    expect(u(dok("a", { zeitraum: { von: "2026-11-01", bis: "2026-11-20" } }))).toEqual([]); expect(u(dok("a"), GANZ)).toEqual([]);
  });
  it("mit dem ganzen Plan (Büro) bleibt die Regel der Baustelle", () => {
    expect(einsaetzeDesDokuments(GANZ, dok("ln")).map((e) => e.name).sort()).toEqual(["Enno Sandmark", "Linus Tannreich"]); });
  it("schon von ihm unterschrieben : nicht mehr « keine Unterschrift von dir auf diesem Dokument »", () => {
    const u = (x) => dokumenteZurUnterschrift(SEIN, [dok("ln", { vorlage: "baustellen-checkliste", unterschriften: [{ bild: "data:image/png;base64,AA==", zeit: "2026-12-23T10:00:00.000Z", ...x }] })], ICH).liste[0].art;
    expect(u({ zone: "sa", name: "Enno Sandmark" })).toBe("getan"); expect(u({ zone: "sa", name: "Linus Tannreich" })).toBe("kenntnis"); });
});
