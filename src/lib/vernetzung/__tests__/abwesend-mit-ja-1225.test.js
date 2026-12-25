// Z4 · 25.12.2026 — abwesend, aber bestätigt eingeplant : das Öffnen einer Woche schreibt nichts, der Zwilling fragt, erst das Ja hebt die Zusage auf. Echter Durchgang, echte Tür ; Speicher, Plan und Server nachgestellt. Erfundene Personen.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import * as store from "../../storage.js";
import { emptyBlock } from "../../woche.js";
import { schalterLeserSetzen } from "../../schalterKarte.js";
import { setVerlaufAkteur } from "../../verlauf.js";
import { lesungGefallenMerken } from "../../lesungGefallen.js";
import { autopilotLeserSetzen, autopilotStufenSetzen } from "../../autopilot/autopilot.js";
import { VERNETZUNG_SCHALTER } from "../stufe.js";
import { vernetzungLeserKarteSetzen, AUSFUEHRER_SCHALTER } from "../leser.js";
import { wirkungKarteSetzen, wirkungLaden, vernetzungLauf, wirkungSchalter, _bancLaufLeeren } from "../lauf.js";
import { gesteVon, _bancGestenLeeren } from "../gesten.js";
import { jaSagen, faelligeAusfuehren, rueckgaengigMachen } from "../ausfuehren.js";
import { NUR_EINSATZLEITUNG_SCHALTER as NUR } from "../nurVorschlag1225.js";
import { _bancPlafondsLeeren } from "../plafonds1223.js";
import { server } from "./_server1225.js";

const G = vi.hoisted(() => ({ woche: null, antraege: [], faellt: false })), TAG = "21.12-27.12.26", CONF = "state:conf2", FAELLE = "state:planungsfaelle";
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "PGRST202", message: "weg" }, status: 404 }), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../../data/repositories/planung.js", async (o) => ({ ...(await o()), planungRepository: { readWeek: async () => G.woche, listWeeks: async () => ["14.12-20.12.26", "21.12-27.12.26"] } }));
vi.mock("../../../modules/abwesenheit/repository.js", async (o) => ({ ...(await o()), abwesenheitTor: { liste: async () => { if (G.faellt) { lesungGefallenMerken(); return []; } return G.antraege; } } }));
vi.mock("../../lohnsaetze.js", async (o) => ({ ...(await o()), stammdatenLesen: async () => ({ mitarbeiter: [{ id: "p1", name: "Probe Eins" }, { id: "p2", name: "Probe Zwei" }] }) }));
vi.mock("../../sentinelle.js", async (o) => ({ ...(await o()), nachLadefenster: async () => {} }));
const M = new Map(), woche = (name = "Probe Eins") => { const b = emptyBlock(); b.titles = Array(7).fill("Probe Nord"); b.days[4] = { ...b.days[4], uhrzeit: "07:00-15:00", kunde: "Kunde" }; b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ abgerechnet: "", auto: "", gemeldet: d === 4 ? name : "", funktion: d === 4 ? "100 SIPO" : "" })) }]; return { tag: TAG, monday: new Date(2026, 11, 21), blocks: [b] }; };
const URLAUB = { id: "a1", typ: "urlaub", art: "Urlaub", status: "genehmigt", maId: "p1", name: "Probe Eins", von: "2026-12-25", bis: "2026-12-26" };
let karte = {}, zusage; const setzen = (...k) => { karte = Object.fromEntries([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("plan"), ...k].map((x) => [x, "an"])); };
const passage = async (S) => { await wirkungLaden(); await vernetzungLauf(S); return S.alle().filter((x) => x.ablauf === "D1.app.abwesenheitAbgleich"); };
const stand = () => { const w = Object.values(M.get(CONF) || {})[0], x = w && Object.values(w.schichten)[0]; return x && x.st; };
const oeffnen = async () => { const { rueckRepository } = await import("../../../modules/bestaetigung/repository.js"); return rueckRepository.abwesenheitAbgleichen({ week: G.woche, istAbwesend: (n) => (n === "Probe Eins" ? "Urlaub" : null), maId: () => "p1" }); };
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-22T09:00:00Z") });
  G.faellt = false; G.woche = woche(); G.antraege = [URLAUB]; M.clear();
  vi.spyOn(store, "sGet").mockImplementation(async (k, fb) => (M.has(k) ? structuredClone(M.get(k)) : fb)); vi.spyOn(store, "sSet").mockImplementation(async (k, v) => { M.set(k, structuredClone(v)); return true; });
  const { weekEinsaetze } = await import("../../woche.js"), { sKey, wKey, schnappschuss } = await import("../../../modules/bestaetigung/logic.js"), e = weekEinsaetze(G.woche).find((x) => x.name === "Probe Eins");
  zusage = { [wKey(TAG, "Probe Eins")]: { schichten: { [sKey(e)]: { st: "bestaetigt", ts: "2026-12-20T08:00:00.000Z", quelle: "app", snap: schnappschuss(e, G.woche.monday) } } } }; M.set(CONF, zusage);
  setzen(NUR); schalterLeserSetzen(() => karte); const f = (k) => karte[k] === "an"; vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:plan_1214"].includes(k)); autopilotStufenSetzen({ plan: 4 }); setVerlaufAkteur({ name: "Probe Leitung", drole: "einsatzleiter" }); _bancPlafondsLeeren(); _bancLaufLeeren(); _bancGestenLeeren();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); schalterLeserSetzen(null); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); setVerlaufAkteur(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("Abwesend, aber bestätigt eingeplant", () => {
  it("Schlüssel aus : das Öffnen hebt die Zusage auf wie gestern, kein Auftrag", async () => { setzen(); expect(await passage(server())).toEqual([]); expect((await oeffnen()).faelle).toHaveLength(1); expect(stand()).toBe("pendeln"); });
  it("an : das Öffnen schreibt nichts ; der Zwilling fragt, ohne Name und ohne Grund", async () => {
    expect((await oeffnen()).faelle).toEqual([]); expect(M.get(CONF)).toEqual(zusage); expect(M.has(FAELLE)).toBe(false);
    const S = server(), l = await passage(S); expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ stufe: 3, status: "wartet_ja", entwurf: { wocheId: TAG, personId: "p1", titel: "Probe Nord", datum: "2026-12-25" } }); expect(JSON.stringify(l[0])).not.toMatch(/Probe Eins|Urlaub/);
    expect(stand()).toBe("bestaetigt"); await passage(S); expect(S.alle()).toHaveLength(1);
  });
  it("Ja : die Zusage ist aufgehoben, ein Fall ist offen ; Rückgängig setzt sie zurück und schließt den Fall ; im Ergebnis steht kein Grund", async () => {
    const S = server(), [a] = await passage(S); expect(await jaSagen(a, {}, S)).toMatchObject({ lief: true }); expect(stand()).toBe("pendeln"); expect(M.get(FAELLE)).toMatchObject([{ status: "offen", quelle: "abwesenheit" }]);
    const b = S.alle()[0]; expect(JSON.stringify(b)).not.toMatch(/Probe Eins|Urlaub/i); expect(await rueckgaengigMachen(b, {}, S)).toMatchObject({ lief: true }); expect(stand()).toBe("bestaetigt"); expect(M.get(FAELLE)[0].status).toBe("entschieden");
  });
  it("nicht mehr abwesend, oder inzwischen jemand anders : das Ja schreibt nichts und sagt es", async () => {
    const S = server(), [a] = await passage(S); G.antraege = [{ ...URLAUB, status: "abgelehnt" }]; expect(await jaSagen(a, {}, S)).toMatchObject({ lief: false, text: expect.stringContaining("nicht mehr abwesend") }); expect(M.get(CONF)).toEqual(zusage); expect(M.has(FAELLE)).toBe(false);
  });
  it("eine Antwort nach dem Ja wird vom Rückgängig nicht überschrieben", async () => {
    const S = server(), [a] = await passage(S); await jaSagen(a, {}, S); const c = M.get(CONF), w = Object.values(c)[0], k = Object.keys(w.schichten)[0]; w.schichten[k] = { st: "abgelehnt", ts: "2026-12-22T10:00:00.000Z" }; M.set(CONF, c);
    expect(await rueckgaengigMachen(S.alle()[0], {}, S)).toMatchObject({ lief: false }); expect(stand()).toBe("abgelehnt");
  });
  it("eigens auf 4 gestellt : angekündigt, nach der Frist von selbst ; das Öffnen schreibt weiter nichts", async () => {
    autopilotStufenSetzen({ plan: 4, gewollt: ["plan"] }); expect((await oeffnen()).faelle).toEqual([]); const S = server(); expect(await passage(S)).toMatchObject([{ stufe: 4, status: "einspruch_frist" }]); expect(stand()).toBe("bestaetigt");
    S.tick(); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 1 }); expect(stand()).toBe("pendeln");
  });
  it("beim Anzeigen steht da, wen es betrifft ; ohne Schreibrecht nicht ; ohne Personalnummer aus dem Plan gelesen", async () => {
    const S = server(), [a] = await passage(S), g = gesteVon(a.geste); expect(await g.worauf(a.entwurf)).toMatch(/^Probe Eins · Fr\.?, 25\.12\.2026 · Probe Nord$/); setVerlaufAkteur({ name: "x", drole: "mitarbeiter" }); expect(await g.worauf(a.entwurf)).toBe("");
  });
  it("niemand abwesend, oder die Abwesenheiten nicht gelesen : kein Auftrag", async () => { G.antraege = []; expect(await passage(server())).toEqual([]); G.antraege = [URLAUB]; G.faellt = true; expect(await passage(server())).toEqual([]); });
});
