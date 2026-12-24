// ============================================================
//  P1 (24.12.2026) — PROJEKTE BEI EINER SERVERPANNE. Das echte Magasin (lib/storage.js, Team-Modus), die echten Gesten ; nur der
//  Server ist nachgebaut (Zeilen mit Version, Schreiben nur auf die gelesene Version). ERFUNDENE DATEN.
//   ① 503, Netz weg : die Geste wartet auf dem Gerät und kommt GENAU EINMAL an ;
//   ② Antwort verloren (der Server hat geschrieben, 503 kommt zurück) : ebenfalls genau einmal ;
//   ③ jemand anderes hat inzwischen geschrieben : beide Eingaben stehen da ;
//   ④ solange sie wartet, sagt der Schirm nie « ✓ » (ehrlichToast1224.js).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const NT = "state:nachtraege", PJ = "state:projekte", ML = "state:mehrleistungen";
const AKT = { name: "Testperson P", rolle: "projektmanager", drole: "projektmanager", droles: ["projektmanager"] };
const J = JSON.stringify;
const PROJEKT = { id: "p-1", titel: "Projekt Nord", kunde: "Kunde A", pnr: "P-1", lose: [], baustellen: [], anrs: [] };
const ALTER = { id: "n-0", projektId: "p-1", nr: "N-001", typ: "frei", betreff: "Alt", betrag: 10, menge: 0, status: "erfasst", ts: "2026-12-01T08:00:00.000Z", verlauf: [] };

function server() {
  const z = new Map(), schrieb = []; let art = "ok";
  const f = (s, m) => Object.assign(new Error(m), { status: s });
  const panne = () => (art === "netz" ? new TypeError("Failed to fetch") : f(503, "Service Unavailable (erfunden)"));
  return { z, schrieb, art: (a) => { art = a; }, wert: (k) => (z.has(k) ? JSON.parse(z.get(k).v) : null),
    fremd: (k, fn) => { const alt = z.get(k) || { v: "[]", n: 0 }; z.set(k, { v: J(fn(JSON.parse(alt.v))), n: alt.n + 1 }); },
    speicher: { kontoId: () => "konto-p", sitzungBeenden() {}, subscribe() { return () => {}; },
      async get(k) { if (art === "503" || art === "netz") throw panne(); return z.has(k) ? { value: z.get(k).v, version: z.get(k).n, da: true } : null; },
      async set(k, v, erw) {
        if (art === "503" || art === "netz") throw panne();
        const ist = z.get(k) ? z.get(k).n : null, soll = erw && erw.da ? erw.v : null;
        const da = z.get(k), nein = erw ? (erw.da ? soll !== ist : ist !== null) : !!da && da.v !== v;   // nie gelesen und die Zeile gibt es : Kollision (supabase.js, schreib_ohne_lesen)
        if (nein) throw Object.assign(new Error("Kollision"), { kollision: true, serverStand: { value: da.v, version: da.n, updated_at: null } });
        z.set(k, { v, n: (ist || 0) + 1 }); schrieb.push(k);
        if (art === "verloren") throw f(503, "Antwort verloren (erfunden)");
        return { version: (ist || 0) + 1 };
      } } };
}
const platte = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i], get length() { return m.size; } }; };

let S, R, T, srv;
beforeEach(async () => {
  srv = server(); srv.fremd(PJ, () => [PROJEKT]); srv.fremd(NT, () => [ALTER]); srv.fremd(ML, () => []);
  vi.stubGlobal("window", { addEventListener() {}, removeEventListener() {} }); vi.stubGlobal("localStorage", platte()); uhrenMerken(); vi.resetModules();
  S = await import("../../../lib/storage.js"); S.setDemo(false); window.storage = srv.speicher;
  (await import("../../../lib/verlauf.js")).setVerlaufAkteur(AKT);
  R = (await import("../repository.js")).projekteRepository; T = (await import("../nachtragTerrainRepository.js")).nachtragTerrainRepository;
  (await import("../../../data/backendFlag.js"))._readFromFuerBank({ "projekte:nachtrag_terrain_1208": "an" });
  for (const k of ["warn", "info", "error"]) vi.spyOn(console, k).mockImplementation(() => {});
});
// Jeder Fall räumt sein eigenes Magasin auf : dessen Uhren (Nachsenden 3 s nach der Anmeldung) weckten es sonst im nächsten Fall, wo es die Zeile der neuen Geste auf derselben Platte überschrieb.
const uhren = new Set();
const uhrenMerken = () => { const echt = globalThis.setTimeout; vi.stubGlobal("setTimeout", (fn, ms, ...a) => { const u = echt(fn, ms, ...a); uhren.add(u); return u; }); };
const auslaufen = async () => { const V = await import("../../../lib/verlauf.js"); srv.art("ok"); for (let i = 0; i < 3; i++) { await V.verlaufNachholen(); await new Promise((r) => setTimeout(r, 0)); } for (const u of uhren) clearTimeout(u); uhren.clear(); };
afterEach(async () => { await auslaufen(); vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const wartet = (k) => S.ausstehendeSchreibungen().some((x) => x.key === k);
const GESTEN = {
  "Nachtrag aus einem Los": [NT, () => R.nachtragErfassen({ projektId: "p-1", ref: "lv:los-1", typ: "budget", betreff: "Los 1", betrag: 50, positionen: [{ nr: "1.1", kurztext: "Kabel", einheit: "m", preis: 5, menge: 10 }] }, AKT), (l) => l.filter((n) => n.ref === "lv:los-1" && n.positionen.length === 1).length === 1 && l.length === 2],
  "Mehrleistung melden": [ML, () => T.mehrleistungMelden({ projektId: "p-1", baustelle: "Bf Nord", tag: "2026-12-20", menge: 3, einheit: "h", beschreibung: "Zusätzlich gestellt", clientRequestId: "m-1" }, AKT), (l) => l.length === 1 && l[0].clientRequestId === "m-1"],
  "Nachtrag erfassen": [NT, () => R.nachtragErfassen({ projektId: "p-1", betreff: "Kabel", betrag: 100, menge: 2, einheit: "St", clientRequestId: "g-1" }, AKT), (l) => l.filter((n) => n.betreff === "Kabel").length === 1 && l.length === 2],
  "Nachtrag einreichen": [NT, () => R.nachtragStatus("n-0", "pruefung", AKT), (l) => l.length === 1 && l[0].status === "pruefung" && l[0].verlauf.length === 1],
  "Projekt anlegen": [PJ, () => R.anlegen({ titel: "Projekt Süd", kunde: "Kunde B" }, AKT), (l) => l.filter((p) => p.titel === "Projekt Süd").length === 1 && l.length === 2],
  "Projekt ändern": [PJ, () => R.aendern("p-1", { kunde: "Kunde C" }, AKT), (l) => l.length === 1 && l[0].kunde === "Kunde C"],
};

describe("① ② genau einmal", () => {
  for (const [name, [key, geste, gut]] of Object.entries(GESTEN)) for (const art of ["503", "netz", "verloren"]) for (const gelesen of [true, false]) {
    it(`${name} · ${art} · ${gelesen ? "vorher gelesen" : "nie gelesen"}`, async () => {
      if (gelesen) { await S.sGet(PJ, []); await S.sGet(NT, []); await S.sGet(ML, []); }
      srv.art(art); let err = null; try { await geste(); } catch (e) { err = e; }
      if (!gelesen && name !== "Projekt ändern" && name !== "Nachtrag einreichen" && art !== "verloren") expect(err && err.message).toMatch(/^Keine Verbindung zum Server/);
      if (!gelesen && err) { srv.art("ok"); await S.ausstandSenden(); expect(srv.wert(key)).toEqual({ [PJ]: [PROJEKT], [NT]: [ALTER], [ML]: [] }[key]); return; }   // nichts gelesen : die Geste sagt es selbst, nichts Halbes kommt an
      expect(err).toBe(null); expect(wartet(key)).toBe(true);
      srv.art("ok"); await S.ausstandSenden(); await S.ausstandSenden();
      console.log(name, art, gelesen, J(S.ausstehendeSchreibungen()), J(srv.wert(key).map((x)=>x.betreff||x.titel))); expect(wartet(key)).toBe(false); expect(gut(srv.wert(key)), J(srv.wert(key))).toBe(true);
    });
  }
});
describe("③ jemand anderes schreibt während der Panne", () => {
  it("beide Nachträge stehen da, mit zwei Nummern", async () => {
    await S.sGet(NT, []); srv.art("503"); await R.nachtragErfassen({ projektId: "p-1", betreff: "Kabel", betrag: 100 }, AKT);
    srv.fremd(NT, (l) => [...l, { ...ALTER, id: "n-fremd", nr: "N-002", betreff: "Fremd" }]);
    srv.art("ok"); await S.ausstandSenden(); await S.ausstandSenden();
    await vi.waitFor(() => expect(srv.wert(NT).some((n) => n.nrVorlaeufig)).toBe(false));
    const l = srv.wert(NT); expect(l.map((n) => n.betreff).sort()).toEqual(["Alt", "Fremd", "Kabel"]); expect(new Set(l.map((n) => n.nr)).size, J(l.map((n) => n.nr))).toBe(3);
    expect(l.find((n) => n.id === "n-fremd").nr).toBe("N-002"); expect(l.find((n) => n.betreff === "Kabel").nrVorher).toBe("N-002");
  });
  it("zwei Gesten in derselben Panne: jede steht genau einmal da", async () => {
    await S.sGet(NT, []); srv.art("503"); const n = await R.nachtragErfassen({ projektId: "p-1", betreff: "Kabel", betrag: 100 }, AKT); await R.nachtragStatus(n.id, "pruefung", AKT);
    srv.art("ok"); await S.ausstandSenden(); await vi.waitFor(() => expect(srv.wert(NT).some((x) => x.nrVorlaeufig)).toBe(false));
    const k = srv.wert(NT).filter((x) => x.betreff === "Kabel"); expect(k).toHaveLength(1); expect(k[0].status).toBe("pruefung"); expect(k[0].verlauf).toHaveLength(1);
  });
  it("Glocke und Verlaufszeile der Geste kommen auch an, je einmal", async () => {
    await S.sGet(ML, []); srv.art("503"); const m = await GESTEN["Mehrleistung melden"][1](); await vi.waitFor(() => expect(wartet("state:notifv2")).toBe(true));
    const V = await import("../../../lib/verlauf.js"); const gemerkt = () => J(V.verlaufOffen()).includes(m.id) || wartet("state:eventlog");
    await vi.waitFor(() => expect(gemerkt(), "die Zeile liegt auf dem Gerät, nicht im Nichts").toBe(true));
    srv.art("ok"); await S.ausstandSenden(); await S.ausstandSenden();
    await V.verlaufNachholen(); await V.verlaufNachholen();   // die Datei des Journals : nach einem Fehlschlag wartet sie eine Minute, hier wird sie sofort nachgeholt ; zweimal, nichts doppelt
    expect(srv.wert("state:notifv2").filter((n) => n.typ === "mehrleistung_gemeldet")).toHaveLength(1);
    expect(srv.wert("state:eventlog").filter((e) => e.aktion === "mehrleistung_gemeldet" && J(e).includes(m.id))).toHaveLength(1);
  });
  it("niemand sonst hat geschrieben: die Nummer bleibt, nur die Marke geht", async () => {
    await S.sGet(NT, []); srv.art("netz"); const n = await R.nachtragErfassen({ projektId: "p-1", betreff: "Kabel", betrag: 100 }, AKT);
    srv.art("ok"); await S.ausstandSenden();
    await vi.waitFor(() => expect(srv.wert(NT).some((x) => x.nrVorlaeufig)).toBe(false));
    expect(srv.wert(NT).find((x) => x.betreff === "Kabel").nr).toBe(n.nr);
  });
});
describe("④ kein « ✓ » vor dem Server", () => {
  it("wartet → Wartesatz; angekommen → der Satz von vorher; Fehler und Sätze ohne Schreiben gehen durch", async () => {
    const { ehrlichToast } = await import("../ehrlichToast1224.js"); const { WARTET_TEXT } = await import("../../../lib/ehrlicheRueckmeldung.js");
    const gesagt = []; const toast = ehrlichToast((t, a) => gesagt.push([t, a]));
    await S.sGet(NT, []); srv.art("503"); await R.nachtragErfassen({ projektId: "p-1", betreff: "Kabel", betrag: 100 }, AKT);
    toast("Nachtrag erfasst ✓"); toast("Fehler", "err"); toast("PDF exportiert ✓");
    srv.art("ok"); await S.ausstandSenden(); await vi.waitFor(() => expect(wartet(NT)).toBe(false)); toast("Nachtrag erfasst ✓");
    expect(gesagt).toEqual([[WARTET_TEXT, "warn"], ["Fehler", "err"], ["PDF exportiert ✓", undefined], ["Nachtrag erfasst ✓", undefined]]);
  });
});
