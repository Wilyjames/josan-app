// MA-3 · 24.12.2026 — le « Ja » donné à Wily sans réseau : gardé, envoyé une fois au retour, refus dit. Données inventées.
import { beforeEach, expect, it, vi } from "vitest";
const S = vi.hoisted(() => ({ liegt: null, an: true, antwort: null, rufe: [], melden: [] }));
vi.mock("../lib/zweiGeraete1224.js", () => ({ zweiGeraeteAn: () => S.an }));
vi.mock("../lib/storage.js", async (o) => { const m = await o(); return { ...m, ausstehendeSchreibungen: () => S.liegt || m.ausstehendeSchreibungen() }; });
vi.mock("../modules/assistent/handelnKonto.js", () => ({
  NEHMEN_REFUS: { schon: { code: "schon_beantwortet", text: "schon" }, stumm: { code: "server_stumm", text: "stumm" } },
  laufRuf: (id, ruf) => { if (ruf) S.rufe.push([id, ruf]); return "ruf-1"; },
  laufNehmen: async () => S.antwort, laufMelden: async (...a) => { S.melden.push(a); },
}));
import { jaBehalten, jaHostSetzen, jaWarten, kannWarten, JA_DA } from "../modules/assistent/jaWarten1224.js";

const STUMM = { code: "server_stumm", text: "stumm" }, SCHON = { code: "schon_beantwortet", text: "schon" };
const auftrag = (porte = "maVorschuss", args = { ruf: "r1", betrag: 50 }) => ({ id: "vorschuss", titel: "Vorschuss beantragen", stufe: "ausfuehren", vorschau: ["x"], schritte: [{ porte, text: "Den Antrag senden", args }, { porte: "logEreignis", text: "Den Vorgang im Verlauf eintragen", args: {} }] });
let lager, tuer;
if (typeof window === "undefined") vi.stubGlobal("window", new EventTarget());
beforeEach(() => {
  const m = new Map(); lager = { get length() { return m.size; }, key: (i) => [...m.keys()][i], getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  Object.assign(S, { an: true, antwort: STUMM, rufe: [], melden: [] }); tuer = vi.fn(async () => ({ ok: true }));
  jaWarten._banc({ lager, uid: "u1", karte: async () => {} });
  jaHostSetzen({ akteur: { name: "Erika Muster", rolle: null }, tueren: { maVorschuss: tuer, logEreignis: async () => null }, speicher: null });
});
const behalten = (a = auftrag()) => jaBehalten({ id: "l1", auftrag: a, frage: "Ich brauche einen Vorschuss" });

it("ohne Netz bleibt das Ja auf dem Telefon, nichts ist ausgeführt, und die Karte sagt es", async () => {
  const l = await behalten();
  expect(l.bericht[0].stand).toBe("wartet"); expect(l.bericht[0].refus.text).toMatch(/geht von selbst raus/);
  expect(tuer).not.toHaveBeenCalled(); expect(await jaWarten.wartende()).toMatchObject([{ id: "l1", ruf: "ruf-1" }]);
});
it("das Netz ist wieder da: einmal, mit demselben Ruf, dann ist nichts mehr da", async () => {
  await behalten(); await jaWarten.nachholen(); expect(tuer).not.toHaveBeenCalled(); expect(await jaWarten.wartende()).toHaveLength(1);
  S.antwort = null; const da = vi.fn(); window.addEventListener(JA_DA, da, { once: true });
  await jaWarten.nachholen(); await jaWarten.nachholen();
  expect(tuer).toHaveBeenCalledTimes(1); expect(tuer.mock.calls[0][0]).toMatchObject({ betrag: 50, von: "Erika Muster" });
  expect(S.rufe.at(-1)).toEqual(["l1", "ruf-1"]); expect(S.melden[0].slice(0, 2)).toEqual(["l1", true]);
  expect(await jaWarten.wartende()).toEqual([]); expect(da.mock.calls[0][0].detail).toMatchObject({ id: "l1", lauf: { ok: true } });
});
it("schon auf einem anderen Gerät beantwortet, oder abgelehnt: nichts doppelt, der Grund kommt an", async () => {
  await behalten(); S.antwort = SCHON; const da = vi.fn(); window.addEventListener(JA_DA, da);
  await jaWarten.nachholen(); expect(tuer).not.toHaveBeenCalled(); expect(da.mock.calls[0][0].detail.lauf.refus).toEqual(SCHON); expect(await jaWarten.wartende()).toEqual([]);
  S.antwort = STUMM; await behalten(); S.antwort = null; tuer.mockResolvedValueOnce({ ok: false, refus: { code: "x", text: "Der Monat ist zu." } });
  await jaWarten.nachholen(); expect(da.mock.calls[1][0].detail.lauf.bericht[0].refus.text).toBe("Der Monat ist zu."); expect(S.melden.at(-1)).toEqual(["l1", false, "Der Monat ist zu."]); window.removeEventListener(JA_DA, da);
});
it("ein anderes Konto sendet es nicht; ohne die App des Mitarbeiters geht nichts raus", async () => {
  await behalten(); S.antwort = null;
  jaWarten._banc({ lager, uid: "u2", karte: async () => {} }); await jaWarten.nachholen(); expect(tuer).not.toHaveBeenCalled();
  jaWarten._banc({ lager, uid: "u1", karte: async () => {} }); jaHostSetzen(null); await jaWarten.nachholen(); expect(await jaWarten.wartende()).toHaveLength(1);
});
it("Schalter aus, keine Fotowahl oder nicht ablegbar: das Nein von gestern", async () => {
  expect(kannWarten(auftrag("maTankbeleg"))).toBe(true); expect(kannWarten(auftrag("planSchreiben"))).toBe(false); expect(kannWarten(null)).toBe(false);
  expect(await behalten(auftrag("maTankbeleg"))).toBe(null); S.an = false; expect(await behalten()).toBe(null); expect(await jaWarten.wartende()).toEqual([]);
});
it("vor Ort ohne Netz: die Uhrzeit des Ja reist mit, auch wenn es später rausgeht", async () => {
  const vor = Date.now(); await behalten(auftrag("maPraesenz", { st: "vorort" })); const [x] = await jaWarten.wartende(), am = Date.parse(x.auftrag.schritte[0].args.am);
  expect(am).toBeGreaterThanOrEqual(vor); expect(am).toBeLessThanOrEqual(Date.now()); expect(x.auftrag.schritte[1].args && x.auftrag.schritte[1].args.am).toBeFalsy();
});
it("MA-TELEFON 25.12: fällt das Netz beim Nachholen wieder weg, bleibt der Rest als Ja liegen, und kein Schritt läuft doppelt", async () => {
  const vier = { id: "ja", titel: "Schichten bestätigen", stufe: "ausfuehren", schritte: ["s1", "s2", "s3", "s4"].map((sid) => ({ porte: "maVorschuss", text: sid, args: { sid, ruf: `r-${sid}` } })) };
  await behalten(vier); S.antwort = null; const da = [];
  tuer.mockImplementation(async ({ sid }) => { if (sid === "s3" && !da.includes("weg")) { da.push("weg"); S.antwort = STUMM; throw new TypeError("Failed to fetch"); } da.push(sid); return { ok: true }; });
  await jaWarten.nachholen(); expect(da).toEqual(["s1", "s2", "weg"]);
  expect((await jaWarten.wartende()).map((x) => x.auftrag.schritte.map((s) => s.args.sid))).toEqual([["s3", "s4"]]);
  S.antwort = null; await jaWarten.nachholen(); expect(da).toEqual(["s1", "s2", "weg", "s3", "s4"]); expect(await jaWarten.wartende()).toEqual([]);
});
it("MA-TELEFON 25.12: liegt die Schreibung eines Schritts noch in der Schlange des Geräts, laufen die nächsten trotzdem", async () => {
  const vier = { id: "ja", titel: "Schichten bestätigen", stufe: "ausfuehren", schritte: ["s1", "s2", "s3"].map((sid) => ({ porte: "maVorschuss", text: sid, args: { sid } })) };
  await behalten(vier); S.antwort = null; const da = []; S.liegt = []; tuer.mockImplementation(async ({ sid }) => { da.push(sid); S.liegt = [...S.liegt, { key: `state:x:${sid}`, seit: sid }]; return { ok: true }; });
  await jaWarten.nachholen(); S.liegt = null; expect(da).toEqual(["s1", "s2", "s3"]); expect(await jaWarten.wartende()).toEqual([]);
}, 60_000);

it("MA-TELEFON 25.12: hat der Knopf das Foto schon wählen lassen, fragt niemand ein zweites Mal", async () => {
  const foto = vi.fn(async () => ({ ok: true, ids: ["file-r1-0"], namen: ["schein.jpg"] })), vorab = vi.fn(); jaHostSetzen({ akteur: { name: "Erika Muster" }, tueren: { maScheinSenden: tuer, maFotoVorab: vorab }, speicher: null });
  const l = await jaBehalten({ id: "l2", auftrag: { id: "s", titel: "Krankenschein senden", schritte: [{ porte: "maScheinSenden", text: "x", args: { ruf: "r1" } }] }, foto });
  expect(l.bericht[0].stand).toBe("wartet"); expect(vorab).not.toHaveBeenCalled(); expect(foto).toHaveBeenCalledTimes(1); expect((await jaWarten.wartende())[0].auftrag.schritte[0].args.fotos.ids).toEqual(["file-r1-0"]);
});
