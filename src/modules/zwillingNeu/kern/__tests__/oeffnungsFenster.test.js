// S5-LAGE : beim Öffnen wird derselbe Schlüssel nur einmal gelesen, und nie etwas Altes gezeigt, sobald etwas geschrieben oder gemeldet wurde.
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { BUENDEL_MS, buendelHolen, BLEIBT, kontenEinmal, NUR_LESEN, SCHREIBT_ANDERSWO, VORHER, nachfrage, oeffnungsFenster, schluesselFensterAuf, vorherHolen, zerlegen } from "../oeffnungsFenster.js";
import { BUENDEL, BUENDEL_RUFE, SPAET_MARGE_MS, SPAET_MS, VORAB_MS, buendelRufe, buendelWege, oeffnungVorab, spaetNachlesen, vorabNehmen } from "../../../../lib/oeffnungVorab.js";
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
afterEach(() => { if (auf) auf.zu(); auf = null; vorabNehmen(0); });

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
describe("die kleinen Lesungen zusammen (K7)", () => {
  it("fast gleichzeitig : eine Anfrage, jede bekommt ihre Antwort, und die zweite Frage danach geht nicht mehr hinaus ; der Worker überlässt es seinem Client", async () => {
    const lauf = async (o) => { const l = [], sb = { rest: { fetch: async (u, i) => { const b = JSON.parse(i.body); l.push(String(u).replace(`${B}rpc/`, "")); return jz(b.p_rufe ? b.p_rufe.map((x) => ({ ok: true, d: { von: x.f } })) : { von: String(u).slice(B.length + 4) }); } } }, f = schluesselFensterAuf(sb, o); const N = ["zwilling_soll_lesen", "zwilling_fakten_lesen", "netz_messung"]; for (let n = 0; n < 2; n++) expect(await Promise.all(N.map((x) => rpc(sb.rest, x, { p_tage: 3 })))).toEqual(N.map((von) => ({ von }))); f.zu(); return l; };
    expect(await lauf({})).toEqual(["planspiel_buendel_lesen_1223"]); expect(await lauf({ schreibtNie: true })).toHaveLength(3);
  });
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

// SRV2 : die Öffnung in einem Zug ; Z1 24.12 : auf drei Wegen gleichzeitig
const WEGE = [BUENDEL, BUENDEL, BUENDEL];
describe("oeffnung_buendel_lesen", () => {
  const LISTE = "plan_wochen?select=tag%2Cmonday&kopf=not.is.null&deleted_at=is.null&order=monday.asc";
  let sb, wie, los;
  /** Ein Client mit rpc wie in der App ; der Server beantwortet das Bündel aus denselben Daten. */
  const client = (modus = {}) => {
    wie = modus; const r = neu(); DB.set("w1", { x: 1 }); DB.set("plan:week:w1", { w: "kvw1", v: 2 });
    auf.zu(); los = null;
    const antwort = (z) => {
      if (wie.ohne && wie.ohne.includes(z.f)) return { ok: false, code: "42501", message: "nein" };
      if (z.f === "app_state") return { ok: true, d: z.k.filter((k) => DB.has(k)).map((k) => ({ key: k, value: DB.get(k).w, version: DB.get(k).v, updated_at: DB.get(k).v })) };
      if (z.f === "kv_tabellen_lesen") return { ok: true, d: z.k.map((k) => (DB.has(k) ? { key: k, value: DB.get(k).w, version: DB.get(k).v, da: true, quelle: "kv" } : { key: k, da: false })) };
      if (z.f === "app_state_eigen_viele_lesen") return { ok: true, d: Object.fromEntries(z.k.map((k) => [k, null])) };
      if (z.f === "plan_wochen") return { ok: true, d: [{ tag: "w1", monday: "2026-12-21" }] };
      if (z.f === "wochen") return { ok: true, d: { tags: ["w1"], plan: { w1: { woche: DB.get("w1") } }, kv: [{ key: "plan:week:w1", value: "kvw1", version: 2, updated_at: 2 }] } };
      return { ok: true, d: { von: z.f } };
    };
    const fern = async (u, o = {}) => {
      if (String(u) === B + LISTE) { rufe.push(LISTE); return jz([{ tag: "w1", monday: "2026-12-21" }]); }
      if (!String(u).includes(BUENDEL)) return server(u, o);
      rufe.push(BUENDEL); if (wie.fehlt) return jz({ code: "PGRST202" }, 404);
      const b0 = JSON.parse(o.body).p_rufe, zweiter = b0.some((z) => z.f === "wochen"); if (wie.haengt || (wie.haengtZwei && zweiter)) await new Promise((x) => { const v = los; los = () => { if (v) v(); x(); }; });
      return jz(JSON.parse(o.body).p_rufe.map(antwort));
    };
    sb = { rest: { fetch: fern }, rpc: (n, b) => sb.rest.fetch(`${B}rpc/${n}`, { method: "POST", body: JSON.stringify(b), headers: H }) };
    return r;
  };
  const offen = () => { const f = oeffnungsFenster(sb); auf = f; return f; };
  const alles = async (r) => [await app(r, S4 + "in.(state:conf,state:lohn)"), await rpc(r, "kv_tabellen_lesen", { p_keys: ["state:antraege", "state:ln"] }), await rpc(r, "app_state_eigen_viele_lesen", { p_keys: ["state:zeitbefunde"] }),
    await rpc(r, "zwilling_katalog_stand", {}), await rpc(r, "audit_probe_lage", {}), await r.fetch(B + LISTE, { headers: H }).then((x) => x.status), await rpc(r, "plan_wochen_lesen", { p_tags: ["w1"] }), await app(r, S4 + "in.(plan:week:w1)")];

  it("eine Anfrage, und jeder findet seinen Teil ; auch wer schon wartet", async () => {
    client(); DB.set("state:conf", { w: "C", v: 4 }); DB.set("state:antraege", { w: "A", v: 5 }); offen(); expect(buendelHolen(sb, () => true)).toBe(true);
    const a = await alles(sb.rest); expect(rufe).toEqual(WEGE);
    expect(a[0]).toEqual([{ key: "state:conf", value: "C", version: 4, updated_at: 4 }]); expect(a[1].map((z) => [z.key, z.value, z.da])).toEqual([["state:antraege", "A", true], ["state:ln", undefined, false]]); expect(a[2]).toEqual({ "state:zeitbefunde": null });
    expect(a[3]).toEqual({ von: "zwilling_katalog_stand" }); expect(a[5]).toBe(200); expect(a[6]).toEqual({ w1: { woche: { x: 1 } } }); expect(a[7]).toEqual([{ key: "plan:week:w1", value: "kvw1", version: 2, updated_at: 2 }]);
    expect(buendelHolen(sb, () => true)).toBe(false);   // einmal je Öffnung
  });
  it("aus, kein Fenster : nichts geht hinaus", () => { client(); expect(buendelHolen(sb, () => true)).toBe(false); offen(); expect(buendelHolen(sb, () => false)).toBe(false); expect(buendelHolen(sb)).toBe(false); expect(rufe).toEqual([]); });
  const TOR = { role: "disposition" }, tor = (mehr = {}) => ({ karte: async () => {}, client: async () => sb, an: () => true, uhr: () => 0, ...mehr });
  const clientR = (modus) => { client(modus); const roh = sb.rpc; sb.rpc = (n, b) => roh(n, b).then(async (r) => (r.ok ? { data: await r.json(), error: null } : { data: null, error: await r.json() })); };
  it("vom Tor losgeschickt, bevor das Fenster offen ist : trotzdem nur eine Anfrage, und jeder findet seinen Teil", async () => {
    clientR(); let da = false; expect(await oeffnungVorab(TOR, tor({ karte: async () => { da = true; }, an: () => da }))).toBe(true); expect(rufe).toEqual(WEGE);
    uhr = 0; auf = schluesselFensterAuf(sb, { jetzt: () => uhr }); await sb.rpc(BUENDEL, { p_rufe: buendelRufe() }); await alles(sb.rest); expect(rufe).toEqual(WEGE); expect(vorabNehmen(0)).toBe(null);
  });
  it("das Fenster ist schon offen, wenn das Tor losschickt : eine Anfrage, und sie wartet nicht auf sich selbst", async () => {
    clientR(); DB.set("state:conf", { w: "C", v: 4 }); offen(); expect(await oeffnungVorab(TOR, tor())).toBe(true); const a = await alles(sb.rest); expect(rufe).toEqual(WEGE); expect(a[0][0].value).toBe("C"); expect(buendelHolen(sb, () => true)).toBe(false);
  });
  it("die erste Meldung der Anmeldung wirft nichts weg, ein anderes Konto alles", async () => {
    client(); let sag; sb.auth = { onAuthStateChange: (f) => { sag = f; return { data: { subscription: { unsubscribe() {} } } }; } }; offen(); buendelHolen(sb, () => true); sag("INITIAL_SESSION", { user: { id: "u1" } });
    await alles(sb.rest); expect(rufe).toEqual(WEGE); sag("SIGNED_IN", { user: { id: "u2" } }); await app(sb.rest, S4 + "in.(state:conf)"); expect(rufe.length).toBe(4);
  });
  it("vom Tor : Schlüssel aus, Mitarbeiter, kein Profil, Karte kaputt : nichts ; Ergebnis zu alt oder von einem anderen Konto : nicht genommen", async () => {
    clientR(); expect(await oeffnungVorab(TOR, tor({ an: () => false }))).toBe(false); expect(await oeffnungVorab({ role: "mitarbeiter" }, tor())).toBe(false); expect(await oeffnungVorab(null, tor())).toBe(false);
    expect(await oeffnungVorab(TOR, tor({ karte: async () => { throw new Error("weg"); } }))).toBe(false); expect(rufe).toEqual([]); expect(vorabNehmen(0)).toBe(null);
    await oeffnungVorab(TOR, tor()); expect(vorabNehmen(VORAB_MS + 1)).toBe(null); await oeffnungVorab(TOR, tor()); await oeffnungVorab({ role: "mitarbeiter" }, tor()); expect(vorabNehmen(0)).toBe(null);
    let weiter; const erst = oeffnungVorab(TOR, tor({ karte: () => new Promise((r) => { weiter = r; }) })); await oeffnungVorab({ role: "mitarbeiter" }, tor()); weiter(); expect(await erst).toBe(false);
  });
  it("josan:oeffnung_spaet_1226 an : das Bündel zählt sein Alter ab der Ankunft ; danach wird einmal gefragt, was seitdem anders wurde", async () => {
    clientR(); let t = 1000; const ja = () => true, holen = async () => { await oeffnungVorab(TOR, tor({ uhr: () => t })); await new Promise((r) => setTimeout(r, 0)); };
    await holen(); expect(vorabNehmen(1000 + VORAB_MS, ja).spaet).toBe(undefined); await holen(); expect(vorabNehmen(1000 + VORAB_MS + 1, () => false)).toBe(null);
    const gefragt = [], neu = [], nach = (z) => { let f = null; const ab = spaetNachlesen((x) => neu.push(x.key || "alles"), { speicher: () => ({ aenderungenSeit: async (d) => { gefragt.push(Date.parse(d)); return z; } }), gleich: (x) => x.key === "state:gleich", uhr: (g) => { f = g; } }); return { schau: () => f(), ab }; };
    const n = nach([{ key: "state:conf" }, { key: "state:gleich" }]); await n.schau(); expect(gefragt).toEqual([]);   // ein frisches Bündel : keine Frage
    await holen(); expect(vorabNehmen(1000 + 60000, ja)).toMatchObject({ seit: 1000, spaet: true }); await n.schau(); expect(gefragt).toEqual([1000 - SPAET_MARGE_MS]); expect(neu).toEqual(["state:conf"]); await n.schau(); expect(gefragt.length).toBe(1); n.ab();
    await holen(); expect(vorabNehmen(1000 + SPAET_MS + 1, ja)).toBe(null);
    client({ haengt: true }); const roh = sb.rpc; sb.rpc = (n2, b) => roh(n2, b).then(async (r) => ({ data: await r.json(), error: null })); await oeffnungVorab(TOR, tor({ uhr: () => t })); t += SPAET_MS + 5000;   // drei Minuten unterwegs : es wird erwartet
    const l = vorabNehmen(t, ja); expect(l.spaet).toBe(true); los(); await Promise.all(l.wege.map((w) => w.p)); vorabNehmen(0);
  });
  it("vom Tor, Funktion fehlt : jeder liest wie heute", async () => { clientR({ fehlt: true }); await oeffnungVorab(TOR, tor()); auf = schluesselFensterAuf(sb, { jetzt: () => 0 }); await sb.rpc(BUENDEL, { p_rufe: buendelRufe() }); await alles(sb.rest); expect(rufe.length).toBe(11); });
  it("Funktion fehlt : jeder liest wie heute", async () => {
    client({ fehlt: true }); DB.set("state:conf", { w: "C", v: 4 }); offen(); buendelHolen(sb, () => true); const a = await alles(sb.rest);
    expect(rufe.slice(0, 3)).toEqual(WEGE); expect(rufe.length).toBe(11); expect(a[0][0].value).toBe("C");
  });
  it("ein abgelehnter Teil wird vom Aufrufer selbst gelesen, die anderen nicht", async () => { client({ ohne: ["verbandbuch_lesen", "kv_tabellen_lesen"] }); offen(); buendelHolen(sb, () => true); await rpc(sb.rest, "verbandbuch_lesen", {}); await alles(sb.rest); expect(rufe).toEqual([...WEGE, "rpc/verbandbuch_lesen", "rpc/kv_tabellen_lesen"]); });
  it("eine Schreibung, während das Bündel unterwegs ist : nichts daraus wird gezeigt", async () => {
    client({ haengt: true }); DB.set("state:conf", { w: "alt", v: 1 }); offen(); buendelHolen(sb, () => true); await new Promise((r) => setTimeout(r, 0));
    const wartet = app(sb.rest, S4 + "in.(state:conf)"); await rpc(sb.rest, "irgendwas_setzen", {}); DB.set("state:conf", { w: "neu", v: 2 }); los();
    expect((await wartet)[0].value).toBe("neu"); expect((await app(sb.rest, S4 + "in.(state:conf)"))[0].value).toBe("neu"); expect((await rpc(sb.rest, "plan_wochen_lesen", { p_tags: ["w1"] })).w1.woche).toEqual({ x: 1 }); expect(rufe).toContain("rpc/plan_wochen_lesen");
  });
  it("drei Wege gleichzeitig : was fertig ist, wird gegeben, auch wenn ein anderer noch unterwegs ist ; zusammen genau die ganze Liste", async () => {
    client({ haengtZwei: true }); DB.set("state:conf", { w: "C", v: 4 }); offen(); buendelHolen(sb, () => true); expect((await app(sb.rest, S4 + "in.(state:conf)"))[0].value).toBe("C"); expect(rufe).toEqual(WEGE);
    let da = false; const w = rpc(sb.rest, "plan_wochen_lesen", { p_tags: ["w1"] }).then((x) => { da = true; return x; }); await new Promise((x) => setTimeout(x, 5)); expect(da).toBe(false); los(); expect((await w).w1.woche).toEqual({ x: 1 }); expect(rufe).toEqual(WEGE);
    const l = buendelRufe(0), [a, b, c] = buendelWege(l), s = (x) => x.map((y) => JSON.stringify(y)).sort(); expect(s([...a, ...b, ...c])).toEqual(s(l)); expect(a[0].f).toBe("kv_zeilen_neu_lesen"); expect(c.some((x) => x.k)).toBe(false); expect(c.at(-1).f).toBe("wochen"); expect(buendelWege([l[0]])).toEqual([[l[0]]]);
    // kein Weg hängt von einem anderen ab : was die Zeilen bringen, fragt der zweite Weg nie ; der eigene Teil fragt nur, was im selben Weg als ganze Zeile gefragt ist
    const keys = (x, f) => x.filter((y) => !f || y.f === f).flatMap((y) => y.k || []); expect(keys(b).filter((k) => a[0].k.includes(k))).toEqual([]); for (const x of [a, b]) expect(keys(x, "app_state_eigen_viele_lesen").filter((k) => !keys(x, "app_state").includes(k))).toEqual([]);
  });
  it("andere Sitzung : nichts daraus", async () => { client(); offen(); buendelHolen(sb, () => true); await app(sb.rest, S4 + "in.(state:conf)", { authorization: "Bearer b" }); expect(rufe.length).toBe(4); });
  it(`zu langsam (${BUENDEL_MS} ms) : keiner wartet länger`, async () => { client({ haengt: true }); offen(); buendelHolen(sb, () => true); const t = Date.now(); await app(sb.rest, S4 + "in.(state:conf)"); expect(Date.now() - t).toBeLessThan(BUENDEL_MS + 1500); expect(rufe.length).toBe(4); los(); }, 20000);
  it("die Liste : was der Server erlaubt, höchstens 40 Teile und 60 Schlüssel ; die Wochen der ersten Ladung", () => {
    const sql = readFileSync("supabase/migrations/20261224006900_oeffnung_buendel_zeilen_1224.sql", "utf8"), l = buendelRufe(Date.parse("2026-12-23T12:00:00Z"));
    expect(l.length).toBeLessThan(41); for (const r of l) { expect(sql).toContain(`f = '${r.f}'`); expect((r.k || []).length).toBeLessThan(61); }
    expect(l.at(-1)).toEqual({ f: "wochen", von: "2026-04-26", bis: "2028-02-17", gleich_ohne: true });
    const k = BUENDEL_RUFE.filter((r) => r.f === "app_state").flatMap((r) => r.k); expect(new Set(k).size).toBe(k.length);
  });
});

describe("die Liste der Konten im Worker", () => {
  const U = "http://bank/functions/v1/admin-accounts", L = { method: "POST", body: '{"action":"list"}', headers: {} };
  const bauen = (antwort = () => jz({ profiles: [1] })) => { let n = 0, f = null; const sb = { fetch: async () => { n++; return antwort(n); }, auth: { onAuthStateChange: (g) => { f = g; return { data: { subscription: { unsubscribe() {} } } }; } } }; const K = kontenEinmal(sb, { jetzt: () => uhr }); return { sb, K, n: () => n, sitzung: (e) => f(e) }; };
  it("viermal dieselbe Frage geht einmal hinaus, jeder bekommt die ganze Antwort", async () => {
    const B1 = bauen(), a = await Promise.all([1, 2, 3, 4].map(() => B1.sb.fetch(U, L).then((r) => r.json()))); expect(B1.n()).toBe(1); expect(a).toEqual(Array(4).fill({ profiles: [1] }));
  });
  it("ein anderer Auftrag geht immer hinaus ; Ereignis, Sitzungswechsel, Zeit und Fehler heben nichts auf", async () => {
    const A = bauen(); for (const b of ['{"action":"create"}', '{"action":"create"}']) await A.sb.fetch(U, { ...L, body: b }); expect(A.n()).toBe(2);
    await A.sb.fetch(U, L); frischEreignis(null); await A.sb.fetch(U, L); expect(A.n()).toBe(4); A.sitzung("SIGNED_IN"); await A.sb.fetch(U, L); expect(A.n()).toBe(5);
    A.sitzung("TOKEN_REFRESHED"); await A.sb.fetch(U, L); expect(A.n()).toBe(5); uhr += FENSTER_MS + 1; await A.sb.fetch(U, L); expect(A.n()).toBe(6); A.K.zu(); await A.sb.fetch(U, L); await A.sb.fetch(U, L); expect(A.n()).toBe(8);
    const F = bauen((n) => jz({}, n === 1 ? 500 : 200)); expect((await F.sb.fetch(U, L)).status).toBe(500); expect((await F.sb.fetch(U, L)).status).toBe(200); expect(F.n()).toBe(2);
  });
});
