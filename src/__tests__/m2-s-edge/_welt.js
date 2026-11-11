// ============================================================
//  M2.s-edge · 11.11.2026 — LE DÉCOR DES BANCS DES FONCTIONS EDGE.
//  Le code LIVRÉ de supabase/functions/<nom>/index.ts est transpilé et joué
//  en local : `createClient`, `webpush`, `Deno`, `fetch` et `console` sont
//  ceux du banc. Aucun réseau : un `fetch` non simulé lève.
//  S_EDGE_WURZEL (variable du banc) désigne un autre arbre de fonctions : c'est
//  ainsi qu'on rejoue un banc contre le code d'AVANT (preuve « rouge »).
//  DATEN ERFUNDEN.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { transformWithOxc } from "vite";

export const WURZEL = process.env.S_EDGE_WURZEL || path.join(process.cwd(), "supabase", "functions");
export const quelle = (name, datei = "index.ts") =>
  fs.readFileSync(path.join(WURZEL, name, datei), "utf8").replace(/\r\n/g, "\n");

/** Rend `(welt) => handler(req)` : le gestionnaire que la fonction passe à Deno.serve. */
export async function ladeFunktion(name) {
  const js = (await transformWithOxc(quelle(name), "index.ts", { lang: "ts" })).code
    .replace(/^import [^\n]*$/gm, "")
    .replace(/export (const|function|async function|let|type) /g, "$1 ");
  return (welt) => {
    let handler = null;
    const Deno = { env: { get: (k) => (welt.env || {})[k] }, serve: (h) => { handler = h; } };
    const fetchFn = welt.fetch || (async (url) => { throw new Error("banc : réseau interdit → " + String(url).slice(0, 40)); });
    new Function("createClient", "webpush", "Deno", "console", "fetch", js)(
      (url, key, opts) => neuerClient(welt, key, opts), welt.webpush || {}, Deno, welt.console || stilleKonsole(welt), fetchFn);
    return handler;
  };
}

export function stilleKonsole(welt) {
  welt.journal = welt.journal || [];
  const f = (stufe) => (...a) => welt.journal.push([stufe, a.map((x) => (x instanceof Error ? x.message : typeof x === "string" ? x : JSON.stringify(x))).join(" ")]);
  return { log: f("log"), info: f("info"), warn: f("warn"), error: f("error") };
}

/** Client Supabase simulé. `welt.rpc[nom](args, wer)`, `welt.tabellen[table](anfrage, wer)`,
 *  `welt.jwts[jwt] = uid`, `welt.authAdmin`. Tout appel entre dans `welt.log`. */
export function neuerClient(welt, key, opts) {
  welt.log = welt.log || [];
  const wer = key === (welt.env || {}).SUPABASE_SERVICE_ROLE_KEY ? "service" : "aufrufer";
  const laeuft = { n: 0 };
  welt.gleichzeitig = welt.gleichzeitig || {};
  const messen = async (marke, fn) => {
    laeuft[marke] = (laeuft[marke] || 0) + 1;
    welt.gleichzeitig[marke] = Math.max(welt.gleichzeitig[marke] || 0, laeuft[marke]);
    try { if (welt.pauseMs) await new Promise((r) => setTimeout(r, welt.pauseMs)); return await fn(); }
    finally { laeuft[marke]--; }
  };
  const from = (tabelle) => {
    const a = { tabelle, op: "select", spalten: "*", filter: [], daten: null, optionen: null, zurueck: null, einzel: false };
    const exec = () => messen("from:" + tabelle, async () => {
      welt.log.push({ art: "from", wer, tabelle, op: a.op, spalten: a.spalten, filter: [...a.filter], daten: a.daten });
      const h = (welt.tabellen || {})[tabelle];
      const r = h ? await h(a, wer) : { data: [], error: null };
      if (a.einzel) return { data: Array.isArray(r.data) ? (r.data[0] ?? null) : (r.data ?? null), error: r.error ?? null, count: r.count };
      return { data: r.data ?? null, error: r.error ?? null, count: r.count };
    });
    const q = {
      select(s = "*", o) { if (a.op === "select") { a.spalten = s; a.optionen = o || null; } else a.zurueck = s; return q; },
      update(d) { a.op = "update"; a.daten = d; return q; },
      insert(d) { a.op = "insert"; a.daten = d; return q; },
      upsert(d, o) { a.op = "upsert"; a.daten = d; a.optionen = o || null; return q; },
      delete() { a.op = "delete"; return q; },
      maybeSingle() { a.einzel = true; return exec(); },
      single() { a.einzel = true; return exec(); },
      then(res, rej) { return exec().then(res, rej); },
    };
    for (const m of ["eq", "neq", "in", "is", "not", "or", "gt", "gte", "lt", "like", "ilike", "order", "limit", "range"])
      q[m] = (...x) => { a.filter.push([m, ...x.map((v) => (typeof v === "string" ? v : JSON.stringify(v)))].join(" ")); return q; };
    return q;
  };
  return {
    from,
    rpc: (name, args) => messen("rpc:" + name, async () => {
      welt.log.push({ art: "rpc", wer, name, args });
      const h = (welt.rpc || {})[name];
      if (!h) return { data: null, error: { message: `Could not find the function public.${name}` } };
      const r = await h(args, wer, opts);
      return { data: r?.data ?? null, error: r?.error ?? null };
    }),
    auth: {
      getUser: async (jwt) => {
        welt.log.push({ art: "auth", name: "getUser" });
        const uid = (welt.jwts || {})[jwt];
        return uid ? { data: { user: { id: uid } }, error: null } : { data: { user: null }, error: { message: "invalid JWT" } };
      },
      resetPasswordForEmail: async (...x) => { welt.log.push({ art: "auth", name: "resetPasswordForEmail", args: x }); return (welt.authAdmin?.resetPasswordForEmail?.(...x)) ?? { error: null }; },
      admin: new Proxy({}, { get: (_t, name) => async (...x) => {
        welt.log.push({ art: "auth", name, args: x });
        const h = welt.authAdmin?.[name];
        if (!h) throw new Error("banc : auth.admin." + String(name) + " non simulé");
        return h(...x);
      } }),
    },
  };
}

export const anfrage = (body, { jwt = null, kopf = {}, methode = "POST" } = {}) =>
  new Request("http://127.0.0.1/fn", { method: methode,
    headers: { "content-type": "application/json", ...(jwt ? { Authorization: "Bearer " + jwt } : {}), ...kopf },
    body: methode === "POST" ? (typeof body === "string" ? body : JSON.stringify(body ?? {})) : undefined });

export const ENV = { SUPABASE_URL: "http://127.0.0.1:1", SUPABASE_SERVICE_ROLE_KEY: "BANC-DIENST", SUPABASE_ANON_KEY: "BANC-ANON" };
export const zaehle = (welt, f) => (welt.log || []).filter(f).length;
