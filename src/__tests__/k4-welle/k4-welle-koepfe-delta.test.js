// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 6 ;
//  Auflagen K4-PRÜFER-W #43 6521578784) — NACH DER EIGENEN FICHE KOMMT DER
//  KÖPFE-STAND NICHT GANZ NEU, SONDERN DER KOPF DIESER FICHE VOM SERVER.
//
//  Audit 33 H2 (`App.jsx:4424`, `kopfStand.js:67`) : die Menü-Köpfe laden nach
//  JEDER Schreibung von state:dokumente den ganzen Stand neu (Staging 3,88 MB).
//  Nach der EIGENEN Fiche (`dokument_setzen`, Version alt+1) fragt der Client
//  `dokumente_kopf_stand_fiche(id)` (20261031099600) : Kopf, Zahl, Stempel —
//  wie der SERVER sie hält. Nichts wird im Client nachgerechnet.
//   ① eigene Fiche geändert : kein Stand-RPC (ROT VORHER : 1), Köpfe = Server ;
//   ② eigene Fiche neu (angehängt) : kein Stand-RPC, Zahl vom Server ;
//   ③ R1 — der Server näht still um (trg_15 : Kundenmodus/MA-Gerät) : die
//     Köpfe zeigen, was der SERVER trägt, nicht die gesendete Fiche ;
//   ④ R2 — nach dem Nähen : gleiche Version, andere Uhrzeit → neu gelesen
//     (beim ERSTEN Blick ; die Uhrzeit kommt vom Server) ;
//   ⑤ Wächter `letzter.version !== vor` : der gehaltene Stand ist älter als
//     die Version, auf die wir schrieben → neu gelesen (fremde Fiche sichtbar) ;
//   ⑥ Wächter `nach !== vor + 1` : zwischen vor und nach schrieb ein anderer →
//     neu gelesen (fremde Änderung sichtbar) ;
//   Gegenproben : ⑦ `cas: fiche` ; ⑧ ganze Liste ; ⑨ Server-Stand nicht frisch
//     (frisch:false) ; ⑩ Tür fehlt (PGRST202) → neu gelesen, wie vorher.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn, args) => { rpcLog.aufrufe.push(fn); const a = rpcLog.antwort; return typeof a === "function" ? a(fn, args) : a; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const EIN = "dokumente_koepfe_stand_lesen";
const FICHE = "dokumente_kopf_stand_fiche";
const KEY = "state:dokumente";
let W; let K;

/** Schein-Regel des Servers (die echte prüft die PGlite-Bank) : Kopf ohne tabellen, Zahl = offene Pflicht. */
const kopf = (d) => { const { tabellen: _t, ...r } = d; void _t; return r; };
const pflicht = (d) => Array.isArray(d.zuErgaenzen) && d.zuErgaenzen.some((z) => z && z.pflicht === true);

function welt() {
  const lager = new Map();
  let uhr = 0;
  const stempel = () => new Date(Date.UTC(2026, 9, 30, 12, 0, ++uhr)).toISOString();
  const W0 = {
    konto: "konto-a", lager, casFiche: false, umnaehen: null, sprung: null, standFrisch: true, tuerFehlt: false,
    legen(k, w, { gleicheVersion = false } = {}) {
      const alt = lager.get(k);
      lager.set(k, { value: JSON.stringify(w), version: gleicheVersion && alt ? alt.version : (alt ? alt.version : 0) + 1, am: stempel() });
    },
    liste() { return JSON.parse(lager.get(KEY).value); },
  };
  W0.st = {
    kontoId() { return W0.konto; },
    async get(k) { const z = lager.get(k); return z ? { value: z.value, version: z.version, am: z.am, da: true } : null; },
    async set(k, v) { const z = lager.get(k); lager.set(k, { value: v, version: (z ? z.version : 0) + 1, am: stempel() }); return { version: lager.get(k).version }; },
    // dokument_setzen : die Fiche an ihrer Stelle (oder angehängt), Version + 1 ; `umnaehen` = trg_15 ; `sprung` = ein anderer schrieb dazwischen
    async setTeil(k, v, erw, teil) {
      const z = lager.get(k);
      if (!erw || erw.v == null || !z) return W0.st.set(k, v);
      const l = JSON.parse(z.value);
      let plus = 1;
      if (W0.sprung) { W0.sprung(l); plus = 2; }
      const dok = W0.umnaehen ? W0.umnaehen(teil.dok) : teil.dok;
      const i = l.findIndex((d) => d && d.id === dok.id);
      if (i >= 0) l[i] = dok; else l.push(dok);
      lager.set(k, { value: JSON.stringify(l), version: z.version + plus, am: stempel() });
      return W0.casFiche ? { version: z.version + plus, cas: "fiche" } : { version: z.version + plus, teil: true };
    },
    subscribe() { return () => {}; },
    async kopf(k) { const z = lager.get(k); return z ? { version: z.version, am: z.am, da: true } : { version: null, am: null, da: false }; },
  };
  return W0;
}
/** Die zwei Türen, für die aktuelle Zeile. */
const server = () => (fn, args) => {
  const z = W.lager.get(KEY); const l = JSON.parse(z.value);
  if (fn === EIN) return { data: { liste: l.map(kopf), n: l.filter(pflicht).length, version: z.version, am: z.am }, error: null };
  if (fn === FICHE) {
    if (W.tuerFehlt) return { data: null, error: { code: "PGRST202" }, status: 404 };
    if (!W.standFrisch) return { data: { version: z.version, am: z.am, frisch: false }, error: null };
    const ids = l.map((d) => d.id);
    const pos = ids.indexOf(args.p_id);
    return { data: { version: z.version, am: z.am, frisch: true, n: l.filter(pflicht).length, laenge: l.length,
      pos: pos < 0 ? null : pos, kopf: pos < 0 ? null : kopf(l[pos]) }, error: null };
  }
  return { data: null, error: { code: "unerwartet" } };
};
const KATALOG = [
  { id: "a", vorlage: "V", felder: { anr: "A" }, tabellen: [[1, 2]], zuErgaenzen: [{ feld: "k", pflicht: true }] },
  { id: "b", vorlage: "V", zuErgaenzen: [{ feld: "k", pflicht: false }] },
];
async function aufbauen(katalog = KATALOG) {
  W = welt();
  const m = new Map();
  vi.stubGlobal("window", { storage: W.st });
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
  vi.resetModules();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  K = await import("../../lib/dokument/koepfe.js");
  const Z = await import("../../lib/dokument/serverZaehler.js");
  const { normDokument } = await import("../../lib/dokument/objekt.js");
  W.legen(KEY, katalog);
  rpcLog.antwort = server();
  await S.sGet(KEY, []);                    // die Version der Zeile ist dem Schreiber bekannt
  await K.dokumenteKoepfe();                // der Stand ist gehalten
  const wahrheit = () => server()(EIN).data.liste.map(normDokument).filter(Boolean);
  return { S, Z, wahrheit };
}
const ein = () => rpcLog.aufrufe.filter((x) => x === EIN).length;
const schreiben = async (S, dok) => { const l = W.liste(); const i = l.findIndex((d) => d.id === dok.id); if (i >= 0) l[i] = dok; else l.push(dok); await S.sSet(KEY, l, { dok }); };
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("K4-WELLE · Köpfe-Delta nach der eigenen Fiche, Kopf vom Server", () => {
  it("① eigene Fiche geändert : kein Stand-RPC (vorher 1), Köpfe und Zahl = Server", async () => {
    const { S, Z, wahrheit } = await aufbauen();
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V", felder: { lnNr: "7" }, tabellen: [[3]], zuErgaenzen: [{ feld: "k", pflicht: true }] });
    expect(await K.dokumenteKoepfe()).toEqual(wahrheit());
    expect(await Z.serverZaehlen("offenePflicht", {})).toBe(2);
    expect(ein()).toBe(n0);
    expect(rpcLog.aufrufe.filter((x) => x === FICHE)).toHaveLength(1);
  });

  it("② eigene Fiche neu : angehängt, Zahl vom Server, kein Stand-RPC", async () => {
    const { S, Z, wahrheit } = await aufbauen();
    const n0 = ein();
    await schreiben(S, { id: "c", vorlage: "V", zuErgaenzen: [{ feld: "x", pflicht: true }] });
    expect(await K.dokumenteKoepfe()).toEqual(wahrheit());
    expect(await Z.serverZaehlen("offenePflicht", {})).toBe(2);
    expect(ein()).toBe(n0);
  });

  it("③ R1 : der Server näht still um — die Köpfe zeigen den Server, nicht die gesendete Fiche", async () => {
    const { S, wahrheit } = await aufbauen();
    W.umnaehen = (d) => ({ ...d, unterschriften: [] });   // trg_15 : die Unterschrift fällt weg, dokument_setzen sagt ok
    await schreiben(S, { id: "b", vorlage: "V", unterschriften: [{ zone: "auftraggeber", name: "Kunde", zeit: "2026-10-30T10:00:00Z", bild: "data:image/png;base64,AAAA" }] });
    const koepfe = await K.dokumenteKoepfe();
    expect(koepfe).toEqual(wahrheit());
    expect((koepfe.find((d) => d.id === "b").unterschriften || []).filter((u) => u && u.zone === "auftraggeber")).toHaveLength(0);
  });

  it("④ R2 : nach dem Nähen gleiche Version, andere Uhrzeit → beim ersten Blick neu gelesen", async () => {
    const { S, wahrheit } = await aufbauen();
    await schreiben(S, { id: "b", vorlage: "V2" });
    await new Promise((r) => setTimeout(r, 0));
    W.legen(KEY, [...W.liste().slice(0, 1).map((d) => ({ ...d, vorlage: "FREMD" })), ...W.liste().slice(1)], { gleicheVersion: true });
    const n0 = ein();
    expect(await K.dokumenteKoepfe()).toEqual(wahrheit());
    expect(ein()).toBe(n0 + 1);
  });

  it("⑤ Wächter letzter.version !== vor : gehaltener Stand älter → neu gelesen, fremde Änderung sichtbar", async () => {
    const { S, wahrheit } = await aufbauen();
    W.legen(KEY, W.liste().map((d) => (d.id === "a" ? { ...d, vorlage: "FREMD" } : d)));   // ein anderer, gleiche Länge
    await S.sGet(KEY, []);                                                                     // der Schreiber kennt die neue Version, die Köpfe nicht
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V2" });
    const koepfe = await K.dokumenteKoepfe();
    expect(koepfe).toEqual(wahrheit());
    expect(koepfe.find((d) => d.id === "a").vorlage).toBe("FREMD");
    expect(ein()).toBe(n0 + 1);
  });

  it("⑥ Wächter nach !== vor + 1 : dazwischen schrieb ein anderer → neu gelesen, fremde Änderung sichtbar", async () => {
    const { S, wahrheit } = await aufbauen();
    W.sprung = (l) => { l[0] = { ...l[0], vorlage: "FREMD" }; };
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V2" });
    const koepfe = await K.dokumenteKoepfe();
    expect(koepfe).toEqual(wahrheit());
    expect(koepfe.find((d) => d.id === "a").vorlage).toBe("FREMD");
    expect(ein()).toBe(n0 + 1);
  });

  it("⑦ Gegenprobe : cas: fiche → neu gelesen", async () => {
    const { S } = await aufbauen();
    const n0 = ein();
    W.casFiche = true;
    await schreiben(S, { id: "b", vorlage: "V2" });
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑧ Gegenprobe : ganze Liste geschrieben → neu gelesen", async () => {
    const { S } = await aufbauen();
    const n0 = ein();
    await S.sSet(KEY, [...W.liste(), { id: "e", vorlage: "V" }]);
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑨ Gegenprobe : Server-Stand nicht frisch → neu gelesen", async () => {
    const { S, wahrheit } = await aufbauen();
    W.standFrisch = false;
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V2" });
    expect(await K.dokumenteKoepfe()).toEqual(wahrheit());
    expect(ein()).toBe(n0 + 1);
  });

  it("⑩ Gegenprobe : Tür fehlt (Server von vorher) → neu gelesen, danach nicht mehr gefragt", async () => {
    const { S } = await aufbauen();
    W.tuerFehlt = true;
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V2" });
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
    await schreiben(S, { id: "b", vorlage: "V3" });
    await K.dokumenteKoepfe();
    expect(rpcLog.aufrufe.filter((x) => x === FICHE)).toHaveLength(1);
  });
});
