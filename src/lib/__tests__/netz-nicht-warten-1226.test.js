// ============================================================
//  26.12.2026 (Z3) — RÉSEAU FAIBLE : RIEN N'EST PERDU, L'ÉCRAN NE MENT PAS ET NE SE FIGE PAS (netz:nicht_warten_1226).
//  Un essai par faute mesurée au banc (scripts/netz-1226) :
//   ① réponse après 30 s : la saisie est en file, le geste se termine, il ne dit plus « Nicht gespeichert » (sans clé) ;
//   ② clé an : le geste rend l'écran après 3 s, l'écriture continue et part une seule fois ;
//   ③ clé an : la lecture d'un geste reste muette (tunnel) — la saisie est déposée sur l'appareil en moins de 4 s ;
//   ④ la même, le collègue ayant écrit entre-temps : sa ligne reste ;
//   ⑤ sans copie datée sur l'appareil : la borne d'avant (on n'écrit pas une liste vide par-dessus) ;
//   ⑥ clé AUS : la lecture garde sa borne de 30 s.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { schalterLeserSetzen } from "../schalterKarte.js";

const KEY = "state:nichtkonformitaeten";
function localStub() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); },
    key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}
/** Serveur avec versions ; `lesenStumm` / `schreibenStumm` : la demande arrive (écriture faite) mais la réponse ne revient jamais. */
function server() {
  const tisch = new Map(); const s = { lesenStumm: false, antwortNach: 0, netzTot: false, rufe: 0 };
  s.tisch = tisch; s.lies = () => JSON.parse((tisch.get(KEY) || { value: "null" }).value);
  s.setze = (w) => { const v = ((tisch.get(KEY) || {}).version || 0) + 1; tisch.set(KEY, { value: JSON.stringify(w), version: v }); };
  s.speicher = {
    get: (key) => { if (s.lesenStumm) return new Promise(() => {}); const r = tisch.get(key); return Promise.resolve(r ? { value: r.value, version: r.version } : { value: null, version: null }); },
    set: (key, value, erwartet) => {
      if (key === KEY) s.rufe++;
      if (s.netzTot) return new Promise(() => {});
      const da = tisch.get(key); const soll = erwartet && typeof erwartet === "object" ? erwartet.v : erwartet;
      if (da && soll != null && soll !== da.version) { const e = new Error("Kollision"); e.kollision = true; return Promise.reject(e); }
      const v = ((da || {}).version || 0) + 1; tisch.set(key, { value, version: v });
      return s.antwortNach ? new Promise((ok) => setTimeout(() => ok({ version: v }), s.antwortNach)) : Promise.resolve({ version: v });
    },
  };
  return s;
}
const beobachten = (p) => { const e = { wert: "offen" }; p.then(() => { e.wert = "gehalten"; }, (x) => { e.wert = "abgelehnt"; e.fehler = x; }); return e; };

describe("netz:nicht_warten_1226", () => {
  let S, srv, repo, karte;
  beforeEach(async () => {
    vi.useFakeTimers(); vi.resetModules();
    srv = server(); srv.setze([{ id: "alt" }]);
    vi.stubGlobal("localStorage", localStub());
    vi.stubGlobal("window", { storage: srv.speicher, localStorage: globalThis.localStorage, addEventListener() {}, removeEventListener() {}, dispatchEvent() {} });
    S = await import("../storage.js");
    karte = { "netz:nicht_warten_1226": "an" };
    const sk = await import("../schalterKarte.js"); sk.schalterLeserSetzen(() => karte);
    repo = S.seriellesRepository(KEY, { async melden(x) { const l = (await S.sGet(KEY, [])) || []; await S.sSet(KEY, [...l, x]); return true; } });
  });
  afterEach(() => { schalterLeserSetzen(null); vi.useRealTimers(); vi.unstubAllGlobals(); });
  const inDerFile = () => { const e = S.ausstehendeSchreibungen().find((x) => x.key === KEY); return !!e; };
  const zeit = (ms) => vi.advanceTimersByTimeAsync(ms);

  it("① Antwort nach 40 s, ohne Schlüssel : das Geste endet wie offline, nicht mit « Nicht gespeichert »", async () => {
    karte = {}; await S.sGet(KEY, []); srv.antwortNach = 40000;
    const e = beobachten(repo.melden({ id: "neu" })); await zeit(29000); expect(e.wert).toBe("offen");
    await zeit(2000); expect(e.wert).toBe("gehalten");
    expect(srv.lies().filter((x) => x.id === "neu")).toHaveLength(1);
  });
  it("② Schlüssel an : nach 3 s ist der Schirm frei, die Schreibung läuft weiter, einmal", async () => {
    await S.sGet(KEY, []); srv.antwortNach = 20000;
    const e = beobachten(repo.melden({ id: "neu" })); await zeit(3500); expect(e.wert).toBe("gehalten"); expect(inDerFile()).toBe(true);
    await zeit(20000); expect(inDerFile()).toBe(false); expect(srv.lies().filter((x) => x.id === "neu")).toHaveLength(1);
  });
  it("③ Tunnel : die Lesung schweigt, die Eingabe liegt vor 4 s auf dem Gerät", async () => {
    await S.sGet(KEY, []); srv.lesenStumm = true; srv.netzTot = true;
    const e = beobachten(repo.melden({ id: "neu" })); await zeit(3500);
    expect(inDerFile()).toBe(true); expect(e.wert).toBe("gehalten");
    expect((S.ausstehendeSchreibungen().find((x) => x.key === KEY) || {}).grund).toBe("netz");
  });
  it("④ dasselbe, und ein Kollege hat inzwischen geschrieben : seine Zeile bleibt", async () => {
    await S.sGet(KEY, []); srv.setze([{ id: "alt" }, { id: "kollege" }]); srv.lesenStumm = true;
    const e = beobachten(repo.melden({ id: "neu" })); await zeit(3000); srv.lesenStumm = false; await zeit(35000);
    await S.ausstandSenden(); await zeit(2000);
    expect(e.wert).toBe("gehalten"); expect(srv.lies().map((x) => x.id).sort()).toEqual(["alt", "kollege", "neu"]);
  });
  it("④b Tunnel : der Monatsabschluss gilt nach der datierten Kopie, wie ohne Netz ; ohne Kopie bleibt der Zweifel", async () => {
    const { sperrSicher } = await import("../sperrLesung.js"); const A = "state:monatsabschluss";
    srv.tisch.set(A, { value: JSON.stringify({ "2026-11": { status: "geschlossen" } }), version: 1 }); await S.sGet(KEY, []); await S.sGet(A, {});
    srv.lesenStumm = true; srv.netzTot = true; let zu = null, sicher = null;
    const r = S.seriellesRepository(KEY, { async panne(x) { const l = await S.sGet(KEY, []); zu = await S.sGet(A, {}); sicher = sperrSicher(A); await S.sSet(KEY, [...l, x]); } });
    beobachten(r.panne({ id: "neu" })); await zeit(3900); expect(zu).toEqual({ "2026-11": { status: "geschlossen" } }); expect(sicher).toBe(true); expect(inDerFile()).toBe(true);
    expect(sperrSicher(A, { streng: true })).toBe(false); expect(S.netzStummMitKopie("state:nie_gelesen")).toBe(false);
  });
  it("④c Tunnel ohne Kopie des Monatsabschlusses : der laufende Monat ist offen, ein vergangener bleibt gesperrt", async () => {
    vi.setSystemTime(new Date("2026-12-26T10:00:00Z")); karte["lohn:sperre_failclosed"] = "an"; await S.sGet(KEY, []); srv.lesenStumm = true;
    const { abschlussRepository: A } = await import("../../modules/abschluss/repository.js"); const aus = [];
    beobachten(S.sSeriell(KEY, async () => { await S.sGet(KEY, []); aus.push(await A.sperrStand("2026-12"), await A.sperrStand("2026-11")); })); await zeit(3900); expect(aus).toEqual(["offen", "unbekannt"]);
  });
  it("④d die Person geht : was auf das Netz wartet, gibt die Hand sofort zurück, die Folge des Gestes (Glocke, Verlauf) wird noch abgelegt", async () => {
    let hoert = null; const dok = { visibilityState: "visible", addEventListener: (n, f) => { if (n === "visibilitychange") hoert = f; }, removeEventListener() {} };
    vi.stubGlobal("document", dok); vi.resetModules(); const T = await import("../storage.js"); (await import("../schalterKarte.js")).schalterLeserSetzen(() => karte);
    await T.sGet(KEY, []); srv.netzTot = true; let folge = false; const r = T.seriellesRepository(KEY, { async melden(x) { const l = await T.sGet(KEY, []); await T.sSet(KEY, [...l, x]); folge = true; } });
    beobachten(r.melden({ id: "neu" })); await zeit(1000); expect(folge).toBe(false);
    dok.visibilityState = "hidden"; hoert(); await zeit(50); expect(folge).toBe(true); expect(T.ausstehendeSchreibungen().some((x) => x.key === KEY)).toBe(true);
  });
  it("④e ohne Netz ist ein Zweifel kein « Abgelehnt » : die Eingabe wartet, der Geste endet, der Kollege bleibt", async () => {
    await S.sGet(KEY, []); srv.setze([{ id: "alt" }, { id: "kollege" }]); await expect(S.sSet(KEY, [{ id: "alt" }, { id: "erste" }])).rejects.toMatchObject({ kollision: true });
    vi.stubGlobal("navigator", { onLine: false }); const e = beobachten(repo.melden({ id: "neu" })); await zeit(500);
    expect(e.wert).toBe("gehalten"); expect(inDerFile()).toBe(true); expect((await S.sGet(KEY, [])).some((x) => x.id === "neu")).toBe(true);
    vi.stubGlobal("navigator", { onLine: true }); await S.ausstandSenden(); await zeit(3000); expect(srv.lies().map((x) => x.id).sort()).toEqual(["alt", "kollege", "neu"]);
  });
  it("④f der Geste liest zuerst woanders (Schicht im Plan) : auch das wartet keine 30 s", async () => {
    const P = "plan:week:21.12-27.12.26"; srv.tisch.set(P, { value: JSON.stringify({ tag: "x" }), version: 1 }); await S.sGet(P, null); await S.sGet(KEY, []); srv.lesenStumm = true; srv.netzTot = true;
    const r = S.seriellesRepository(KEY, { async tausch(x) { const w = await S.sGet(P, null); const l = await S.sGet(KEY, []); await S.sSet(KEY, [...l, { ...x, w: w && w.tag }]); } });
    const e = beobachten(r.tausch({ id: "neu" })); await zeit(6500); expect(e.wert).toBe("gehalten"); expect(inDerFile()).toBe(true);
  });
  it("④g die Tür des Plans vor « Nicht durchgeführt » wartet im Tunnel nicht ihre vollen 4 s, und gar nicht, wenn die Person geht", async () => {
    const e = beobachten(S.gesteFrist(4000).p); await zeit(2400); expect(e.wert).toBe("offen"); await zeit(200); expect(e.wert).toBe("gehalten");
    const z = beobachten(S.gesteFrist(4000).p); await zeit(450); expect(z.wert).toBe("gehalten");   // das Schweigen ist schon bekannt
    karte = {}; const a = beobachten(S.gesteFrist(4000).p); await zeit(3900); expect(a.wert).toBe("offen"); await zeit(200); expect(a.wert).toBe("gehalten");
  });
  it("④h das Schweigen steht fest : was der Geste nur liest und das Gerät nie hatte, gilt als « gefallen », wie ohne Netz ; seine eigene Liste nicht", async () => {
    await S.sGet(KEY, []); srv.lesenStumm = true; srv.netzTot = true; const wann = [];
    const r = S.seriellesRepository(KEY, { async tun(x) { const l = await S.sGet(KEY, []); const t0 = Date.now(); await S.sGet("state:elkontrolle", {}); wann.push(Date.now() - t0); await S.sSet(KEY, [...l, x]); } });
    beobachten(r.tun({ id: "neu" })); await zeit(3900); expect(wann[0]).toBeLessThan(1000); expect(inDerFile()).toBe(true);
  });
  it("④j das Schweigen steht fest, das Gerät antwortet langsam (40 ms) aus seinem Puffer : das ist keine Antwort des Netzes, die Kontrolle hält den Geste nicht wieder 30 s auf", async () => {
    const N = await import("../netzAntwort1226.js"); N._netzAntwortSetzen(1); await S.sGet(KEY, []); srv.netzTot = true; const echt = srv.speicher.get, wann = [];
    srv.speicher.get = (k) => (k === KEY ? new Promise((ok) => setTimeout(() => ok(echt(k)), 40)) : new Promise(() => {}));
    const r = S.seriellesRepository(KEY, { async tun(x) { const f = S.gesteFrist(4000); await f.p; const l = await S.sGet(KEY, []); const t0 = Date.now(); await S.sGet("state:elkontrolle", {}); wann.push(Date.now() - t0); await S.sSet(KEY, [...l, x]); } });
    beobachten(r.tun({ id: "neu" })); await zeit(3500); expect(wann[0]).toBeLessThan(1000); expect(inDerFile()).toBe(true); N._netzAntwortSetzen(null);
  });
  it("④k eine echte Antwort hebt das Schweigen auf", async () => {
    const N = await import("../netzAntwort1226.js"); N._netzAntwortSetzen(1); beobachten(S.gesteFrist(4000).p); await zeit(2600); expect(S.netzStummJetzt()).toBe(true);
    const echt = srv.speicher.get; srv.speicher.get = async (k) => { await N.mitNetzAntwort(async () => ({ status: 200 }))("x"); return echt(k); };
    await S.sGet(KEY, []); expect(S.netzStummJetzt()).toBe(false); N._netzAntwortSetzen(null);
  });
  it("④l die Person geht, bevor ein Schweigen feststeht : auch eine Lesung ohne Kopie (die Kontrolle) gibt die Hand zurück", async () => {
    let hoert = null; const dok = { visibilityState: "visible", addEventListener: (n, f) => { if (n === "visibilitychange") hoert = f; }, removeEventListener() {} };
    vi.stubGlobal("document", dok); vi.resetModules(); const T = await import("../storage.js"); (await import("../schalterKarte.js")).schalterLeserSetzen(() => karte);
    await T.sGet(KEY, []); srv.netzTot = true; const echt = srv.speicher.get; srv.speicher.get = (k) => (k === KEY ? echt(k) : new Promise(() => {}));
    const r = T.seriellesRepository(KEY, { async tun(x) { const l = await T.sGet(KEY, []); await T.sGet("state:elkontrolle", {}); await T.sSet(KEY, [...l, x]); } });
    beobachten(r.tun({ id: "neu" })); await zeit(1000); expect(T.ausstehendeSchreibungen().some((x) => x.key === KEY)).toBe(false);
    dok.visibilityState = "hidden"; hoert(); await zeit(50); expect(T.ausstehendeSchreibungen().some((x) => x.key === KEY)).toBe(true);
  });
  it("④i eine Prüfung VOR dem Ablegen (Adressen der Tankanfrage) hält höchstens 2,5 s auf ; AUS : wie bisher ; eine Antwort zählt", async () => {
    const e = beobachten(S.gesteHoechstens(new Promise(() => {}), "still").then((x) => { e2 = x; })); let e2 = null; await zeit(2600); expect(e.wert).toBe("gehalten"); expect(e2).toBe("still");
    expect(await S.gesteHoechstens(Promise.resolve("da"), "still")).toBe("da");
    karte = {}; const a = beobachten(S.gesteHoechstens(new Promise(() => {}), "still")); await zeit(40000); expect(a.wert).toBe("offen");
  });
  it("⑤ ohne datierte Kopie auf dem Gerät : die Grenze von vorher", async () => {
    srv.lesenStumm = true; beobachten(repo.melden({ id: "neu" })); await zeit(10000); expect(inDerFile()).toBe(false);
  });
  it("⑥ AUS : die Lesung eines Gestes wartet wie bisher", async () => {
    karte = {}; await S.sGet(KEY, []); srv.lesenStumm = true; beobachten(repo.melden({ id: "neu" })); await zeit(10000); expect(inDerFile()).toBe(false);
  });
});
