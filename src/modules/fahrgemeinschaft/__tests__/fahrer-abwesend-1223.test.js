// Z5 (23.12.2026) : le conducteur absent — les cloches, le retrait, le contrôle du jour, et rien sans la clé.
import { afterEach, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { sSet } from "../../../lib/storage.js";
import { FAHRER_ABWESEND_SCHALTER, fahrerFehltLaut, fahrerNachWiederoeffnen, fahrerWiederOffen, fahrerAbwesendFolge, fahrerAbwesendGlocken, fahrtenOhneFahrer, ohneAbwesende } from "../fahrerAbwesend1223.js";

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
  const erste = glocke.sende.mock.calls.map(([g]) => g); glocke.sende.mockClear(); glocke.zurueckziehenAlle.mockClear();
  const nachTageskontrolle = LISTE.map((x) => (x.status === "Bestätigt" ? { ...x, status: "Problem" } : x));
  vi.setSystemTime(new Date(`${H}T05:17:00+01:00`)); await fahrerAbwesendFolge("ab", { ...KRANK, status: "abgelehnt" }, { liste: nachTageskontrolle, glocke });
  expect(glocke.zurueckziehenAlle.mock.calls[0][0]).toEqual(erste.map((g) => g.id));
  // le passager a pu lire la première : on lui dit que le conducteur roule
  const doch = glocke.sende.mock.calls.map(([g]) => g);
  expect(doch.map((g) => g.an)).toEqual(["ma:p2", "ma:p3", "ma:p2", "ma:p3"]);
  expect(doch[0]).toMatchObject({ titel: "Deine Fahrt heute, 07:00: Der Fahrer fährt doch", text: "Probe Gbf: Probe Eins fährt." });
  // « → offen » : rien n'est décidé, on ne promet rien ; même cloche, remplacée ensuite par la réponse
  glocke.sende.mockClear(); await fahrerAbwesendFolge("ab", { ...KRANK, status: "eingereicht" }, { liste: nachTageskontrolle, glocke });
  expect(glocke.sende.mock.calls[0][0]).toMatchObject({ id: doch[0].id, titel: "Deine Fahrt heute, 07:00: Fahrer noch offen", text: "Probe Gbf: Ob Probe Eins fährt, wird noch geprüft. Du bekommst Bescheid." });
  // confirmée de nouveau (MA-RECETTE) : mêmes cloches, mais un instant neuf, sinon le serveur ne les rouvre pas ; « fährt doch » se retire
  glocke.sende.mockClear(); glocke.zurueckziehenAlle.mockClear(); vi.setSystemTime(new Date(`${H}T05:18:00+01:00`));
  expect(await fahrerAbwesendFolge("an", KRANK, { liste: nachTageskontrolle, glocke })).toEqual({ gemeldet: 6 });
  const wieder = glocke.sende.mock.calls.map(([g]) => g);
  expect(wieder.map((g) => g.id)).toEqual(erste.map((g) => g.id)); expect(wieder.every((g, i) => g.seit && g.seit !== erste[i].seit)).toBe(true);
  expect(glocke.zurueckziehenAlle.mock.calls[0][0]).toEqual(doch.map((g) => g.id));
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
it("rouverte puis refusée, annulée ou effacée : la réponse part ; jamais rouverte, ou encore ouverte : rien", () => {
  const auf = { ...KRANK, status: "eingereicht", entscheidGrund: "Verklickt" };
  expect(["abgelehnt", "storniert"].map((status) => fahrerNachWiederoeffnen(auf, { ...auf, status }))).toEqual([true, true]); expect(fahrerNachWiederoeffnen(auf, null)).toBe(true);
  expect(fahrerNachWiederoeffnen(auf, { ...auf, status: "genehmigt" })).toBe(false); expect(fahrerNachWiederoeffnen(auf, auf)).toBe(false);
  expect(fahrerNachWiederoeffnen({ ...auf, entscheidGrund: "" }, { ...auf, status: "abgelehnt" })).toBe(false); expect(fahrerNachWiederoeffnen(null, KRANK)).toBe(false);
});
it("le Plan du passager : sa cloche encore debout, ce jour, ce conducteur ; sinon rien", () => {
  const l = fahrerAbwesendGlocken(KRANK, LISTE, H).filter((g) => g.an === "ma:p2");
  expect(fahrerFehltLaut(l, H, ["Probe Eins"])).toBe(true);
  expect(fahrerFehltLaut(l, "2026-12-26", ["Probe Eins"])).toBe(false);
  expect(fahrerFehltLaut(l, H, ["Neue Fahrerin"])).toBe(false);
  expect(fahrerFehltLaut([], H, ["Probe Eins"])).toBe(false); expect(fahrerFehltLaut([{ id: "x" }], H, [""])).toBe(false);
});
it("une Fahrt saisie au bureau (« Neue Fahrt ») : ses passagers l'apprennent aussi, une seule fois si elle est aussi confirmée", async () => {
  uhr(); an(); const hand = (id, fahrerId) => ({ id, datum: H, baustelle: "Probe Lager", abfahrtZeit: "05:20", fahrerId, fahrerName: "Probe Eins", mitfahrer: [{ maId: "p7", name: "Probe Sieben" }] });
  await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: [] }); await sSet("state:fahrgemeinschaft", { fahrten: [hand("h1", "p1"), hand("h2", "p8")] });
  const glocke = { sende: vi.fn(async () => {}), zurueckziehenAlle: vi.fn(async () => {}) };
  expect(await fahrerAbwesendFolge("an", KRANK, { glocke })).toEqual({ gemeldet: 2 });
  expect(glocke.sende.mock.calls.map(([g]) => g.an)).toEqual(["dispo:fahrgemeinschaft", "ma:p7"]);
  await sSet("state:fahrgemeinschaften", { fahrgemeinschaften: [LISTE[1]] }); glocke.sende.mockClear();
  await fahrerAbwesendFolge("an", KRANK, { glocke }); expect(glocke.sende.mock.calls.map(([g]) => g.an)).toEqual(["dispo:fahrgemeinschaft", "ma:p2", "ma:p3"]);
});
it("refusée puis remise « → offen » : qui a lu « fährt doch » lit « Fahrer noch offen » ; qui n'a jamais rien reçu ne reçoit rien", async () => {
  const nein = { ...KRANK, status: "abgelehnt" }, auf = { ...KRANK, status: "eingereicht" };
  expect([fahrerWiederOffen(nein, auf), fahrerWiederOffen({ ...KRANK, status: "storniert" }, auf), fahrerWiederOffen(KRANK, auf), fahrerWiederOffen(nein, KRANK), fahrerWiederOffen(auf, auf), fahrerWiederOffen(null, auf), fahrerWiederOffen(nein, null)]).toEqual([true, true, false, false, false, false, false]);
  uhr(); an(); const da = new Map(), glocke = { sende: vi.fn(async (g) => { da.set(g.id, g); }), zurueckziehenAlle: vi.fn(async (ids) => ({ entfernt: ids.filter((id) => da.delete(id)).length })) };
  expect(await fahrerAbwesendFolge("frage", auf, { liste: LISTE, glocke })).toEqual({ ersetzt: 0 }); expect(glocke.sende).not.toHaveBeenCalled();
  await fahrerAbwesendFolge("an", KRANK, { liste: LISTE, glocke }); await fahrerAbwesendFolge("ab", nein, { liste: LISTE, glocke });
  expect([...da.values()].every((g) => /Der Fahrer fährt doch$/.test(g.titel))).toBe(true); expect(da.size).toBe(4);
  expect(await fahrerAbwesendFolge("frage", auf, { liste: LISTE, glocke })).toEqual({ ersetzt: 4 });
  expect(da.size).toBe(4); expect([...da.values()].every((g) => /Fahrer noch offen$/.test(g.titel))).toBe(true);
  expect(JSON.stringify([...da.values()])).not.toMatch(/krank|urlaub/i);
});
