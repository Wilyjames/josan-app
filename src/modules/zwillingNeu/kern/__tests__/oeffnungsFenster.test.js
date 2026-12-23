// S5-LAGE : beim Öffnen wird derselbe Schlüssel nur einmal gelesen, und nie etwas Altes gezeigt, sobald etwas geschrieben oder gemeldet wurde.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { BLEIBT, NUR_LESEN, SCHREIBT_ANDERSWO, VORHER, nachfrage, oeffnungsFenster, schluesselFensterAuf, vorherHolen, zerlegen } from "../oeffnungsFenster.js";
import { FENSTER_MS } from "../../../planspielFassung/direkt/leseFenster.js";
import { frischEreignis } from "../../../../lib/frische.js";

const B = "http://bank/rest/v1/", H = { authorization: "Bearer a" };
let uhr = 0, auf = null; const DB = new Map(), rufe = [];
const jz = (d, status = 200) => new Response(JSON.stringify(d), { status, headers: { "content-type": "application/json" } });
const server = async (u, o = {}) => {
  rufe.push(String(u).replace(B, "")); const url = new URL(u), neq = /^neq\.(\d+)$/.exec(url.searchParams.get("version") || ""), rpc = /rpc\/(\w+)/.exec(url.pathname), b = o.body ? JSON.parse(o.body) : {};
  if (DB.get("!kaputt")) return jz({ message: "weg" }, 500);
  if (!rpc) { const k = url.searchParams.get("key"), ks = k.startsWith("eq.") ? [k.slice(3)] : k.slice(4, -1).split(",").map((x) => x.replace(/"/g, "")), sp = url.searchParams.get("select").split(","); return jz(ks.filter((x) => DB.has(x) && (!neq || DB.get(x).v !== +neq[1])).map((x) => Object.fromEntries(sp.map((s) => [s, s === "key" ? x : s === "value" ? DB.get(x).w : DB.get(x).v])))); }
  if (rpc[1].startsWith("kv_tabellen_lesen")) return jz(b.p_keys.map((k, i) => { const z = DB.get(k); return !z ? { key: k, da: false } : b.p_versionen && b.p_versionen[i] === z.v ? { key: k, quelle: "unveraendert", version: z.v } : { key: k, quelle: "kv", value: z.w, version: z.v }; }));
  if (rpc[1] === "plan_wochen_lesen") return jz(Object.fromEntries(b.p_tags.map((t) => [t, { woche: DB.get(t) || null }])));
  if (rpc[1] === "app_state_eigen_viele_lesen") return jz(Object.fromEntries(b.p_keys.map((t) => [t, null])));
  return jz({ ok: true });
};
const neu = () => { rufe.length = 0; DB.clear(); uhr = 0; DB.set("state:a", { w: "A1", v: 1 }); DB.set("state:b", { w: "B1", v: 7 }); const sb = { rest: { fetch: server } }; auf = schluesselFensterAuf(sb, { jetzt: () => uhr }); return sb.rest; };
const app = (r, q, h = H) => r.fetch(`${B}app_state?${q}`, { headers: h }).then((x) => x.json()), rpc = (r, n, b, h = H) => r.fetch(`${B}rpc/${n}`, { method: "POST", body: JSON.stringify(b), headers: h }).then((x) => x.json());
const S4 = "select=key,value,version,updated_at&key=";
afterEach(() => { if (auf) auf.zu(); auf = null; });

describe("jeder Schlüssel einmal", () => {
  it("andere Zusammenstellung, eine Anfrage ; der Fehlende bleibt fehlend", async () => {
    const r = neu(), alle = await app(r, S4 + "in.(state:a,state:b,state:leer)"); expect(alle.map((z) => z.key)).toEqual(["state:a", "state:b"]);
    expect(await app(r, S4 + "in.(state:b)")).toEqual([alle[1]]); expect(await app(r, "select=value,version,updated_at&key=eq.state:a")).toEqual([{ value: "A1", version: 1, updated_at: 1 }]); expect(await app(r, S4 + "in.(state:leer)")).toEqual([]); expect(rufe.length).toBe(1);
    await app(r, S4 + "in.(state:a,state:neu)"); expect(rufe.length).toBe(2);
  });
  it("noch unterwegs : die zweite wartet mit", async () => { const r = neu(), [x, y] = await Promise.all([app(r, S4 + "in.(state:a,state:b)"), app(r, S4 + "in.(state:a)")]); expect(y).toEqual([x[0]]); expect(rufe.length).toBe(1); });
  it("die Tür mit Versionen : « unveraendert » nur für den, der die Version hat", async () => {
    const r = neu(); expect(await rpc(r, "kv_tabellen_lesen_versioniert", { p_keys: ["state:a"], p_versionen: [1] })).toEqual([{ key: "state:a", quelle: "unveraendert", version: 1 }]);
    expect((await rpc(r, "kv_tabellen_lesen", { p_keys: ["state:a"] }))[0].value).toBe("A1"); expect(rufe.length).toBe(2);
    expect((await rpc(r, "kv_tabellen_lesen_versioniert", { p_keys: ["state:a"], p_versionen: [1] }))[0].value).toBe("A1"); expect(rufe.length).toBe(2);
    // eine spätere Anfrage bringt nur « unveraendert » : der Wert von eben bleibt, eine neue Version nicht
    await rpc(r, "kv_tabellen_lesen_versioniert", { p_keys: ["state:a", "state:b"], p_versionen: [1, null] }); expect(rufe.length).toBe(3); expect((await rpc(r, "kv_tabellen_lesen", { p_keys: ["state:a"] }))[0].value).toBe("A1"); expect(rufe.length).toBe(3);
  });
  it("Wochen und eigene Anteile", async () => { const r = neu(); await rpc(r, "plan_wochen_lesen", { p_tags: ["w1", "w2"] }); expect(await rpc(r, "plan_wochen_lesen", { p_tags: ["w2"] })).toEqual({ w2: { woche: null } }); await rpc(r, "app_state_eigen_viele_lesen", { p_keys: ["state:a", "state:b"] }); expect(await rpc(r, "app_state_eigen_viele_lesen", { p_keys: ["state:a"] })).toEqual({ "state:a": null }); expect(rufe.length).toBe(2); });
});
describe("dieselbe Frage", () => {
  it("wortgleich : eine Anfrage ; eine Schreibung anderswo vergisst sie, die vier Türen nicht", async () => {
    const r = neu(); await app(r, S4 + "in.(state:a)"); await rpc(r, "zwilling_fakten_lesen", {}); await rpc(r, "zwilling_fakten_lesen", {}); await rpc(r, "planbar_medizinisch", { p_fragen: [1] }); await rpc(r, "planbar_medizinisch", { p_fragen: [1] }); await rpc(r, "planbar_medizinisch", { p_fragen: [2] }); expect(rufe.length).toBe(4);
    await rpc(r, "zwilling_fakten_melden", {}); await rpc(r, "zwilling_fakten_melden", {}); expect(rufe.length).toBe(6); await rpc(r, "zwilling_fakten_lesen", {}); expect(rufe.length).toBe(7); await app(r, S4 + "in.(state:a)"); expect(rufe.length).toBe(7);
  });
});
describe("nie etwas Altes", () => {
  const zweimal = async (r, zwischen, h = H) => { await app(r, S4 + "in.(state:a,state:b)"); DB.set("state:a", { w: "A2", v: 2 }); await zwischen(); return (await app(r, S4 + "in.(state:a)", h))[0].value; };
  it("Schreibung, unbekannte Tür, Echtzeit-Ereignis, 15 Sekunden, andere Sitzung : neu gelesen", async () => {
    let r = neu(); expect(await zweimal(r, () => r.fetch(`${B}app_state?key=eq.state:a`, { method: "PATCH", body: "{}", headers: H }).catch(() => {}))).toBe("A2"); auf.zu();
    r = neu(); expect(await zweimal(r, () => rpc(r, "irgendwas_setzen", {}))).toBe("A2"); auf.zu();
    r = neu(); expect(await zweimal(r, () => frischEreignis("state:a"))).toBe("A2"); auf.zu();
    r = neu(); expect(await zweimal(r, () => { uhr = FENSTER_MS + 1; })).toBe("A2"); auf.zu();
    r = neu(); expect(await zweimal(r, () => {}, { authorization: "Bearer b" })).toBe("A2");
  });
  it("während eine Lesung unterwegs ist, wird geschrieben : die nächste geht hinaus", async () => {
    const r = neu(), p = app(r, S4 + "in.(state:a)"); await rpc(r, "irgendwas_setzen", {}); await p; const n = rufe.length; await app(r, S4 + "in.(state:a)"); expect(rufe.length).toBe(n + 1);
  });
  it("ein Fehler wird gesagt und nie aufgehoben", async () => { const r = neu(); DB.set("!kaputt", 1); const x = await r.fetch(`${B}app_state?${S4}in.(state:a)`, { headers: H }); expect(x.status).toBe(500); DB.delete("!kaputt"); expect((await app(r, S4 + "in.(state:a)"))[0].value).toBe("A1"); });
  it("die Frage nach der Version vor einer Schreibung und jede andere Lesung gehen unverändert hinaus", () => {
    const g = (q, h) => zerlegen(`${B}app_state?${q}`, { headers: h || H }); expect(g("select=version&key=eq.state:a")).toBe(null); expect(g(S4 + "eq.state:a&version=gt.3")).toBe(null); expect(g("select=key,value&key=like.state:*")).toBe(null);
    expect(g(S4 + "eq.state:a", { accept: "application/vnd.pgrst.object+json" })).toBe(null); expect(zerlegen(`${B}schichten?select=*`, {})).toBe(null); expect(zerlegen(`${B}rpc/kv_tabellen_lesen`, { method: "POST", body: '{"p_keys":["a"],"p_x":1}' })).toBe(null); expect(g(S4 + 'in.("a,1",b)').keys).toEqual(["a,1", "b"]);
  });
  it("im Worker, der nie in den Speicher schreibt, zählt auch die Frage nach der Version nur einmal ; nach einer Sonnette wieder neu", async () => {
    neu(); auf.zu(); const sb = { rest: { fetch: server } }; auf = schluesselFensterAuf(sb, { jetzt: () => uhr, schreibtNie: true }); const q = "select=version&key=eq.state:a";
    const a = await app(sb.rest, q); expect(await app(sb.rest, q)).toEqual(a); expect(rufe.length).toBe(1); frischEreignis(null); await app(sb.rest, q); expect(rufe.length).toBe(2); uhr += FENSTER_MS + 1; await app(sb.rest, q); expect(rufe.length).toBe(3);
  });
  it("im Worker : die Nachfrage zu einer gerade gelesenen Zeile geht nicht hinaus und sagt dasselbe wie der Server", async () => {
    neu(); auf.zu(); const sb = { rest: { fetch: server } }; auf = schluesselFensterAuf(sb, { jetzt: () => uhr, schreibtNie: true }); const r = sb.rest, N = "select=value,version,updated_at&key=eq.state:a&version=neq.";
    await app(r, S4 + "in.(state:a,state:leer)"); expect(rufe.length).toBe(1);
    expect(await app(r, N + "1")).toEqual([]); expect(await app(r, N + "900001")).toEqual([{ value: "A1", version: 1, updated_at: 1 }]); expect(await app(r, "select=version,updated_at&key=eq.state:a&value=not.is.null")).toEqual([{ version: 1, updated_at: 1 }]); expect(await app(r, "select=version,updated_at&key=eq.state:leer&value=not.is.null")).toEqual([]); expect(rufe.length).toBe(1);
    DB.set("state:a", { w: "A2", v: 2 }); frischEreignis("state:a"); await app(r, N + "1"); expect(rufe.length).toBe(2); await app(r, N.replace("state:a", "state:b") + "7"); expect(rufe.length).toBe(3);   // nach der Sonnette, und nie gelesen : hinaus
  });
  it("auf der Seite, die schreibt, geht jede Nachfrage hinaus ; ein fremder Filter bleibt unberührt", async () => {
    const r = neu(); await app(r, S4 + "in.(state:a)"); await app(r, "select=value,version,updated_at&key=eq.state:a&version=neq.1"); expect(rufe.length).toBe(2);
    const g = (q) => nachfrage(`${B}app_state?${q}`, { headers: H }); expect(g("select=value,version&key=eq.a&version=gt.1")).toBe(null); expect(g("select=value,version&key=eq.a&owner=eq.1")).toBe(null); expect(g("select=value&key=eq.a")).toBe(null); expect(g("select=version&key=in.(a,b)&value=not.is.null")).toBe(null);
  });
  it("die Version vor einer Schreibung wird jedes Mal gefragt", async () => { const r = neu(); await app(r, "select=version&key=eq.state:a"); await app(r, "select=version&key=eq.state:a"); expect(rufe.length).toBe(2); });
  it("« nur wenn sie nicht mehr Version N hat » : aus dem Bekannten ; unbekannt fragt es, und das leere Nein wird nicht zur Zeile", async () => {
    const r = neu(), f = (n) => app(r, `${S4}eq.state:a&version=neq.${n}`); await f(9); expect(rufe.length).toBe(1); await app(r, S4 + "in.(state:a,state:leer)"); expect(rufe.length).toBe(2);
    expect(await f(1)).toEqual([]); expect((await f(0))[0].value).toBe("A1"); expect(await app(r, S4 + "eq.state:leer&version=neq.4")).toEqual([]); expect(rufe.length).toBe(2);
  });
  it("ein anderes Konto vergisst alles", async () => {
    let sag; const sb = { rest: { fetch: server }, auth: { onAuthStateChange: (f) => { sag = f; return { data: { subscription: { unsubscribe() {} } } }; } } }; rufe.length = 0; DB.clear(); DB.set("state:a", { w: "A1", v: 1 }); auf = schluesselFensterAuf(sb); sag("INITIAL_SESSION", { user: { id: "u1" } });
    await app(sb.rest, S4 + "in.(state:a)"); sag("TOKEN_REFRESHED", { user: { id: "u1" } }); await app(sb.rest, S4 + "in.(state:a)"); expect(rufe.length).toBe(1); sag("SIGNED_IN", { user: { id: "u2" } }); await app(sb.rest, S4 + "in.(state:a)"); expect(rufe.length).toBe(2);
  });
  it("die Leihgabe an den Worker : mit ihrer Uhrzeit, ohne Unfertiges ; dort gelten dieselben Regeln", async () => {
    const r = neu(); await app(r, S4 + "in.(state:a,state:leer)"); await rpc(r, "zwilling_fakten_lesen", {}); await rpc(r, "app_state_eigen_viele_lesen", { p_keys: ["state:b"] }); const l = auf.leihgabe(); expect(l.map((x) => x[1])).toEqual([0, 0, 0, 0]); auf.zu();
    rufe.length = 0; const sb = { rest: { fetch: server } }; auf = schluesselFensterAuf(sb, { jetzt: () => uhr, vorrat: structuredClone(l), schreibtNie: true }); const w = sb.rest;
    expect((await app(w, S4 + "in.(state:a)"))[0].value).toBe("A1"); expect(await app(w, S4 + "in.(state:leer)")).toEqual([]); expect(await rpc(w, "zwilling_fakten_lesen", {})).toEqual({ ok: true }); expect(await rpc(w, "app_state_eigen_lesen", { p_key: "state:b" })).toBe(null); expect(rufe).toEqual([]);
    const kopf = `${B}app_state?select=version,updated_at&key=eq.state:a&value=not.is.null`; expect(await (await w.fetch(kopf, { headers: H })).json()).toEqual([{ version: 1, updated_at: 1 }]); expect(zerlegen(kopf, {})).toBe(null); expect(rufe).toEqual([]);
    await rpc(w, "irgendwas_melden", {}); await app(w, S4 + "in.(state:a)"); expect(rufe.length).toBe(1); frischEreignis("state:a"); await app(w, S4 + "in.(state:a)"); expect(rufe.length).toBe(2); uhr = FENSTER_MS + 1; await rpc(w, "zwilling_fakten_lesen", {}); expect(rufe.length).toBe(3);
  });
  it("abgebrochen : nur dieser Aufrufer verliert seine Antwort", async () => { const r = neu(), c = new AbortController(), a = r.fetch(`${B}app_state?${S4}in.(state:a)`, { headers: H, signal: c.signal }), b = app(r, S4 + "in.(state:a)"); c.abort(); await expect(a).rejects.toBeTruthy(); expect((await b)[0].value).toBe("A1"); });
  it("zu : der Client ist wieder der von vorher", async () => { const r = neu(); expect(r.fetch).not.toBe(server); auf.zu(); expect(r.fetch).toBe(server); });
});
describe("beim Öffnen", () => {
  it("vorher holen nur bei offenem Fenster ; danach ist alles wie vorher", async () => {
    const holt = [], sp = { getViele: async (k) => { holt.push(k); return {}; } }, sb = { rest: { fetch: server } }; expect(vorherHolen(sp)).toBe(false); const f = oeffnungsFenster(sb); expect(oeffnungsFenster(sb)).toBe(f);
    expect(vorherHolen(sp)).toBe(true); await new Promise((r) => setTimeout(r, 0)); expect(holt).toEqual(VORHER.map((l) => [...l])); f.zu(); expect(sb.rest.fetch).toBe(server); expect(vorherHolen(sp)).toBe(false);
  });
  const D = "supabase/migrations/", texte = readdirSync(D).filter((f) => f.endsWith(".sql")).sort().map((f) => readFileSync(D + f, "utf8"));
  const koerper = (n) => { let k = null; const re = new RegExp(`create\\s+(?:or\\s+replace\\s+)?function\\s+(?:public\\.)?${n}\\s*\\([\\s\\S]*?as\\s+(\\$\\w*\\$)([\\s\\S]*?)\\1`, "gi"); for (const t of texte) if (t.includes(n)) for (const m of t.matchAll(re)) k = m[2].replace(/--.*/g, ""); return k; };
  const ziele = (k) => [...k.matchAll(/(?:insert\s+into|delete\s+from|update)\s+(?:public\.)?(\w+)/gi)].map((m) => m[1].toLowerCase()).filter((z) => z !== "set");
  it("was als ungefährlich gilt, schreibt im SQL nie in den Speicher der App oder in den Plan", () => {
    for (const n of [...NUR_LESEN, ...SCHREIBT_ANDERSWO]) { const k = koerper(n); expect(k, n).toBeTruthy(); expect(ziele(k).filter((z) => /^(app_state|kv_|plan_|schicht|tagesbericht_|\w+_kv_)/.test(z)), n).toEqual([]); if (NUR_LESEN.includes(n)) expect(ziele(k), n).toEqual([]); }
  }, 60000);
  it("was dabei bleibt, liest keine der dort geschriebenen Tabellen, auch nicht über eine andere Funktion", () => {
    const geschrieben = [...new Set(SCHREIBT_ANDERSWO.flatMap((n) => ziele(koerper(n))))]; expect(geschrieben).toContain("zwilling_fakten"); const da = new Set();
    const geh = (n, weg) => { if (da.has(n)) return; da.add(n); const k = koerper(n); if (!k) return; for (const g of geschrieben) expect(new RegExp(`\\b${g}\\b`, "i").test(k), `${weg}${n} liest ${g}`).toBe(false); for (const m of k.matchAll(/public\.(\w+)\s*\(/g)) geh(m[1], `${weg}${n} > `); };
    for (const n of BLEIBT.filter((x) => !["plan_wochen", "rechte_katalog", "role_permissions"].includes(x))) { expect(koerper(n), n).toBeTruthy(); geh(n, ""); }
  }, 120000);
});
