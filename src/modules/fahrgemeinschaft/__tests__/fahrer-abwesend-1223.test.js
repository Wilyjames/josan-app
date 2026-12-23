// Z5 (23.12.2026) : le conducteur absent — les cloches, le retrait, le contrôle du jour, et rien sans la clé.
import { afterEach, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { sSet } from "../../../lib/storage.js";
import { FAHRER_ABWESEND_SCHALTER, fahrerAbwesendFolge, fahrerAbwesendGlocken, fahrtenOhneFahrer, ohneAbwesende } from "../fahrerAbwesend1223.js";

const H = "2026-12-24";
const fg = (id, datum, plus = {}) => ({ id, datum, baustelle: "Probe Gbf", status: "Bestätigt", abfahrtZeit: "07:00", fahrer: { maId: "p1", name: "Probe Eins" },
  mitfahrer: [{ maId: "p2", name: "Probe Zwei" }, { maId: "p3", name: "Probe Drei" }], ...plus });
const LISTE = [fg("a", "2026-12-23"), fg("b", H), fg("c", "2026-12-25"), fg("d", "2026-12-26"), fg("e", H, { status: "Beendet" }), fg("f", H, { fahrer: { maId: "p9", name: "Probe Eins" } })];
const KRANK = { id: "x", typ: "krank", maId: "p1", name: "Probe Eins", von: "2026-12-23", bis: "2026-12-25", status: "genehmigt" };
const an = () => schalterLeserSetzen(() => ({ [FAHRER_ABWESEND_SCHALTER]: "an" }));
afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); });
const uhr = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${H}T05:16:00+01:00`)); };

it("d'aujourd'hui à la fin de l'absence ; ni hier, ni après, ni une Fahrt finie, ni un homonyme", () => {
  expect(fahrtenOhneFahrer(KRANK, LISTE, H).map((x) => x.id)).toEqual(["b", "c"]);
  expect(fahrtenOhneFahrer({ ...KRANK, bis: "" , von: H }, LISTE, H).map((x) => x.id)).toEqual(["b"]);
});
it("une cloche par jour à la Dispo, une par passager ; aujourd'hui kritisch ; jamais le motif", () => {
  const l = fahrerAbwesendGlocken(KRANK, LISTE, H);
  expect(l.map((g) => g.an)).toEqual(["dispo:fahrgemeinschaft", "dispo:fahrgemeinschaft", "ma:p2", "ma:p3", "ma:p2", "ma:p3"]);
  expect(l[0]).toMatchObject({ prioritaet: "kritisch", titel: "Fahrer fällt aus: heute, 07:00", text: "Probe Eins fährt nicht: Probe Gbf. Ohne Fahrt: Probe Zwei, Probe Drei. Bitte neuen Fahrer setzen." });
  expect(l[1].prioritaet).toBe("wichtig");
  expect(l[2].titel).toBe("Deine Fahrt heute, 07:00: Fahrer fällt aus");
  expect(JSON.stringify(l)).not.toMatch(/krank|urlaub/i);
  expect(new Set(l.map((g) => g.id)).size).toBe(6);
});
it("la suite : envoyée à l'accord, retirée au retrait (même une Fahrt déjà en Problem) ; AUS : rien n'est lu", async () => {
  uhr(); const glocke = { sende: vi.fn(async () => {}), zurueckziehenAlle: vi.fn(async () => {}) }, sage = vi.fn();
  expect(await fahrerAbwesendFolge("an", KRANK, { liste: LISTE, glocke, sage })).toBeNull(); expect(glocke.sende).not.toHaveBeenCalled();
  an();
  expect(await fahrerAbwesendFolge("an", KRANK, { liste: LISTE, glocke, sage })).toEqual({ gemeldet: 6 });
  expect(sage.mock.calls[0][0]).toContain("2 Mitfahrer ohne Fahrt");
  await fahrerAbwesendFolge("ab", KRANK, { liste: LISTE.map((x) => (x.status === "Bestätigt" ? { ...x, status: "Problem" } : x)), glocke });
  expect(glocke.zurueckziehenAlle.mock.calls[0][0]).toEqual(glocke.sende.mock.calls.map(([g]) => g.id));
});
it("une cloche tombée se dit, la décision tient", async () => {
  uhr(); an(); const sage = vi.fn();
  expect(await fahrerAbwesendFolge("an", KRANK, { liste: LISTE, sage, glocke: { sende: async () => { throw new Error("weg"); } } })).toEqual({ fehler: true });
  expect(sage.mock.calls[0][0]).toContain("nicht benachrichtigt");
});
it("le contrôle du jour : l'absent sort de la liste ; AUS : la même liste", async () => {
  await sSet("state:antraege", [KRANK]); const l = [{ name: "Probe Eins" }, { name: "Probe Zwei" }];
  expect(await ohneAbwesende(l, H)).toBe(l);
  an(); expect(await ohneAbwesende(l, H)).toEqual([{ name: "Probe Zwei" }]);
  expect(await ohneAbwesende(l, "2026-12-26")).toEqual(l);
});
