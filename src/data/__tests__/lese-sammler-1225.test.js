// LOTS-VILLE · 25.12.2026 (HOTFIX) — der Sammler : weniger Anfragen, dieselben Antworten, keine Lesung verloren.
import { beforeEach, describe, expect, it } from "vitest";
import { _leitungFuerBank, eilig, leitungAbwarten, leitungSchwach, MAX, sammelAnfrage, sammelFetch, sammelForm, sammelTeil } from "../leseSammler.js";

const B = "https://x.supabase.co/rest/v1/", K = { headers: { authorization: "Bearer a", apikey: "k" } }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
const ZEILEN = Object.fromEntries(["state:a", "state:b", "state:c", "app:stammdaten"].map((k, i) => [k, { key: k, value: `"w${i}"`, version: i + 1, updated_at: "2026-12-25T10:00:00Z" }]));
/** Ein Server, der die Anfragen wie PostgREST beantwortet (nur, was der Sammler und die App schicken). */
function server({ zeilen = ZEILEN, stoerung = () => null, ms = 0 } = {}) {
  const l = []; const f = async (u, o = {}) => {
    const url = String(u), m = o.method || "GET", b = o.body ? JSON.parse(o.body) : null; l.push({ url: decodeURIComponent(url.replace(/\+/g, " ")), m, b, o }); if (ms) await warte(ms); if (o.signal && o.signal.aborted) throw Object.assign(new Error("aborted"), { name: "AbortError" });
    const s = stoerung(url, b, l.length); if (s instanceof Error) throw s; if (s) return new Response(s.body || "{}", { status: s.status }); const gut = (x) => new Response(JSON.stringify(x), { status: 200, headers: { "content-type": "application/json" } }), pfad = url.slice(B.length);
    if (pfad.startsWith("rpc/plan_wochen_lesen")) return gut(Object.fromEntries(b.p_tags.map((t) => [t, t === "leer" ? { woche: null, gelesen: null, version: null } : { woche: { t }, gelesen: { struktur: t }, version: 1 }])));
    if (pfad.startsWith("rpc/plan_woche_lesen")) return gut({ woche: { t: b.p_tag }, gelesen: { struktur: b.p_tag }, version: 1 });
    if (pfad.startsWith("rpc/app_state_eigen_viele_lesen")) return gut(Object.fromEntries(b.p_keys.map((k) => [k, zeilen[k] ? { value: zeilen[k].value, version: zeilen[k].version } : null])));
    if (pfad.startsWith("rpc/app_state_eigen_lesen")) return gut(zeilen[b.p_key] ? { value: zeilen[b.p_key].value, version: zeilen[b.p_key].version } : null);
    if (pfad.startsWith("rpc/planspiel_buendel_lesen_1223")) return gut(b.p_rufe.map((x) => (x.f === "zwilling_soll_lesen" ? { ok: false, code: "spaeter", message: "einzeln lesen" } : { ok: true, d: { f: x.f, a: x.a } })));
    if (/^rpc\/(zwilling|netz)_/.test(pfad)) return gut({ f: pfad.slice(4), a: b });
    if (pfad.startsWith("rpc/kv_")) return gut(b.p_keys.map((key, i) => ({ key, da: !!zeilen[key], value: b.p_versionen && zeilen[key] && b.p_versionen[i] === zeilen[key].version ? null : zeilen[key]?.value ?? null })));
    const q = new URLSearchParams(pfad.split("?")[1]), k = q.get("key"), keys = k.startsWith("eq.") ? [k.slice(3)] : k.slice(4, -1).split(",").map((x) => x.replace(/"/g, "")), v = q.get("version"), or = q.get("or"), sp = q.get("select").split(",");
    const passt = (z) => { if (v && String(z.version) === v.slice(4)) return false; if (!or) return true; const frei = /key\.in\.\(([^)]*)\)/.exec(or); if (frei && frei[1].replace(/"/g, "").split(",").includes(z.key)) return true; const e = new RegExp(`key\\.eq\\."${z.key}",version\\.neq\\.(\\d+)`).exec(or); return !!e && String(z.version) !== e[1]; };
    return gut(keys.map((x) => zeilen[x]).filter(Boolean).filter(passt).map((z) => Object.fromEntries(sp.map((x) => [x, z[x]]))));
  }; return { f, l };
}
const get = (f, key, mehr = "", select = "value,version,updated_at", o = K) => f(`${B}app_state?select=${encodeURIComponent(select)}&key=${encodeURIComponent(key)}${mehr}`, o).then((r) => r.json()), ruf = (f, n, b, o = K) => f(`${B}rpc/${n}`, { ...o, method: "POST", body: JSON.stringify(b) }).then((r) => r.json());

describe("lese-sammler 1225", () => {
  beforeEach(() => _leitungFuerBank());
  it("jemand wartet auf sein « Ja » : auch bei schwacher Leitung das kurze Fenster ; danach wieder das lange (A1, 26.12.)", async () => {
    _leitungFuerBank(Date.now() + 60000); const A = server(), f = sammelFetch(A.f), dauer = async (n) => { const t = performance.now(); for (let i = 0; i < n; i += 1) await get(f, "eq.state:a"); return performance.now() - t; };
    expect(await dauer(1)).toBeGreaterThan(380); const frei = eilig(); expect(await dauer(6)).toBeLessThan(380); expect(A.l).toHaveLength(7);
    const vorher = A.l.length; await Promise.all([get(f, "eq.state:a"), get(f, "eq.state:b"), get(f, "eq.state:c")]); expect(A.l.length - vorher).toBe(1);   // gesammelt wird weiter
    frei(); frei(); expect(await dauer(1)).toBeGreaterThan(380);
    const wartet = get(f, "eq.state:b"), t = performance.now(), los = eilig(); const [x, y] = await Promise.all([wartet, get(f, "eq.state:c")]); expect(performance.now() - t).toBeLessThan(300); expect([x[0].value, y[0].value]).toEqual(['"w1"', '"w2"']); los();   // eine Lesung im Hintergrund hält das « Ja » nicht auf
  });
  it("dreißig einzelne Schlüssel, eine Anfrage ; jede Antwort wie allein", async () => {
    const zeilen = Object.fromEntries([...Array(30).keys()].map((i) => [`state:s${i}`, { key: `state:s${i}`, value: `"${i}"`, version: i, updated_at: "z" }])), A = server({ zeilen }), E = server({ zeilen }), f = sammelFetch(A.f);
    const keys = [...Object.keys(zeilen), "state:fehlt"], zusammen = await Promise.all(keys.map((k) => get(f, "eq." + k))), einzeln = await Promise.all(keys.map((k) => get(E.f, "eq." + k)));
    expect(zusammen).toEqual(einzeln); expect(zusammen.at(-1)).toEqual([]); expect([A.l.length, E.l.length]).toEqual([1, 31]);
  });
  it("nur, wenn neu : die Bedingung jeder Lesung gilt für sie allein, auch neben einer ohne Bedingung", async () => {
    const A = server(), f = sammelFetch(A.f), l = await Promise.all([get(f, "eq.state:a", "&version=neq.1"), get(f, "eq.state:b", "&version=neq.1"), get(f, "in.(state:c,state:fehlt)", "", "key,value,version,updated_at"), get(f, "eq.state:a", "", "value")]);
    expect(l).toEqual([[], [{ value: '"w1"', version: 2, updated_at: ZEILEN["state:b"].updated_at }], [ZEILEN["state:c"]], [{ value: '"w0"' }]]); expect(A.l).toHaveLength(1);
  });
  it("Köpfe tragen nie den Wert ; Zeilen und Köpfe reisen getrennt", async () => {
    const A = server(), f = sammelFetch(A.f), da = "&value=not.is.null"; const l = await Promise.all([get(f, "eq.state:a", da, "version,updated_at"), get(f, "eq.state:b", da, "version,updated_at"), get(f, "eq.state:c")]);
    expect(l[0]).toEqual([{ version: 1, updated_at: ZEILEN["state:a"].updated_at }]); expect(A.l).toHaveLength(2); expect(A.l[0].url).toContain("select=key,version,updated_at&"); expect(A.l[0].url).toContain("value=not.is.null");
  });
  it("Wochen einzeln und als Liste : eine Anfrage, dieselbe Form", async () => {
    const A = server(), f = sammelFetch(A.f); const l = await Promise.all([ruf(f, "plan_woche_lesen", { p_tag: "w1" }), ruf(f, "plan_woche_lesen", { p_tag: "leer" }), ruf(f, "plan_wochen_lesen", { p_tags: ["w1", "w2"] })]);
    expect(l[0]).toEqual({ woche: { t: "w1" }, gelesen: { struktur: "w1" }, version: 1 }); expect(l[1].woche).toBeNull(); expect(Object.keys(l[2])).toEqual(["w1", "w2"]); expect(A.l.map((x) => [x.url, x.b])).toEqual([[B + "rpc/plan_wochen_lesen", { p_tags: ["w1", "leer", "w2"] }]]);
  });
  it("die Schlüssellisten der Türen ; der eigene Teil, einzeln und viele", async () => {
    const A = server(), f = sammelFetch(A.f); const l = await Promise.all([ruf(f, "kv_tabellen_lesen", { p_keys: ["state:a"] }), ruf(f, "kv_tabellen_lesen", { p_keys: ["state:b", "state:a"] }), ruf(f, "app_state_eigen_lesen", { p_key: "state:c" }), ruf(f, "app_state_eigen_viele_lesen", { p_keys: ["state:a", "state:x"] })]);
    expect(l[0].map((z) => z.key)).toEqual(["state:a"]); expect(l[1].map((z) => z.key).sort()).toEqual(["state:a", "state:b"]); expect(l[2]).toEqual({ value: '"w2"', version: 3 }); expect(l[3]).toEqual({ "state:a": { value: '"w0"', version: 1 }, "state:x": null }); expect(A.l).toHaveLength(2);
    const v = await Promise.all([ruf(f, "kv_tabellen_lesen_versioniert", { p_keys: ["state:a"], p_versionen: [1] }), ruf(f, "kv_tabellen_lesen_versioniert", { p_keys: ["state:a"], p_versionen: [0] })]); expect(v.map((x) => x[0].value)).toEqual([null, '"w0"']); expect(A.l).toHaveLength(4);   // derselbe Schlüssel, zwei Bedingungen : getrennt
  });
  it("eine allein geht unverändert hinaus ; Schreiben, fremde Formen und andere Konten nie zusammen", async () => {
    const A = server(), f = sammelFetch(A.f), url = `${B}app_state?select=value%2Cversion%2Cupdated_at&key=eq.state%3Aa`; await f(url, K); expect(A.l[0].o).toBe(K);
    expect(sammelForm(url, "PATCH")).toBeNull(); expect(sammelForm(B + "rpc/plan_woche_schreiben", "POST", '{"p_tag":"w"}')).toBeNull(); expect(sammelForm(url + "&limit=1", "GET")).toBeNull(); expect(sammelForm(B + "app_state?select=*&key=eq.x", "GET")).toBeNull(); expect(sammelForm(B + "app_state?select=key,value&updated_at=gt.1", "GET")).toBeNull(); expect(sammelForm(B + "rpc/kv_tabellen_lesen", "POST", JSON.stringify({ p_keys: Array(MAX + 1).fill(0).map((_, i) => "k" + i) }))).toBeNull();
    await Promise.all([get(f, "eq.state:a"), get(f, "eq.state:b", "", undefined, { headers: { ...K.headers, authorization: "Bearer b" } })]); expect(A.l).toHaveLength(3);
  });
  it("mehr als sechzig Schlüssel : mehrere Anfragen, keine Lesung verloren", async () => {
    const zeilen = Object.fromEntries([...Array(130).keys()].map((i) => [`state:s${i}`, { key: `state:s${i}`, value: "1", version: i, updated_at: "z" }])), A = server({ zeilen }), f = sammelFetch(A.f); const l = await Promise.all(Object.keys(zeilen).map((k) => get(f, "eq." + k))); expect(l.every((x, i) => x[0].version === i)).toBe(true); expect(A.l).toHaveLength(3);
  });
  it("fällt das Netz, fallen alle, ohne eine Anfrage je Leser ; lehnt der Server ab, sagt er es allen", async () => {
    const A = server({ stoerung: () => new TypeError("Failed to fetch") }), f = sammelFetch(A.f), l = await Promise.allSettled(["a", "b", "c"].map((k) => get(f, "eq.state:" + k))); expect(l.map((x) => x.status)).toEqual(["rejected", "rejected", "rejected"]); expect(l[0].reason.message).toBe("Failed to fetch"); expect(A.l).toHaveLength(1);
    const D = server({ stoerung: () => ({ status: 503 }) }), g = sammelFetch(D.f), r = await Promise.all(["a", "b"].map((k) => g(`${B}app_state?select=value&key=eq.state:${k}`, K))); expect(r.map((x) => x.status)).toEqual([503, 503]); expect(D.l).toHaveLength(1);
  });
  it("ein Fehler, der nur einen betreffen kann : jeder fragt allein und bekommt seine eigene Antwort", async () => {
    const A = server({ stoerung: (u) => (/state%3Ab|state:b/.test(u) ? { status: 500, body: '{"message":"kaputt"}' } : null) }), f = sammelFetch(A.f); const l = await Promise.all(["a", "b", "c"].map((k) => f(`${B}app_state?select=value&key=eq.state:${k}`, K))); expect(l.map((r) => r.status)).toEqual([200, 500, 200]);
  });
  it("wer abbricht, geht allein ; erst wenn alle abbrechen, wird die Anfrage beendet", async () => {
    const A = server({ ms: 60 }), f = sammelFetch(A.f), a = new AbortController(), b = new AbortController(); const p = [get(f, "eq.state:a", "", undefined, { ...K, signal: a.signal }), get(f, "eq.state:b", "", undefined, { ...K, signal: b.signal })]; await warte(45); a.abort(); await expect(p[0]).rejects.toThrow(); expect(A.l[0].o.signal.aborted).toBe(false); expect((await p[1])[0].version).toBe(2);
    const c = new AbortController(), q = ["a", "b"].map((k) => get(f, "eq.state:" + k, "", undefined, { ...K, signal: c.signal })); await warte(45); c.abort(); await Promise.allSettled(q); expect(A.l[1].o.signal.aborted).toBe(true);
  });
  it("schwache Leitung : was wartet, während eine unterwegs ist, fährt zusammen mit der nächsten", async () => {
    let n = 0; const A = server({ ms: 300, stoerung: () => (++n === 1 ? new TypeError("Failed to fetch") : null) }), f = sammelFetch(A.f); await get(f, "eq.state:a").catch(() => {});
    const erste = get(f, "eq.state:a"); await warte(280); const l = []; for (let i = 0; i < 6; i++) { l.push(get(f, "eq.state:" + "abc"[i % 3])); await warte(30); } await erste; const r = await Promise.all(l); expect(r.every((x) => x.length === 1)).toBe(true); expect(A.l).toHaveLength(3);
  });
  it("die kleinen Lesungen reisen nur bei schwacher Leitung zusammen ; was der Server nicht zusammen gibt, fragt allein", async () => {
    let n = 0; const A = server({ stoerung: () => (++n === 1 ? new TypeError("Failed to fetch") : null) }), f = sammelFetch(A.f), alle = () => Promise.all([ruf(f, "zwilling_fakten_lesen", {}), ruf(f, "netz_messung", { p_tage: 7 }), ruf(f, "zwilling_soll_lesen", {}), ruf(f, "zwilling_fakten_lesen", {}), ruf(f, "zwilling_auftrag_anlegen", {})]);
    const G = server(), g = sammelFetch(G.f), gut = await Promise.all([ruf(g, "zwilling_fakten_lesen", {}), ruf(g, "netz_messung", { p_tage: 7 })]); expect(G.l.map((x) => x.url)).toEqual([B + "rpc/zwilling_fakten_lesen", B + "rpc/netz_messung"]);
    await get(f, "eq.state:a").catch(() => {}); const l = await alle(); expect(l.slice(0, 2)).toEqual(gut); expect(l[2].f).toBe("zwilling_soll_lesen"); expect(l[3]).toEqual(gut[0]); expect(l[4].f).toBe("zwilling_auftrag_anlegen");
    expect(A.l.slice(1).map((x) => x.url.slice(B.length + 4))).toEqual(["zwilling_auftrag_anlegen", "planspiel_buendel_lesen_1223", "zwilling_soll_lesen"]); expect(A.l[2].b.p_rufe).toHaveLength(3);
  });
  it("dieselbe Tabellenfrage im selben Augenblick : einmal, ohne Warten ; danach fragt jede wieder neu, nach einem Schreiben sofort", async () => {
    const l = []; const f = sammelFetch(async (u, o) => { l.push(u); await warte(40); return new Response(`[${l.length}]`, { status: 200, headers: { "content-range": "0-0/*" } }); }), q = B + "v2_signal_marken?select=dossier_id&profil=eq.x";
    const p = [f(q, K), f(q, K), f(q, { headers: { ...K.headers, range: "0-9" } })]; await warte(5); expect(l).toHaveLength(2); const r = await Promise.all(p); expect(await Promise.all(r.map((x) => x.text()))).toEqual(["[2]", "[2]", "[2]"]); expect(r[1].headers.get("content-range")).toBe("0-0/*"); await f(q, K); expect(l).toHaveLength(3);
    const a = f(q, K); await f(B + "v2_signal_marken", { ...K, method: "PATCH", body: "{}" }); f(q, K); await warte(5); await a; expect(l.filter((x) => x === q)).toHaveLength(5);
    const c = new AbortController(), eins = f(q, { ...K, signal: c.signal }), zwei = f(q, K); c.abort(); await expect(eins).rejects.toThrow(); expect((await zwei).status).toBe(200);
  });
  it("die Leitung sagt, ob sie trägt : nach einem Netzfehler schwach, wer warten kann, wartet", async () => {
    const f = sammelFetch(async () => { throw new TypeError("Failed to fetch"); }); expect(leitungSchwach()).toBe(false); await get(f, "eq.state:a").catch(() => {}); expect(leitungSchwach()).toBe(true); let n = 0; await leitungAbwarten({ schwach: () => ++n < 4, warte: async () => {} }); expect(n).toBe(4);
  });
  it("ausgeschaltet : jede für sich, wie zuvor", async () => { const A = server(), f = sammelFetch(A.f, { an: () => false }); await Promise.all(["a", "b"].map((k) => get(f, "eq.state:" + k))); expect(A.l).toHaveLength(2); });
  it("rein : die Anfrage nennt jeden Schlüssel einmal ; eine Antwort in fremder Form wird nicht gedeutet", () => {
    const g = ["eq.state:a", "eq.state:a", "eq.state:b"].map((k) => ({ form: sammelForm(`${B}app_state?select=value&key=${k}`, "GET") })); expect(decodeURIComponent(sammelAnfrage(g).url)).toContain('key=in.("state:a","state:b")'); expect(sammelTeil(g[0].form, { message: "x" })).toBeUndefined(); expect(sammelTeil(sammelForm(B + "rpc/plan_woche_lesen", "POST", '{"p_tag":"w"}'), {})).toBeUndefined();
  });
});

describe("COORD 25.12. : der Link aus der Mail", () => {
  it("fragt, bevor SAMMLER steht : createClient läuft vor der Zuweisung, das nackte Netz springt ein", async () => {
    const { readFileSync } = await import("node:fs"), t = readFileSync(new URL("../../supabase.js", import.meta.url), "utf8");
    if (t.indexOf("var SAMMLER =") > t.indexOf("createClient(welt.url")) expect(t).toContain("ohneSitzungFetch(() => SAMMLER || demoWeltFetch(mitNetzAntwort(globalThis.fetch)))");   // Z3 26.12 : das nackte Netz, das sagt, wann es zuletzt geantwortet hat (lib/netzAntwort1226.js)
  });
});
