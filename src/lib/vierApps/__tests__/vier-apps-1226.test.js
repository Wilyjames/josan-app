// 26.12.2026 · VIER APPS (SMART-3) — die Sache, die Reise, die Wege, die Post. ERFUNDENE Namen ; die Türen sind Zähler, das Fenster ist eine Attrappe.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ARTEN, frageFuer, platzVon, sacheAus, sacheRein, sacheWort, teamZiel, verbundenObjekt } from "../sache.js";
import { reiseFuer, reiseLegen, reiseWeg, REISE_MS, stelleJetzt, zurueckGehen } from "../reise.js";
import { fadenWaehlen, fallHeim, heim, weiterBereit, weiterDarf, weiterOeffnen, wocheMit } from "../oeffnen.js";
import { kundeOrte, sacheEcht } from "../kunde.js";
import { zielRein } from "../../../modules/planspielFassung/josan/post.js";
import { dtAusstehendNehmen, dtZielFaden, dispoTeamOeffnen } from "../../../modules/dispoteam/logic.js";
import { weiterAnschliessen } from "../../../modules/planspielFassung/josan/weiterAnschluss.js";

const ORT = "Musterstadt Gbf", TAG = "2026-12-21", BAU = { art: "baustelle", id: "", name: ORT, tag: TAG };
const WOCHE = { tag: "KW 52", monday: "2026-12-21", blocks: [{ titles: [ORT, ORT], days: [{ sid: "s-1", kunde: "Muster Bahn", geplant: 1, uhrzeit: "06:00-14:00" }, { uhrzeit: "06:00-14:00", kunde: "Muster Bahn" }] }] };
let weg, T, allow;
const fensterNeu = () => { const f = new EventTarget(); f.location = { pathname: "/", search: "", origin: "o" }; f.document = { scrollingElement: null, querySelectorAll: () => [] };
  f.history = { state: null, pushState: (_s, _t, u) => { const [p, q] = u.split("?"); f.location.pathname = p; f.location.search = q ? `?${q}` : ""; }, replaceState: (...a) => f.history.pushState(...a) }; f.setInterval = () => 0; f.clearInterval = () => {}; f.PopStateEvent = class extends Event {}; f.CustomEvent = CustomEvent; return f; };
beforeEach(() => {
  vi.stubGlobal("window", fensterNeu()); reiseWeg(); weg = []; allow = ["lage", "showroom", "assistent", "mein_zwilling"]; window.history.replaceState({}, "", "/lage?x=1");
  const h = { view: "lage", drole: "einsatzleiter", get allow() { return allow; }, weeks: [WOCHE], oeffne: (z) => { weg.push(z); }, frage: (t) => { weg.push({ frage: t }); return true; } };
  T = { host: () => h, darf: (v) => allow.includes(v), an: () => true, wer: () => ({ id: "u1" }), jetzt: () => new Date("2026-12-21T09:00:00Z"), stadtFuer: async () => () => true, stadtTuer: async () => (z) => { weg.push({ stadt: z }); return true; },
    stadt: async (s) => { weg.push({ stadt: s }); return true; }, faden: async () => ({ faden: "bs:F-1", titel: ORT, weekTag: "KW 52" }), teamFaden: async (f) => { weg.push({ faden: f }); }, wily: async (f) => { weg.push({ fenster: f }); return true; } };
});

describe("die Sache", () => {
  it("wirft weg, was sie nicht kennt, und behält Ding und Tag", () => {
    expect(sacheRein({ ...BAU, geld: 12 })).toEqual(BAU); expect(sacheRein({ art: "lohn", name: "x" })).toBeNull(); expect(sacheRein({ art: "person" })).toBeNull();
    expect(sacheRein({ ...BAU, tag: "morgen" }).tag).toBe(""); expect(sacheWort(BAU)).toBe("Musterstadt Gbf, 21.12.2026");
  });
  it("jede Art hat eine Frage mit ihrem Tag, nie einen Auftrag, und einen Weg in Team", () => {
    for (const art of ARTEN) { const s = sacheRein({ art, id: "x:1", name: "Muster", tag: TAG }); expect(frageFuer(s), art).toMatch(/\?$/u); expect(frageFuer(s)).toContain("Muster"); expect(teamZiel(s).art, art).toBeTruthy(); }
    expect(frageFuer(BAU)).toContain("21.12.2026"); expect(frageFuer({ art: "aufgabe", id: "ablauf:1", name: "Schritt", tag: "" })).toBe("Was ist mit der Aufgabe „Schritt“?");
  });
  it("aus einem Problem wird die Sache mit Ursache und Dingen", () => {
    const s = sacheAus({ ursache: "niemand", dinge: [{ id: "schicht:2026-12-21:0-0", name: "Schicht", tag: TAG }], ort: ORT });
    expect(s).toMatchObject({ art: "schicht", name: ORT, tag: TAG, ursache: "niemand" }); expect(s.dinge).toHaveLength(1);
  });
  it("das Ding nennt seine Sorte nicht : die Ursache nennt sie, die Zeile den Namen und den Tag", () => {
    const n = sacheAus({ ursache: "nachweis", dinge: [{ id: "kompass:nachweis_laeuft_ab:x" }], person: "Falk Muster", ort: ORT, tag: TAG }); expect(n).toMatchObject({ art: "nachweis", name: "Falk Muster", tag: TAG });
    expect(teamZiel(n)).toEqual({ art: "person", id: "", name: "Falk Muster" }); expect(frageFuer(n)).toBe("Welche Nachweise von Falk Muster laufen ab?"); expect(verbundenObjekt(n)).toEqual({ art: "person", name: "Falk Muster" });
    expect(sacheAus({ ursache: "fahrzeug", dinge: [{ id: "kompass:fahrzeug_bedarf:x" }], ort: ORT })).toMatchObject({ art: "baustelle", name: ORT });
    expect(sacheAus({ ursache: "nachweis", dinge: [{ id: "kompass:a:1", name: "A" }, { id: "kompass:a:2", name: "B" }], ort: `${ORT}, Beispielhausen Bf` })).toBeNull(); expect(sacheAus({ ursache: "ln", dinge: [{ id: "ln:2026-12-21:0-0", name: ORT }, { id: "ln:2026-12-21:1-0", name: "Beispielhausen Bf" }], ort: `${ORT}, Beispielhausen Bf` }).name).toBe(ORT);
    expect(sacheAus({ ursache: "niemand", dinge: [{ id: "schicht:2026-12-21:4-1" }], ort: ORT }).tag).toBe("2026-12-22");
    expect(sacheAus({ ursache: "ln", dinge: [{ id: "ln:2026-12-21:0-0", name: ORT }], person: "Falk Muster" })).toMatchObject({ name: ORT, tag: TAG }); expect(sacheAus({ ursache: "recht", dinge: [{ id: "kompass:x:y" }], ort: ORT })).toBeNull(); expect(sacheAus({ ursache: "abwesend", dinge: [{ id: "antrag:1" }] })).toBeNull();
  });
  it("Verbunden : die Schicht über ihre Kennung, der Nachweis mit seiner Woche, ein Beleg gar nicht", () => {
    const w = (m) => (m === TAG ? WOCHE : null); expect(platzVon("schicht:2026-12-21:0-1")).toEqual({ montag: TAG, kasten: 0, tag: 1 });
    expect(verbundenObjekt({ art: "schicht", id: "schicht:2026-12-21:0-0", name: ORT }, w)).toEqual({ art: "schicht", sid: "s-1" });
    expect(verbundenObjekt({ art: "nachweis", id: "ln:2026-12-21:0-0", name: ORT }, w)).toEqual({ art: "ln", baustelle: ORT, weekTag: "KW 52" });
    expect(verbundenObjekt({ art: "beleg", id: "tank:1", name: "x" }, w)).toBeNull();
  });
  it("der Kunde findet seine Baustellen im Plan", () => { expect(kundeOrte({ art: "kunde", name: "muster bahn", tag: TAG }, [WOCHE])).toEqual([ORT]); expect(kundeOrte({ name: "Fremd" }, [WOCHE])).toEqual([]); });
  it("nur was der Plan und die Stammdaten wirklich kennen, ist eine Sache", () => {
    const h = { weeks: [WOCHE], stammdaten: { mitarbeiter: [{ id: "m1", name: "Falk Muster" }] } }, S = (art, name) => sacheEcht({ art, id: "", name, tag: "" }, h);
    expect(S("person", "falk muster")).toBeTruthy(); expect(S("person", "Ein Schichttausch wartet auf deine Entscheidung")).toBeNull(); expect(S("baustelle", ORT)).toBeTruthy(); expect(S("baustelle", `${ORT} und 5 weitere Baustellen`)).toBeNull();
    expect(S("kunde", "Muster Bahn").art).toBe("kunde"); expect(S("kunde", ORT).art).toBe("baustelle"); expect(S("kunde", "Niemand")).toBeNull(); expect(S("fahrzeug", "XX-UE 1")).toBeTruthy(); expect(sacheEcht({ art: "person", id: "", name: "Wer" }, {})).toBeTruthy();
  });
  it("die Woche des Tages", () => { expect(wocheMit([WOCHE], "2026-12-27")).toBe(WOCHE); expect(wocheMit([WOCHE], "2026-12-28")).toBeNull(); expect(wocheMit([WOCHE], "")).toBeNull(); });
});

describe("die Wege", () => {
  it("Team : richtiger Chat, richtige Woche, Weg zurück", async () => {
    expect(await weiterOeffnen("team", BAU, { von: "smart" }, T)).toBe(true); expect(weg).toEqual([{ view: "showroom", weekTag: "KW 52" }, { faden: "bs:F-1" }]);
    expect(reiseFuer("team")).toMatchObject({ sache: BAU, von: { app: "smart", pfad: "/lage?x=1" } }); expect(reiseFuer("smart")).toBeNull();
    expect(heim("team")).toBe(true); expect(window.location.pathname + window.location.search).toBe("/lage?x=1"); expect(reiseFuer("team")).toBeNull();
  });
  it("mehrere zur Wahl : es wartet auf die Person, dann ihr Chat", async () => {
    T.faden = async () => ({ wahl: [{ faden: "dm:a@x.test", name: "A" }, { faden: "dm:b@x.test", name: "B" }] }); await weiterOeffnen("team", BAU, { von: "wily" }, T);
    expect(weg).toEqual([{ view: "showroom" }]); const r = reiseFuer("team"); expect(r.wahl).toHaveLength(2); await fadenWaehlen(r, "dm:b@x.test", T); expect(weg[1]).toEqual({ faden: "dm:b@x.test" }); expect(reiseFuer("team").wahl).toBeNull();
  });
  it("Wily : das Fenster fragt nach der Sache ; ohne Fenster der ganze Bildschirm", async () => {
    await weiterOeffnen("wily", BAU, { von: "smart" }, T); expect(weg[0].fenster).toContain(ORT); T.wily = async () => false; await weiterOeffnen("wily", BAU, { von: "smart", wort: "Und morgen?" }, T); expect(weg[1]).toEqual({ frage: "Und morgen?" });
  });
  it("die Stadt bekommt die Sache ; zurück in die Stadt : dieselbe Sache", async () => {
    await weiterOeffnen("zwilling", BAU, { von: "smart" }, T); expect(weg[0]).toEqual({ stadt: BAU });
    await weiterBereit(T); weg = []; await weiterOeffnen("smart", BAU, { von: "zwilling" }, T); expect(weg).toEqual([{ view: "lage" }]); expect(reiseFuer("smart").sache).toEqual(BAU);
  });
  it("zurück zu Wily : sein Fenster geht wieder auf, erst wenn sein Bildschirm steht, und fragt nichts", async () => {
    vi.useFakeTimers(); try {
      const auf = vi.fn(async () => true), h = { ...T.host(), view: "lage" }, W = { ...T, host: () => h, wilyAuf: auf };
      await weiterOeffnen("zwilling", BAU, { von: "wily" }, W); expect(reiseFuer("zwilling").von).toMatchObject({ app: "wily", ueber: "lage" }); h.view = "mein_zwilling"; expect(heim("zwilling", W)).toBe(true);
      await vi.advanceTimersByTimeAsync(1000); expect(auf).not.toHaveBeenCalled(); h.view = "lage"; await vi.advanceTimersByTimeAsync(1000); expect(auf).toHaveBeenCalledTimes(1);
      await weiterOeffnen("zwilling", BAU, { von: "team" }, W); heim("zwilling", W); await vi.advanceTimersByTimeAsync(1000); expect(auf).toHaveBeenCalledTimes(1);
    } finally { vi.useRealTimers(); }
  });
  it("ein Fall aus Team kommt in denselben Chat zurück ; ein fremder Fall und einer aus Smart nicht", () => {
    const dinge = [{ id: "schicht:2026-12-21:0-0", name: "Schicht" }], sache = { ...BAU, ursache: "niemand", dinge }, leg = (app) => reiseLegen({ app: "zwilling", sache, von: { app, pfad: "/showroom", hoehe: 0, eintrag: null } });
    leg("team"); expect(fallHeim({ dinge: [{ id: "x" }] }, null, T)).toBe(false); expect(fallHeim({ dinge }, null, T)).toBe(true); expect(window.location.pathname).toBe("/showroom"); expect(fallHeim({ dinge }, null, T)).toBe(false); leg("smart"); expect(fallHeim({ dinge }, null, T)).toBe(false);
  });
  it("kein Recht oder Schalter aus : kein Weg, nichts bleibt liegen", async () => {
    allow = ["lage"]; expect(weiterDarf("team", BAU, T)).toBe(false); expect(await weiterOeffnen("team", BAU, {}, T)).toBe(false); allow = ["lage", "showroom"]; T.an = () => false; expect(await weiterOeffnen("team", BAU, {}, T)).toBe(false);
    T.an = () => true; T.host().oeffne = () => false; expect(await weiterOeffnen("team", BAU, { von: "smart" }, T)).toBe(false); expect(reiseFuer("team")).toBeNull(); expect(weg).toEqual([]);
  });
  it("erst merken, wo man steht, dann das Blatt zu", async () => {
    let da = true; const li = { getAttribute: () => "e1" }, b = { closest: (w) => (da && w === "[data-eintrag]" ? li : null) };
    await weiterOeffnen("team", BAU, { von: "smart", el: b, vorher: () => { da = false; } }, T); expect(reiseFuer("team").von.eintrag).toBe("e1"); expect(da).toBe(false);
  });
  it("nach einer halben Stunde ist sie vergessen", () => { reiseLegen({ app: "team", sache: BAU, von: stelleJetzt("smart") }, 1000); expect(reiseFuer("team", 1000 + REISE_MS - 1)).toBeTruthy(); expect(reiseFuer("team", 1000 + REISE_MS)).toBeNull(); expect(zurueckGehen("wily")).toBe(false); });
});

describe("die Post", () => {
  it("die Stadt nimmt { sache, haus }, und nur eine echte", () => { expect(zielRein({ sache: { ...BAU, x: 1 }, haus: "baustelle" })).toEqual({ sache: BAU, haus: "baustelle" }); expect(zielRein({ sache: { art: "x" }, haus: "baustelle" })).toBeNull(); });
  it("Team behält die Kennung eines Chats, wie sie ist", () => { dispoTeamOeffnen("ma:Ab-1"); expect(dtZielFaden(dtAusstehendNehmen())).toBe("ma:Ab-1"); dispoTeamOeffnen("bs:KW 52|X"); expect(dtZielFaden(dtAusstehendNehmen())).toBe("bs:KW 52|X"); expect(dtZielFaden("Olaf@X.test")).toBe("dm:olaf@x.test"); });
  it("die Seite fragt, wohin sie darf, und geht ; ein fremdes Fenster wird nicht gehört", async () => {
    const seite = { postMessage: vi.fn() }, oeffnen = vi.fn(async () => true);
    const f = { location: { origin: "o" }, addEventListener: (_, g) => { f.g = g; }, removeEventListener: vi.fn() }, zu = weiterAnschliessen({ rahmen: () => seite, fenster: f, oeffnen, darf: (a) => a !== "wily", bereit: async () => true });
    const e = (d) => f.g({ origin: "o", source: seite, data: { kanal: "josan-planspiel", v: 1, ...d } });
    await f.g({ origin: "o", source: {}, data: { kanal: "josan-planspiel", v: 1, art: "weiter-oeffnen", nr: 1, app: "team", sache: BAU } }); expect(oeffnen).not.toHaveBeenCalled();
    await e({ art: "weiter-darf", nr: 2, sache: BAU }); expect(seite.postMessage.mock.calls[0][0]).toMatchObject({ art: "weiter-darf", nr: 2, apps: ["smart", "team"] });
    await e({ art: "weiter-oeffnen", nr: 3, app: "team", sache: BAU }); expect(oeffnen).toHaveBeenCalledWith("team", BAU, { von: "zwilling" }); expect(seite.postMessage.mock.calls[1][0]).toMatchObject({ art: "weiter-antwort", nr: 3, ok: true }); zu();
  });
});
