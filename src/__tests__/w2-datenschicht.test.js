// ============================================================
//  26.10.2026 · W2 DATENSCHICHT — les bancs de régression des six constats
//  (audit A04, O02, S03, P03, P04, P14). Chaque bloc mesure le mécanisme
//  corrigé, sans DOM ni Supabase.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { QueryClient } from "@tanstack/react-query";
import { cacheIdentitaet, cacheIdentitaetVergessen } from "../data/queryClient.js";
import { sitzungsLeser, sitzungWartefrist } from "../lib/sitzung-erstlesung.js";
import { einzelLauf, leseBuendel, wochenBehalten, wochenGleich } from "../lib/refreshLauf.js";
import { relesenVereinen, zieleFuer, invalidierungFuer } from "../lib/echtzeitAbgleich.js";
import { tabellenBuendler } from "../data/realtimeTabellen.js";
import { karteBerechnen, karteQuelle, KARTE_REL } from "../../scripts/echtzeit-karte.mjs";
import { glockeZeilenSpeicher, zeilenSeit, ordnen } from "../modules/notifications/glockeZeilen.js";

const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

// ------------------------------------------------------------
describe("A04 — le cache TanStack suit l'identité", () => {
  beforeEach(() => cacheIdentitaetVergessen());
  const mitDaten = () => {
    const qc = new QueryClient();
    qc.setQueryData(["dokumente"], ["fiche de A"]);
    return qc;
  };
  it("le jeton renouvelé (même compte) ne vide rien", () => {
    const qc = mitDaten();
    expect(cacheIdentitaet("uid-A", qc)).toBe(true);   // première identité, cache non vide : on part propre
    qc.setQueryData(["dokumente"], ["fiche de A"]);
    expect(cacheIdentitaet("uid-A", qc)).toBe(false);
    expect(qc.getQueryData(["dokumente"])).toEqual(["fiche de A"]);
  });
  it("un autre compte, ou le départ, vide le cache et annule les lectures en vol", async () => {
    const qc = new QueryClient();
    cacheIdentitaet("uid-A", qc);
    let abgebrochen = false;
    const lauf = qc.fetchQuery({ queryKey: ["verwaltung", "uebersicht"], queryFn: ({ signal }) => new Promise((_, nein) => {
      signal.addEventListener("abort", () => { abgebrochen = true; nein(new Error("abort")); });
    }) }).catch(() => "weg");
    qc.setQueryData(["dokumente"], ["fiche de A"]);
    expect(cacheIdentitaet("uid-B", qc)).toBe(true);
    expect(qc.getQueryData(["dokumente"])).toBeUndefined();
    expect(await lauf).toBe("weg");
    expect(abgebrochen).toBe(true);
    qc.setQueryData(["dokumente"], ["fiche de B"]);
    expect(cacheIdentitaet(null, qc)).toBe(true);
    expect(qc.getQueryData(["dokumente"])).toBeUndefined();
  });
  it("AuthGate annonce l'identité aux deux portes de session et au départ subi", () => {
    const gate = lire("../AuthGate.jsx");
    expect(gate).toMatch(/kontoMelden\(kontoVonSitzung\(s\)\); cacheIdentitaet\(s && s\.user && s\.user\.id\)/);
    expect(gate).toMatch(/sitzungWarDa\.current = true; cacheIdentitaet\(data\.session/);
    expect(gate).toMatch(/setZustand\("laedt"\); cacheIdentitaet\(null\)/);
  });
});

// ------------------------------------------------------------
describe("O02 — la première lecture de session a son échéance", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());
  it("une lecture muette devient un silence NOMMÉ ; une réponse tardive passe quand même", async () => {
    const etats = [];
    let tenir;
    const leser = sitzungsLeser({ lesen: () => new Promise((ok) => { tenir = ok; }), still: (v) => etats.push(v), frist: () => 10_000 });
    const p = leser.lauf();
    await vi.advanceTimersByTimeAsync(9_999);
    expect(etats).toEqual([false]);
    await vi.advanceTimersByTimeAsync(2);
    expect(etats).toEqual([false, true]);
    tenir();
    await p;
    leser.ende();
  });
  it("un rejet est un silence nommé ; « Erneut versuchen » relance avec une échéance neuve", async () => {
    const etats = [];
    let n = 0;
    const leser = sitzungsLeser({ lesen: () => (++n === 1 ? Promise.reject(new Error("Lock")) : Promise.resolve()), still: (v) => etats.push(v), frist: () => 10_000 });
    await leser.lauf();
    expect(etats).toEqual([false, true]);
    await leser.lauf();
    await vi.advanceTimersByTimeAsync(20_000);
    expect(etats).toEqual([false, true, false]);   // la seconde a répondu : plus de silence
    expect(n).toBe(2);
  });
  it("hors ligne, l'échéance est courte", () => {
    expect(sitzungWartefrist({ online: false })).toBeLessThan(sitzungWartefrist({ online: true }));
  });
});

// ------------------------------------------------------------
describe("S03 — la borne de lecture coupe aussi le réseau", () => {
  let signale;
  beforeEach(() => {
    vi.useFakeTimers();
    signale = [];
    const m = new Map();
    vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; } });
    vi.stubGlobal("window", { storage: {
      get: (key, _frisch, opts) => { signale.push(opts && opts.signal); return new Promise(() => {}); },
      set: () => Promise.resolve({ version: 1 }),
    } });
    vi.resetModules();
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); });
  it("une lecture pendante est ABATTUE à l'échéance (AbortSignal), l'appelant reprend", async () => {
    const S = await import("../lib/storage.js");
    S.setDemo(false);
    const lesung = S.sGet("state:w2_s03", "repli");
    await vi.advanceTimersByTimeAsync(0);
    expect(signale).toHaveLength(1);
    expect(signale[0] && signale[0].aborted).toBe(false);
    await vi.advanceTimersByTimeAsync(30_001);
    expect(await lesung).toBe("repli");          // le chemin hors ligne d'avant
    expect(signale[0].aborted, "le fetch est coupé, pas seulement oublié").toBe(true);
  });
  it("les écritures ne sont PAS abandonnées, et la RPC de planning a sa borne", () => {
    const st = lire("../lib/storage.js");
    const schreib = st.slice(st.indexOf("function mitSchreibFrist(lauf,key){"), st.indexOf("function mitSchreibFrist(lauf,key){") + 600);
    expect(schreib).not.toMatch(/abort/i);
    const pl = lire("../data/repositories/planung.js");
    expect(pl).toMatch(/planLeseFrist\(\(sig\) => planAbbruch\(supabase\.rpc\("plan_woche_lesen"/);
    expect(pl).not.toMatch(/planLeseFrist\([^\n]*plan_woche_schreiben/);
    const sb = lire("../supabase.js");
    expect(sb).toMatch(/async get\(key, _frisch, opts\)/);
    expect(sb).toMatch(/\.eq\("key", key\), sig\)\.maybeSingle\(\)/);
  });
});

// ------------------------------------------------------------
describe("P03 — le rattrapage : une passe à la fois, lectures groupées, rien de redessiné pour rien", () => {
  it("einzelLauf : jamais deux passes en même temps ; les demandes pendant une passe n'en font qu'UNE", async () => {
    const laeufe = [];
    let aktiv = 0, maxAktiv = 0;
    const tenir = [];
    const refresh = einzelLauf(async (arg) => {
      aktiv++; maxAktiv = Math.max(maxAktiv, aktiv); laeufe.push(arg);
      await new Promise((ok) => tenir.push(ok));
      aktiv--;
    }, relesenVereinen);
    const a = refresh({ keys: ["state:conf"] });
    const b = refresh({ keys: ["state:wa"] });
    const c = refresh({ keys: ["plan:week:KW44"] });
    expect(b).toBe(c);
    expect(laeufe).toHaveLength(1);
    tenir.shift()();
    await a;
    await Promise.resolve(); await Promise.resolve();
    expect(laeufe).toHaveLength(2);
    expect(laeufe[1]).toEqual({ tout: false, keys: ["state:wa", "plan:week:KW44"] });
    tenir.shift()();
    await b;
    expect(maxAktiv).toBe(1);
    expect(relesenVereinen({ keys: ["a"] }, {})).toEqual({ tout: true, keys: [] });
  });
  it("leseBuendel : les lectures d'un même tour partent en une lecture par repli", async () => {
    const rufe = [];
    const g = leseBuendel(async (keys, fb) => { rufe.push([keys, fb]); return Object.fromEntries(keys.map((k) => [k, { k }])); });
    const r = await Promise.all([g("state:conf", {}), g("state:wa", {}), g("state:msgs", []), g("state:conf", {})]);
    expect(rufe).toEqual([[["state:conf", "state:wa"], {}], [["state:msgs"], []]]);
    expect(r[0]).toEqual({ k: "state:conf" });
    expect(r[3]).toEqual(r[0]);
    expect(r[3]).not.toBe(r[0]);   // deux lecteurs ne partagent jamais l'objet
  });
  it("wochenBehalten : une semaine inchangée garde son objet ; rien de changé → la même liste", () => {
    const alt = [{ tag: "KW43", b: [1] }, { tag: "KW44", b: [2] }];
    const gleich = wochenBehalten(alt, [{ tag: "KW43", b: [1] }, { tag: "KW44", b: [2] }]);
    expect(gleich).toBe(alt);
    const neu = wochenBehalten(alt, [{ tag: "KW43", b: [1] }, { tag: "KW44", b: [3] }]);
    expect(neu).not.toBe(alt);
    expect(neu[0]).toBe(alt[0]);
    expect(neu[1]).toEqual({ tag: "KW44", b: [3] });
    expect(wochenGleich(null, alt[0])).toBe(false);
  });
  it("App.jsx : refresh est un einzelLauf, l'index se lit par vagues, `lade` lit groupé", () => {
    const app = lire("../legacy/App.jsx");
    expect(app).toMatch(/const refresh=einzelLauf\(async\(change=\{\}\)=>\{/);
    expect(app).toMatch(/\},relesenVereinen\);/);
    expect(app).toMatch(/for\(const welle of inBloecken\(idx\|\|\[\],6\)\)\{const gelesen=await wochenLesen\(welle,\{basis:false,werfen:true\}\);/);   // S-INDEX-08 (32b) : la vague en une lecture groupée
    expect(app).not.toMatch(/for\(const tag of idx\|\|\[\]\)\{const w=await planungRepository\.readWeek/);
    expect(app).toMatch(/const wert=await gebuendelt\(k,fb\);/);
    const pl = lire("../data/repositories/planung.js");
    //  T44 (16.11, OUI nommé de M6 9b4q) : le seul mot « const » est retiré de
    //  la regex. P122 (plan:schreiben_eine_lesung, AUS) met cette lecture dans
    //  un `else` ; elle a donc perdu son `const`, mais elle est toujours là, et
    //  sous AUS c'est toujours elle qui tourne, au bit près. Ce que l'assertion
    //  protège — la RPC et la copie KV partent ENSEMBLE, pas en série — ne
    //  bouge pas. Rien d'autre n'est touché.
    expect(pl).toMatch(/\[w, ausKv\] = await Promise\.all\(\[tabellenLesen\(tag\), kv\.readWeek\(tag\)\]\);/);
  });
});

// ------------------------------------------------------------
describe("P04 — chaque clé nommée par le code a ses lecteurs, et la carte est à jour", () => {
  it("la carte générée est identique au relevé du code d'aujourd'hui", () => {
    const k = karteBerechnen();
    expect(k.offen, "une queryKey dont la racine n'a pas pu être lue").toEqual([]);
    expect(lire("../../" + KARTE_REL), "node scripts/echtzeit-karte.mjs").toBe(karteQuelle(k));
  });
  it("aucune clé nommée par le code ne retombe sur la relecture totale", () => {
    const k = karteBerechnen();
    const ohne = k.bekannt.map((s) => (s.endsWith("*") ? s.slice(0, -1) + "x" : s)).filter((s) => zieleFuer(s) === null);
    expect(ohne).toEqual([]);
  });
  it("une clé métier connue ne relance que ses lecteurs ; une clé inconnue garde la relecture freinée", () => {
    const r = invalidierungFuer({ keys: ["state:material"] });
    expect(r.alle).toBe(false);
    expect(r.queryKeys).toContainEqual(["material"]);
    expect(invalidierungFuer({ keys: ["plan:week:KW44"] }).alle).toBe(false);
    expect(invalidierungFuer({ keys: ["state:hinweise"] }).queryKeys).toEqual([["notifications"], ["postfach"]]);
    expect(zieleFuer("state:sentinelle")).toEqual([]);
    // 28.10.2026 · EXT-31 P04 (Entscheid Koordinator #38) : une clé inconnue ne relit plus tout — sa famille ou rien ; `tout` relit tout.
    expect(invalidierungFuer({ keys: ["state:w2_nirgends"] }).alle).toBe(false);
  });
  it("realtimeTabellen : une rafale d'événements → une invalidation par racine", () => {
    const uhr = []; const inv = [];
    let t = 0;
    const b = tabellenBuendler({ invalidieren: (q) => inv.push(q), setT: (f, ms) => { uhr.push({ f, ms }); return uhr.length; }, clearT: () => {}, jetztMs: () => t });
    for (let i = 0; i < 300; i++) b.melden("notifications");
    b.melden("schichten"); b.melden("zuweisungen");
    uhr[uhr.length - 1].f();
    expect(inv.sort()).toEqual(["bestaetigung", "notifications", "unbestaetigt"]);
  });
});

// ------------------------------------------------------------
describe("P14 — la cloche lit en incrémental, la lecture complète reste bornée et entière", () => {
  const zeile = (id, created_at, extra = {}) => ({ id, created_at, typ: "info", ...extra });
  it("1re lecture complète ; ensuite seulement le neuf, fusionné ; un retrait sort ; 10 min → complète", async () => {
    let t = Date.parse("2026-10-26T12:00:00Z");
    const s = glockeZeilenSpeicher({ jetzt: () => t });
    const voll = vi.fn(async () => [zeile("b", "2026-10-26T11:00:00Z"), zeile("a", "2026-10-26T10:00:00Z")]);
    const seit = vi.fn(async () => ({ zeilen: [zeile("c", "2026-10-26T11:59:00Z"), zeile("a", "2026-10-26T10:00:00Z", { zurueckgezogen_am: "x" }),
      zeile("b", "2026-10-26T11:00:00Z", { gelesen_am: "2026-10-26T11:58:00Z", updated_at: "2026-10-26T11:58:00Z" })] }));
    expect((await s.lesen("u", { voll, seit })).map((z) => z.id)).toEqual(["b", "a"]);
    t += 60_000;
    const zwei = await s.lesen("u", { voll, seit });
    expect(voll).toHaveBeenCalledTimes(1);
    expect(seit).toHaveBeenCalledTimes(1);
    expect(seit.mock.calls[0][0] < "2026-10-26T11:00:00Z").toBe(true);   // recouvrement
    expect(zwei.map((z) => z.id)).toEqual(["c", "b"]);
    expect(zwei[1].gelesen_am).toBe("2026-10-26T11:58:00Z");
    t += 10 * 60_000;
    await s.lesen("u", { voll, seit });
    expect(voll).toHaveBeenCalledTimes(2);
    s.vollFaellig();
    await s.lesen("u", { voll, seit });
    expect(voll).toHaveBeenCalledTimes(3);
  });
  it("sans colonne updated_at : retenu, lecture complète ; puis complète après chaque écriture de ce poste", async () => {
    const s = glockeZeilenSpeicher();
    const voll = vi.fn(async () => [zeile("a", "2026-10-26T10:00:00Z")]);
    const seit = vi.fn(async (_ab, mitUpd) => (mitUpd ? { zeilen: [], ohneSpalte: true } : { zeilen: [] }));
    await s.lesen("u", { voll, seit, stand: 0 });
    await s.lesen("u", { voll, seit, stand: 0 });
    expect(voll).toHaveBeenCalledTimes(2);
    await s.lesen("u", { voll, seit, stand: 0 });
    expect(seit.mock.calls.at(-1)[1]).toBe(false);
    expect(voll).toHaveBeenCalledTimes(2);
    await s.lesen("u", { voll, seit, stand: 1 });
    expect(voll).toHaveBeenCalledTimes(3);
  });
  it("une lecture partielle qui échoue retombe sur la complète", async () => {
    const s = glockeZeilenSpeicher();
    const voll = vi.fn(async () => [zeile("a", "2026-10-26T10:00:00Z")]);
    await s.lesen("u", { voll, seit: async () => { throw new Error("réseau"); } });
    await s.lesen("u", { voll, seit: async () => { throw new Error("réseau"); } });
    expect(voll).toHaveBeenCalledTimes(2);
  });
  it("zeilenSeit pagine jusqu'à une page VIDE (jamais d'arrêt sur une page courte)", async () => {
    const seiten = [[zeile("a", "x")], [zeile("b", "y")], []];
    const ranges = [];
    const kette = { select: () => kette, eq: () => kette, or: () => kette, gt: () => kette, is: () => kette, order: () => kette,
      range: (von, bis) => { ranges.push([von, bis]); return Promise.resolve({ data: seiten.shift(), error: null }); } };
    const r = await zeilenSeit({ from: () => kette }, "u", "2026-10-26T00:00:00Z");
    expect(r.zeilen.map((z) => z.id)).toEqual(["a", "b"]);
    expect(ranges).toEqual([[0, 999], [1, 1000], [2, 1001]]);
    expect(lire("../modules/notifications/glockeZeilen.js")).not.toMatch(/length\s*<\s*(SEITE|1000)/);
  });
  it("l'ordre rendu est celui du serveur (created_at desc, id asc)", () => {
    const l = [zeile("b", "2026-01-01"), zeile("a", "2026-01-01"), zeile("c", "2026-02-01")].sort(ordnen);
    expect(l.map((z) => z.id)).toEqual(["c", "a", "b"]);
  });
});
