// CONCEPT 1 N° 6 (25.12.2026) — ein Planungsfall, dessen Konflikt weg ist, schließt sich nach der Einspruchsfrist. Echter Durchgang, echte Geste, echte Tür ; Speicher, Plan und Server nachgestellt. Erfundene Personen.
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
import { _bancGestenLeeren } from "../gesten.js";
import { faelligeAusfuehren, rueckgaengigMachen } from "../ausfuehren.js";
import { _bancPlafondsLeeren } from "../plafonds1223.js";
import { KONFLIKT_WEG_SCHALTER } from "../wirkung/konfliktWeg1225.js";
import { server } from "./_server1225.js";

const G = vi.hoisted(() => ({ woche: null, faellt: false }));
vi.mock("../../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: { code: "PGRST202", message: "weg" }, status: 404 }), auth: { onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } } }));
vi.mock("../../../data/repositories/planung.js", async (o) => ({ ...(await o()), planungRepository: { readWeek: async () => { if (G.faellt) { lesungGefallenMerken(); return null; } return G.woche; }, listWeeks: async () => [] } }));
const M = new Map(), TAG = "21.12-27.12.26", KEY = "state:planungsfaelle";
/** Tag → wer dort steht. */
const woche = (je, status = "") => { const b = emptyBlock(); b.titles = Array(7).fill("Probe Nord"); for (const d of Object.keys(je)) b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Kunde", ...(status ? { status } : {}) }; b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ abgerechnet: "", auto: "", gemeldet: je[d] || "", funktion: je[d] ? "100 SIPO" : "" })) }]; return { tag: TAG, monday: new Date(2026, 11, 21), blocks: [b] }; };
const FALL = { id: "f1", tag: TAG, name: "Probe Eins", schichtKey: "0-1", day: 1, status: "offen", quelle: "abwesenheit", beschreibung: "Probe", created_at: "2026-12-20T08:00:00Z" };
let karte = {};
const setzen = (...k) => { karte = Object.fromEntries([VERNETZUNG_SCHALTER, AUSFUEHRER_SCHALTER, wirkungSchalter("plan"), ...k].map((x) => [x, "an"])); };
const passage = async (S) => { await wirkungLaden(); await vernetzungLauf(S); return S.alle().filter((x) => x.ablauf === "D1.bestaetigung.abwesenheitKonflikt"); };
beforeEach(() => {
  G.faellt = false; G.woche = woche({ 1: "Probe Zwei" }); M.clear(); M.set(KEY, [FALL]);
  vi.spyOn(store, "sGet").mockImplementation(async (k, fb) => (M.has(k) ? structuredClone(M.get(k)) : fb)); vi.spyOn(store, "sSet").mockImplementation(async (k, v) => { M.set(k, structuredClone(v)); return true; });
  setzen(KONFLIKT_WEG_SCHALTER); schalterLeserSetzen(() => karte); const f = (k) => karte[k] === "an"; vernetzungLeserKarteSetzen(f); wirkungKarteSetzen(f);
  autopilotLeserSetzen((k) => ["zwilling:autopilot_1214", "autopilot:plan_1214"].includes(k)); autopilotStufenSetzen({ plan: 4 }); setVerlaufAkteur({ name: "Probe Leitung", drole: "einsatzleiter" }); _bancLaufLeeren(); _bancGestenLeeren(); _bancPlafondsLeeren();
});
afterEach(() => { vi.restoreAllMocks(); schalterLeserSetzen(null); vernetzungLeserKarteSetzen(null); wirkungKarteSetzen(null); autopilotLeserSetzen(null); autopilotStufenSetzen(null); setVerlaufAkteur(null); _bancLaufLeeren(); _bancGestenLeeren(); });

describe("Der Konflikt ist weg", () => {
  it("Schlüssel aus : nichts ; an : ein Auftrag ohne Namen, nach der Frist ist der Fall entschieden ; zurück öffnet ihn wieder", async () => {
    setzen(); expect(await passage(server())).toEqual([]); setzen(KONFLIKT_WEG_SCHALTER); _bancLaufLeeren(); _bancGestenLeeren(); const S = server(), l = await passage(S);
    expect(l).toHaveLength(1); expect(l[0]).toMatchObject({ stufe: 4, status: "einspruch_frist", entwurf: { id: "f1" } }); expect(JSON.stringify(l[0])).not.toContain("Probe Eins");
    await faelligeAusfuehren({}, S); expect(M.get(KEY)[0].status).toBe("offen"); S.tick(); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 1 }); expect(M.get(KEY)[0].status).toBe("entschieden");
    expect(await rueckgaengigMachen(S.alle()[0], {}, S)).toMatchObject({ lief: true }); expect(M.get(KEY)[0].status).toBe("offen"); expect(await passage(S)).toHaveLength(1);
  });
  it("noch eingeplant, an dem Tag woanders eingeplant, anderer Anlass, Woche leer oder nicht gelesen : kein Auftrag ; Schicht storniert : weg", async () => {
    G.woche = woche({ 1: "Probe Eins" }); expect(await passage(server())).toEqual([]);
    const zwei = woche({ 1: "Probe Zwei" }); zwei.blocks.push(woche({ 1: "Probe Eins" }).blocks[0]); G.woche = zwei; expect(await passage(server())).toEqual([]);
    G.woche = woche({ 1: "Probe Zwei" }); M.set(KEY, [{ ...FALL, quelle: "whatsapp" }]); expect(await passage(server())).toEqual([]); M.set(KEY, [FALL]);
    G.woche = { ...G.woche, blocks: [] }; expect(await passage(server())).toEqual([]); G.woche = null; expect(await passage(server())).toEqual([]);
    G.woche = woche({ 1: "Probe Zwei" }); G.faellt = true; expect(await passage(server())).toEqual([]); G.faellt = false;
    G.woche = woche({ 2: "Probe Eins" }); expect(await passage(server())).toHaveLength(1);   // nur an einem anderen Tag
    G.woche = woche({ 1: "Probe Eins" }, "Storniert"); expect(await passage(server())).toHaveLength(1);
  });
  it("in der Frist wieder eingeplant : der Fall bleibt offen, der Server schließt den Auftrag", async () => {
    const S = server(); await passage(S); S.tick(); G.woche = woche({ 1: "Probe Eins" }); expect(await faelligeAusfuehren({}, S)).toMatchObject({ ausgefuehrt: 0 }); expect(M.get(KEY)[0].status).toBe("offen"); expect(S.hebungHalt.mock.calls.map(([x]) => x.p_grund)).toEqual(["fakt_weg"]);
  });
});
