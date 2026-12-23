// 23.12.2026 · MA-3 — eine Woche, die nicht gelesen wurde, ist keine freie Woche (lib/planUngelesen.js).
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
vi.mock("../../supabase.js", () => ({ supabase: { rpc: async () => ({ data: null, error: null }) } }));

const A = "14.12-20.12.26", B = "21.12-27.12.26";
let P, U, L, werte, faellt;
beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
  werte = { ["plan:week:" + A]: { tag: A, monday: "2026-12-14T00:00:00.000Z", blocks: [] }, ["plan:week:" + B]: { tag: B, monday: "2026-12-21T00:00:00.000Z", blocks: [] } };
  faellt = new Set();
  globalThis.localStorage = { getItem: (k) => (k === "v2:read_from" ? "kv" : null), setItem() {}, removeItem() {} };
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { storage: {
    get: async (k) => { if (faellt.has(k)) throw Object.assign(new Error("canceling statement due to statement timeout"), { status: 500 }); return werte[k] ? { key: k, value: JSON.stringify(werte[k]), version: 1 } : null; },
    set: async () => ({ version: 2 }) }, addEventListener() {}, removeEventListener() {}, localStorage: globalThis.localStorage });
  vi.resetModules();
  P = await import("../repositories/planung.js"); U = await import("../../lib/planUngelesen.js"); L = await import("../../lib/leseFehler.js");
  vi.spyOn(console, "warn").mockImplementation(() => {}); vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => { U._planUngelesenVergessen(); vi.useRealTimers(); delete globalThis.localStorage; vi.unstubAllGlobals(); vi.restoreAllMocks(); });

const MITTWOCH = new Date("2026-12-23T10:00:00Z"), VORWOCHE = new Date("2026-12-16T10:00:00Z");
const wirft = async () => { throw new Error("statement timeout"); };

describe("eine gefallene Woche ist bekannt", () => {
  it("readWeek fällt : gemeldet, und der Fehler geht weiter wie vorher", async () => {
    faellt.add("plan:week:" + B);
    const lauf = P.planungRepository.readWeek(B).then(() => "ok", () => "wirft");
    await vi.runOnlyPendingTimersAsync(); await vi.runOnlyPendingTimersAsync(); await vi.runOnlyPendingTimersAsync();
    expect(await lauf).toBe("wirft");
    expect(U.wochenUngelesen()).toEqual([B]);
    expect(U.planTagUngelesen([], MITTWOCH)).toBe(true);
    expect(U.planTagUngelesen([], VORWOCHE)).toBe(false);
  });
  it("gelesen : die Meldung ist weg", async () => {
    U.wocheUngelesenMelden(B);
    await P.planungRepository.readWeek(B);
    expect(U.wochenUngelesen()).toEqual([]);
    expect(U.planTagUngelesen([], MITTWOCH)).toBe(false);
  });
});

describe("was der Schirm fragt", () => {
  it("hält er die Woche noch, bleibt sein Wort wahr (« frei » ist gelesen)", () => {
    U.wocheUngelesenMelden(B);
    expect(U.planTagUngelesen([werte["plan:week:" + B]], MITTWOCH)).toBe(false);
  });
  it("Zeitraum : nur eine gefallene Woche darin zählt", () => {
    U.wocheUngelesenMelden(B);
    expect(U.planZeitraumUngelesen([], new Date("2026-12-01T12:00:00Z"), new Date("2026-12-31T12:00:00Z"))).toBe(true);
    expect(U.planZeitraumUngelesen([], new Date("2026-11-01T12:00:00Z"), new Date("2026-11-30T12:00:00Z"))).toBe(false);
  });
  it("das Wochenverzeichnis ist gefallen : der Plan ist nicht gelesen", () => {
    L.leseFehlerMelden("plan:index", new Error("x"));
    expect(U.planTagUngelesen([], MITTWOCH)).toBe(true);
    L.leseFehlerFrei("plan:index");
    expect(U.planTagUngelesen([], MITTWOCH)).toBe(false);
  });
});

describe("« frei » nur, wenn auch die Bestätigungen gelesen sind", () => {
  it("state:conf gefallen : ungewiss, und « Erneut laden » liest sie mit", async () => {
    const woche = [werte["plan:week:" + B]]; const neu = vi.fn(async () => {}); L.leseFehlerRelesenSetzen(neu);
    expect(U.freiUngewiss(woche, MITTWOCH)).toBe(false);
    L.leseFehlerMelden("state:conf", new Error("x")); expect(U.freiUngewiss(woche, MITTWOCH)).toBe(true);
    await U.planNeuLesen(); expect(neu).toHaveBeenCalledWith(["state:conf"]);
    L.leseFehlerFrei("state:conf"); expect(U.freiUngewiss(woche, MITTWOCH)).toBe(false);
  });
});

describe("sie heilt von selbst", () => {
  it("nach 15 s neu gelesen ; gelingt es, ist die Meldung weg", async () => {
    const neu = vi.fn(async (keys) => { for (const k of keys) U.wocheGelesen(k.slice("plan:week:".length)); });
    L.leseFehlerRelesenSetzen(neu);
    U.wocheUngelesenMelden(B);
    await vi.advanceTimersByTimeAsync(14000); expect(neu).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1500); expect(neu).toHaveBeenCalledWith(["plan:week:" + B]);
    expect(U.wochenUngelesen()).toEqual([]);
    await vi.advanceTimersByTimeAsync(600000); expect(neu).toHaveBeenCalledTimes(1);
  });
  it("fällt sie weiter, wird weiter versucht (15 s, 60 s, 180 s, 180 s …)", async () => {
    const neu = vi.fn(wirft); L.leseFehlerRelesenSetzen(neu);
    U.wocheUngelesenMelden(B);
    await vi.advanceTimersByTimeAsync(15000 + 60000 + 180000 + 180000 + 50);
    expect(neu).toHaveBeenCalledTimes(4); expect(U.wochenUngelesen()).toEqual([B]);
  });
});

describe("kommt die Woche von heute nach, steht der Schirm auf ihr", () => {
  it("vorher : die älteste Woche ; danach : diese Woche ; ohne gefallene Lesung bleibt, was er ansah", async () => {
    const { wocheNeuVerankern } = await import("../../lib/ladeplan.js"); const D = await import("../../lib/dates.js");
    const mo = new Date(D.berlinTag(new Date()) + "T12:00:00Z"); mo.setUTCDate(mo.getUTCDate() - ((mo.getUTCDay() + 6) % 7));
    const alt = { tag: A, monday: "2020-12-14T00:00:00.000Z" }, jetzt = { tag: D.weekTagFor(mo), monday: mo.toISOString() };
    expect(wocheNeuVerankern([alt], [alt, jetzt], 0)).toBe(0);
    U.wocheUngelesenMelden(jetzt.tag);
    expect(wocheNeuVerankern([alt], [alt, jetzt], 0)).toBe(1);
    expect(wocheNeuVerankern([alt, jetzt], [alt, jetzt], 0)).toBe(0);
  });
  it("nach dem Nachlesen geht die App einmal auf die Woche von heute, nicht jedes Mal", async () => {
    const D = await import("../../lib/dates.js"); const mo = new Date(D.berlinTag(new Date()) + "T12:00:00Z"); mo.setUTCDate(mo.getUTCDate() - ((mo.getUTCDay() + 6) % 7));
    const tag = D.weekTagFor(mo), zeigen = vi.fn(); let gut = false;
    U.heuteZeigenSetzen(zeigen); L.leseFehlerRelesenSetzen(async () => { if (gut) { U.wocheGelesen(tag); U.wocheGelesen(A); } });
    U.wocheUngelesenMelden(tag); U.wocheUngelesenMelden(A);
    await U.planNeuLesen(); await vi.advanceTimersByTimeAsync(500); expect(zeigen).not.toHaveBeenCalled();
    gut = true; await U.planNeuLesen(); await vi.advanceTimersByTimeAsync(500); expect(zeigen).toHaveBeenCalledTimes(1);
    U.wocheUngelesenMelden(A); await U.planNeuLesen(); await vi.advanceTimersByTimeAsync(500); expect(zeigen).toHaveBeenCalledTimes(1);
    U.heuteZeigenSetzen(null);
  });
  it("« Erneut laden » : die nächste an heute zuerst", async () => {
    const neu = vi.fn(async () => {}); L.leseFehlerRelesenSetzen(neu);
    U.wocheUngelesenMelden("06.01-12.01.20"); U.wocheUngelesenMelden(B);
    await U.planNeuLesen(); expect(neu.mock.calls[0][0][0]).toBe("plan:week:" + B);
  });
});

describe("Büro : eine nicht gelesene Woche wird genannt und nie leer angelegt", () => {
  it("Text, « Keine Woche vorhanden. », und welche Woche gesperrt ist", () => {
    expect(U.keineWocheText()).toBe("Keine Woche vorhanden."); expect(U.planWochenFehlen([])).toBe(false);
    U.wocheUngelesenMelden(B);
    expect(U.keineWocheText()).toBe("Der Wochenplan ist gerade nicht geladen.");
    expect(U.planFehltText([])).toMatch(/Bitte keine neue Woche anlegen/);
    expect(U.planFehltText([werte["plan:week:" + A]])).toMatch(/^KW 52 konnte gerade nicht geladen werden/);
    expect(U.planWochenFehlen([werte["plan:week:" + B]])).toBe(false);
    expect([U.wocheNichtGelesen(B), U.wocheNichtGelesen(A)]).toEqual([true, false]);
  });
  it("App.jsx : « Woche anlegen » und « Direkt in der App starten » fragen vorher", async () => {
    const fs = await import("node:fs"); const s = fs.readFileSync("src/legacy/App.jsx", "utf8");
    expect(s.split("if(wocheNichtGelesen(w.tag)){toast(tt(WOCHE_NICHT_GELADEN_TEXT)").length - 1).toBe(2);
  });
  it("die Prognose der Bande sagt aus einem gefallenen Plan nicht « kein Bedarf »", async () => {
    const { bandPrognose } = await import("../../modules/zwillingRegler/q2/bandPrognose.js");
    const letzter = { am: 1, r: { abdeckung: { stand: "gemessen", wochen: [] } } };
    expect(bandPrognose("plan", letzter).text).toMatch(/kein Bedarf/);
    U.wocheUngelesenMelden(B); expect(bandPrognose("plan", letzter).ton).toBe("offen");
  });
});
