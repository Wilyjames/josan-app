// Z3 26.12 (netz:nicht_warten_1226) — « Ich bin vor Ort » liegt auf dem Gerät, bevor irgendetwas gefragt wird, mit der Uhrzeit des Drucks. Erfundene Daten.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
const h = vi.hoisted(() => ({ an: "an", konto: "A", wartet: [], tun: null }));
vi.mock("../../../lib/schalterKarte.js", async (o) => ({ ...(await o()), schalterWertGemerkt: (k) => (k === "netz:nicht_warten_1226" ? h.an : undefined) }));
vi.mock("../../../lib/letzterStand1225.js", async (o) => ({ ...(await o()), kontoHier: () => h.konto }));
vi.mock("../../../lib/storage.js", async (o) => ({ ...(await o()), ausstehendeSchreibungen: () => h.wartet, netzStummJetzt: () => false }));
vi.mock("../repository.js", () => ({ SONSTIGE_KEY: "state:sonstige_antraege", sonstigeAntraegeRepository: { checkinBuchen: (...a) => h.tun(...a) } }));
import { CHECKIN_WARTET, checkinsHier, checkinsNachholen, checkinZuerstLegen } from "../checkinWarten1226.js";
import { STATUS_WARTET_KEY } from "../statusWarteschlange.js";
const A = { zuweisungRef: "KW52|b0|3|Probe Paul", mitarbeiterId: "ma-1", mitarbeiterName: "Probe Paul", startIso: "2026-12-23T07:00:00.000Z", baustelle: "Musterstadt Gbf" };
const vor = (ms) => new Date(Date.now() - ms).toISOString(), alt = (am = vor(60000)) => { localStorage.setItem(CHECKIN_WARTET + "A", JSON.stringify([{ id: A.zuweisungRef, am, args: A }])); return am; };   // die App von vorhin wurde geschlossen
beforeEach(() => { const m = new Map(); vi.stubGlobal("localStorage", { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } });
  Object.assign(h, { an: "an", konto: "A", wartet: [], tun: vi.fn(async (a) => a) }); });
afterEach(() => vi.unstubAllGlobals());
describe("Check-in : zuerst auf dem Gerät", () => {
  it("im selben Augenblick wie der Druck gelegt ; fertig : weg", async () => {
    let da; const lauf = checkinZuerstLegen(A, () => new Promise((r) => { da = r; })); expect(checkinsHier()).toHaveLength(1);   // kein await davor
    await checkinsNachholen(); expect(h.tun).not.toHaveBeenCalled(); da("fertig"); expect(await lauf).toBe("fertig"); expect(checkinsHier()).toEqual([]);
  });
  it("App weg, neu geöffnet : einmal durch dieselbe Tür, mit der Uhrzeit des Drucks", async () => {
    const am = alt(); expect(await checkinsNachholen()).toBe(true); expect(h.tun).toHaveBeenCalledTimes(1); expect(h.tun.mock.calls[0][0]).toEqual({ ...A, am }); expect(checkinsHier()).toEqual([]);
  });
  it("noch einmal gedrückt, bevor er nachgeholt ist : die erste Uhrzeit gilt", async () => {
    const am = alt(), r = await checkinZuerstLegen(A, h.tun); expect(r.am).toBe(am); expect(checkinsHier()).toEqual([]);
  });
  it("er liegt noch in der Schlange, oder kein Netz : er bleibt", async () => {
    alt(); h.wartet = [{ key: "state:sonstige_antraege" }]; expect(await checkinsNachholen()).toBe(false); expect(h.tun).not.toHaveBeenCalled();
    h.wartet = []; h.tun = async () => { throw new TypeError("Failed to fetch"); }; expect(await checkinsNachholen()).toBe(false); expect(checkinsHier()).toHaveLength(1);
  });
  it("ein Nein nach dem Öffnen : der Grund steht beim Status der Schicht", async () => {
    alt(); h.tun = async () => { throw new Error("Diese Schicht steht nicht im Plan."); }; expect(await checkinsNachholen()).toBe(true); expect(checkinsHier()).toEqual([]);
    expect(JSON.parse(localStorage.getItem(STATUS_WARTET_KEY))[0]).toMatchObject({ konto: "A", ref: A.zuweisungRef, status: "vorort", abgelehnt: "Diese Schicht steht nicht im Plan." });
  });
  it("ein Nein am Schirm : nichts bleibt ; war die Person schon weg, bleibt der Druck", async () => {
    const nein = async () => { throw new Error("abwesend"); }; await expect(checkinZuerstLegen(A, nein)).rejects.toThrow("abwesend"); expect(checkinsHier()).toEqual([]);
    vi.stubGlobal("document", { visibilityState: "hidden" }); await expect(checkinZuerstLegen(A, nein)).rejects.toThrow("abwesend"); expect(checkinsHier()).toHaveLength(1);
  });
  it("ein anderes Konto sieht nichts ; Schlüssel aus : wie bisher, ohne Uhrzeit von hier", async () => {
    alt(); h.konto = "B"; expect(checkinsHier()).toEqual([]); await checkinsNachholen(); expect(h.tun).not.toHaveBeenCalled();
    h.konto = "A"; localStorage.removeItem(CHECKIN_WARTET + "A"); h.an = "aus"; await checkinZuerstLegen(A, async (a) => { expect(a).toBe(A); expect(checkinsHier()).toEqual([]); });
  });
});
