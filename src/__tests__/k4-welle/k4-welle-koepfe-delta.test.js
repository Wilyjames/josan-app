// ============================================================
//  K4-GPT-PERF-WELLE · 30.10.2026 (Koordinator #43 6517876057, Punkt 6) —
//  NACH DER EIGENEN FICHE-SCHREIBUNG KOMMT DER KÖPFE-STAND NICHT GANZ NEU.
//
//  Audit 33 H2 (`App.jsx:4424`, `kopfStand.js:67`) : die Menü-Köpfe (master,
//  chefin, teamleiter, lnb, qm) laden nach JEDER Schreibung von
//  state:dokumente den ganzen Stand neu (Staging 3,88 MB, Prod ≈ 1,4 MB).
//  Für die EIGENE Schreibung einer Fiche (`dokument_setzen`) weiß der Client
//  alles, was der Server-Auslöser trg_97 rechnet : die Fiche, die alte und die
//  neue Version. Ist die neue Version genau alt + 1 und der gehaltene Stand der
//  von alt, ersetzt der Client die Kopfzeile selbst (dieselbe Regel :
//  `dokumentKopf`, `dokument_offene_pflicht`) — der nächste Leser fragt nur die
//  Tête der Zeile (`sKopf`, wenige Bytes). Ohne Migration.
//   ① eigene Fiche geändert : 0 Stand-RPC mehr (ROT VORHER : 1), Köpfe und
//     Zahl = was der Server rechnet ;
//   ② eigene Fiche neu (angehängt) : 0 Stand-RPC mehr, Zahl +1 ;
//   Gegenproben (es wird neu gelesen, wie vorher) :
//   ③ `cas: fiche` (jemand schrieb dazwischen) ;
//   ④ die Schreibung eines anderen danach (Version springt) ;
//   ⑤ ganze Liste geschrieben (kein `dokument_setzen`) ;
//   ⑥ Id doppelt im Stand : kein Flicken ;
//   ⑦ nach dem Flicken : gleiche Version, andere Uhrzeit (Upsert ohne
//     Version) → beim ZWEITEN Blick neu gelesen.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

const rpcLog = vi.hoisted(() => ({ aufrufe: [], antwort: null }));
vi.mock("../../supabase.js", () => ({
  supabase: { rpc: async (fn) => { rpcLog.aufrufe.push(fn); const a = rpcLog.antwort; return typeof a === "function" ? a(fn) : a; } },
}));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const EIN = "dokumente_koepfe_stand_lesen";
const KEY = "state:dokumente";
let W; let K;

/** dokument_offene_pflicht (20261030240000), für die Schein-Basis. */
const sqlTrim = (s) => s.replace(/^ +| +$/g, "");
const txt = (v) => (v == null ? "" : typeof v === "string" ? v : JSON.stringify(v));
function pflichtOffen(d) {
  if (!d || typeof d !== "object" || Array.isArray(d) || !Array.isArray(d.zuErgaenzen)) return false;
  return d.zuErgaenzen.some((x) => x && typeof x === "object" && !Array.isArray(x)
    && (sqlTrim(txt(x.feld)) !== "" || sqlTrim(txt(x.label)) !== "")
    && (typeof x.pflicht === "boolean" ? x.pflicht : typeof x.pflicht === "string" ? x.pflicht !== "" : typeof x.pflicht === "number" ? x.pflicht !== 0 : !!x.pflicht && typeof x.pflicht === "object")
    && !(x.quittung && typeof x.quittung === "object" && !Array.isArray(x.quittung) && sqlTrim(txt(x.quittung.motiv)) !== ""));
}

function welt() {
  const lager = new Map();
  let uhr = 0;
  const stempel = () => new Date(Date.UTC(2026, 9, 30, 12, 0, ++uhr)).toISOString();
  const W0 = {
    konto: "konto-a", lager, casFiche: false,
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
    // dokument_setzen : die Fiche an ihrer Stelle (oder angehängt), Version + 1
    async setTeil(k, v, erw, teil) {
      const z = lager.get(k);
      if (!erw || erw.v == null || !z) return W0.st.set(k, v);
      if (erw.v !== z.version && !W0.casFiche) return W0.st.set(k, v);
      const l = JSON.parse(z.value);
      const i = l.findIndex((d) => d && d.id === teil.dok.id);
      if (i >= 0) l[i] = teil.dok; else l.push(teil.dok);
      lager.set(k, { value: JSON.stringify(l), version: z.version + 1, am: stempel() });
      return W0.casFiche ? { version: z.version + 1, cas: "fiche" } : { version: z.version + 1, teil: true };
    },
    subscribe() { return () => {}; },
    async kopf(k) { const z = lager.get(k); return z ? { version: z.version, am: z.am, da: true } : { version: null, am: null, da: false }; },
  };
  return W0;
}
/** Die Tür : der Stand für die Zeile, wie trg_97 ihn rechnet. */
const server = () => (fn) => {
  if (fn !== EIN) return { data: null, error: { code: "unerwartet" } };
  const z = W.lager.get(KEY); const l = JSON.parse(z.value);
  return { data: { liste: l.map((d) => K.dokumentKopf(d)), n: l.filter(pflichtOffen).length, version: z.version, am: z.am }, error: null };
};
const KATALOG = [
  { id: "a", vorlage: "V", felder: { anr: "A", geheim: "x" }, tabellen: [[1, 2]], zuErgaenzen: [{ feld: "k", pflicht: true }] },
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
  W.legen(KEY, katalog);
  rpcLog.antwort = server();
  await S.sGet(KEY, []);                    // die Version der Zeile ist dem Schreiber bekannt
  await K.dokumenteKoepfe();                // der Stand ist gehalten
  return { S, Z };
}
const ein = () => rpcLog.aufrufe.filter((x) => x === EIN).length;
const erwartet = () => server()(EIN).data;
const schreiben = async (S, dok) => { const l = W.liste(); const i = l.findIndex((d) => d.id === dok.id); if (i >= 0) l[i] = dok; else l.push(dok); await S.sSet(KEY, l, { dok }); };
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); rpcLog.aufrufe = []; rpcLog.antwort = null; });

describe("K4-WELLE · Köpfe-Delta nach der eigenen Fiche", () => {
  it("① eigene Fiche geändert : kein Stand-RPC mehr (vorher 1), Köpfe und Zahl wie beim Server", async () => {
    const { S, Z } = await aufbauen();
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V", felder: { lnNr: "7", weg: 1 }, tabellen: [[3]], zuErgaenzen: [{ feld: "k", pflicht: "ja" }] });
    const koepfe = await K.dokumenteKoepfe();
    const n = await Z.serverZaehlen("offenePflicht", {});
    expect(ein()).toBe(n0);
    const soll = erwartet();
    expect(koepfe.map((d) => d.id)).toEqual(["a", "b"]);
    expect(koepfe[1].felder).toEqual({ lnNr: "7" });
    const { normDokument } = await import("../../lib/dokument/objekt.js");
    expect(koepfe).toEqual(soll.liste.map(normDokument).filter(Boolean));   // = was ein neues Lesen der Tür ergäbe
    expect(n).toBe(soll.n);
    expect(n).toBe(2);
  });

  it("② eigene Fiche neu : angehängt, Zahl + 1, kein Stand-RPC", async () => {
    const { S, Z } = await aufbauen();
    const n0 = ein();
    await schreiben(S, { id: "c", vorlage: "V", zuErgaenzen: [{ label: "L", pflicht: 1 }] });
    expect((await K.dokumenteKoepfe()).map((d) => d.id)).toEqual(["a", "b", "c"]);
    expect(await Z.serverZaehlen("offenePflicht", {})).toBe(2);
    expect(ein()).toBe(n0);
  });

  it("③ Gegenprobe : cas: fiche → neu gelesen", async () => {
    const { S } = await aufbauen();
    const n0 = ein();
    W.casFiche = true;
    await schreiben(S, { id: "b", vorlage: "V2" });
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("④ Gegenprobe : die Schreibung eines anderen danach → neu gelesen", async () => {
    const { S } = await aufbauen();
    await schreiben(S, { id: "b", vorlage: "V2" });
    await K.dokumenteKoepfe();
    const n0 = ein();
    W.legen(KEY, [...W.liste(), { id: "d", vorlage: "V" }]);
    expect((await K.dokumenteKoepfe()).map((d) => d.id)).toEqual(["a", "b", "d"]);
    expect(ein()).toBe(n0 + 1);
  });

  it("⑤ Gegenprobe : ganze Liste geschrieben → neu gelesen", async () => {
    const { S } = await aufbauen();
    const n0 = ein();
    await S.sSet(KEY, [...W.liste(), { id: "e", vorlage: "V" }]);
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑥ Gegenprobe : Id doppelt im Stand → kein Flicken, neu gelesen", async () => {
    const { S } = await aufbauen([...KATALOG, { id: "b", vorlage: "Doppel" }]);
    const n0 = ein();
    await schreiben(S, { id: "b", vorlage: "V3" });
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });

  it("⑦ Gegenprobe : nach dem Flicken gleiche Version, andere Uhrzeit → beim zweiten Blick neu gelesen", async () => {
    const { S } = await aufbauen();
    await schreiben(S, { id: "b", vorlage: "V2" });
    await K.dokumenteKoepfe();
    const n0 = ein();
    W.legen(KEY, W.liste(), { gleicheVersion: true });
    await K.dokumenteKoepfe();
    expect(ein()).toBe(n0 + 1);
  });
});
