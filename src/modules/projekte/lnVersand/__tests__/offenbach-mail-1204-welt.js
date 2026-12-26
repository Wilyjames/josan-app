// ============================================================
//  M10-C3 (04.12.2026) — LE DÉCOR des bancs « offenbach-mail-1204 » : l'envoi par e-mail du LN d'un projet Offenbach,
//  de bout en bout, SANS AUCUN RÉSEAU.
//   · la base : PGlite, toutes les migrations + seed + droits de production (droits-fuites/_basis.js) ;
//   · la fonction de bord LIVRÉE supabase/functions/ln-mail/index.ts, transpilée et jouée telle quelle : seuls ses
//     trois `import` sont retirés et remplacés par les MÊMES modules (kern.js, lnNummerKern.js) et par un client
//     Supabase du banc, qui parle à PGlite (une requête = un savepoint, comme une transaction PostgREST) ;
//   · Microsoft Graph SIMULÉ (login + /sendMail + « Gesendete Elemente » + Posteingang) : toute autre adresse lève.
//  DONNÉES INVENTÉES : adresses @example.com, LN et PDF fictifs, aucun nom de personne, aucun secret (les trois
//  « secrets » MS_* du banc valent « banc-… »).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { transformWithOxc } from "vite";
import * as K from "../../../../../supabase/functions/ln-mail/kern.js";
import { graphTokenCacheLeeren } from "../../../../../supabase/functions/_shared/graph.js";
import { lnMailBetreff, lnNummerParse } from "../../../ln/lnNummerKern.js";
import { basisAufbauen, KONTEN } from "../../../../__tests__/droits-fuites/_basis.js";

export { K, KONTEN, graphTokenCacheLeeren };
export const DIENST = "banc-dienst-schluessel";
export const ENV = Object.freeze({ SUPABASE_URL: "http://banc.invalid", SUPABASE_SERVICE_ROLE_KEY: DIENST,
  MS_TENANT_ID: "banc-tenant", MS_CLIENT_ID: "banc-client", MS_CLIENT_SECRET: "banc-geheim" });
export const PDF_B64 = "JVBERi0xLjQKJWJhbmMK";   // « %PDF-1.4 %banc » : un faux PDF

// ---------------------------------------------------------------- les 4 projets (forme de la pose M3 du 04.12)
const P = (pnr, titel, buchstabe, mehr = {}) => ({ id: `offenbach-${pnr.toLowerCase()}`, titel, kunde: "Infrago", pnr, shareId: "", sap: "",
  anrs: [], ln_modus: "infrago_buero", ...(buchstabe ? { ln_buchstabe: buchstabe } : {}), ...mehr });
export const PF = P("G011513010", "BS FFM Mühlberg", "F", { baustellen: ["Bf Frankfurt Mühlberg"] });   // complété par la Leitung
export const PK = P("G011513011", "BS OFF Kaiserlei", "K");          // tel que créé en prod : sans « baustellen »
export const PL = P("G011513012", "BS OFF Ledermuseum", "L");
export const PM = P("G011513013", "BS OFF Marktplatz", null);        // tel que créé en prod : SANS lettre (geste de la Leitung)
export const PROJEKTE = [PF, PK, PL, PM];

const fg = (version, datei) => ({ art: "freigabe", am: "2026-12-18T10:00:00Z", von: "buero-erfunden", version, nachher: { dateiId: datei } });
/** Un LN Büro inventé ; `frei` = freigegeben (PDF de la Freigabe = file:dokp-<id>). */
export const ln = (id, tag, nummer, projekt, { frei = true, schicht = "06", ...mehr } = {}) => ({ id, vorlage: "LNW-INFRAGO", version: 1,
  variante: "infrago_buero", lnProjekt: projekt.id, lnSchicht: schicht, ...(nummer ? { lnNummer: nummer } : {}), zeitraum: { von: tag },
  zustand: frei ? "freigegeben" : "Entwurf", entscheidungen: frei ? [fg(1, `dokp-${id}`)] : [], ...mehr });
/** La semaine 51 (14.–20.12.2026), la première d'Offenbach. */
export const DOKS = [
  ln("lnf1", "2026-12-14", "F-2026-0001", PF), ln("lnf2", "2026-12-15", "F-2026-0002", PF, { schicht: "14" }),
  ln("lnf3", "2026-12-16", "F-2026-0003", PF, { frei: false }),
  ln("lnk1", "2026-12-14", "K-2026-0001", PK),
  ln("lnm1", "2026-12-14", null, PM),
];
export const W51 = "2026-12-14";   // « tag » d'un envoi manuel de la semaine 51

// ---------------------------------------------------------------- Microsoft Graph simulé
/** g.token : "ok" | 401 | "netz" ; g.senden[adresse|"*"] : "ok" | statut | "netz" | "verloren" (parti, réponse perdue),
 *  ou une FILE de ces valeurs (une par appel) ; g.suche : "ok" | statut ; g.beiToken : crochet joué à la demande du jeton. */
export function graphSim() {
  const g = { anrufe: [], postfach: [], token: "ok", senden: {}, suche: "ok", beiToken: null, n: 0, eingang: [], lesen: "ok" };
  const antwort = (status, body) => new Response(body == null ? null : JSON.stringify(body), { status });
  const code = { 401: "InvalidAuthenticationToken", 403: "ErrorAccessDenied", 404: "ErrorInvalidUser", 429: "TooManyRequests", 503: "ServiceUnavailable" };
  g.fetch = async (url, init = {}) => {
    const u = new URL(String(url)); const m = init.method || "GET";
    g.anrufe.push({ m, host: u.host, pfad: decodeURIComponent(u.pathname) });
    if (u.host === "login.microsoftonline.com" && u.pathname.endsWith("/oauth2/v2.0/token")) {
      if (typeof g.beiToken === "function") await g.beiToken();
      if (g.token === "netz") throw new Error("banc : panne réseau");
      return g.token === "ok" ? antwort(200, { access_token: "banc-jeton", expires_in: 3600 }) : antwort(g.token, { error: "invalid_client" });
    }
    if (u.host !== "graph.microsoft.com") throw new Error("banc : réseau interdit → " + u.host);
    const mm = /^\/v1\.0\/users\/([^/]+)\/(.+)$/.exec(decodeURIComponent(u.pathname));
    if (!mm) throw new Error("banc : chemin Graph inconnu");
    const [, adresse, rest] = mm;
    if (m === "POST" && rest === "sendMail") {
      const roh = g.senden[adresse] ?? g.senden["*"] ?? "ok";
      const art = Array.isArray(roh) ? (roh.length ? roh.shift() : "ok") : roh;
      const lege = () => { const b = JSON.parse(init.body); g.n += 1;
        g.postfach.push({ absender: adresse, message: b.message, marke: (b.message.singleValueExtendedProperties || [])[0]?.value || null,
          id: `m${g.n}`, conversationId: `conv-${g.n}`, internetMessageId: `<banc-${g.n}@example.com>` }); };
      if (art === "ok") { lege(); return antwort(202, null); }
      if (art === "verloren") { lege(); throw new Error("banc : réponse perdue"); }
      if (art === "netz") throw new Error("banc : panne réseau");
      return antwort(art, { error: { code: code[art] || "Fehler", message: "banc" } });
    }
    if (m === "GET" && rest === "mailFolders/sentitems/messages") {
      if (g.suche !== "ok") return antwort(g.suche, { error: { code: code[g.suche] || "Fehler" } });
      const f = u.searchParams.get("$filter") || "";
      const marke = (/ep\/value eq '([^']+)'/.exec(f) || [])[1]; const imid = (/internetMessageId eq '([^']+)'/.exec(f) || [])[1];
      const t = g.postfach.filter((x) => x.absender === adresse && (imid ? x.internetMessageId === imid : x.marke === marke));
      return antwort(200, { value: t.slice(0, 1).map((x) => ({ id: x.id, conversationId: x.conversationId, internetMessageId: x.internetMessageId })) });
    }
    if (m === "GET" && rest === "mailFolders/inbox/messages") {   // P5 23.12 : g.eingang = [{ postfach, id, subject, conversationId, receivedDateTime, von, anhaenge }]
      if (g.lesen !== "ok") return antwort(g.lesen, { error: { code: code[g.lesen] || "Fehler" } });
      const seit = Date.parse((/receivedDateTime ge (\S+)/.exec(u.searchParams.get("$filter") || "") || [])[1]);
      return antwort(200, { value: g.eingang.filter((x) => x.postfach === adresse && Date.parse(x.receivedDateTime) >= seit)
        .map((x) => ({ id: x.id, subject: x.subject, conversationId: x.conversationId, receivedDateTime: x.receivedDateTime, from: { emailAddress: { address: x.von } } })) });
    }
    const am = /^messages\/([^/]+)\/attachments$/.exec(rest);
    if (m === "GET" && am) return antwort(200, { value: (g.eingang.find((x) => x.id === am[1]) || { anhaenge: [] }).anhaenge });
    throw new Error("banc : appel Graph non simulé → " + m + " " + rest);
  };
  g.gesendet = () => g.anrufe.filter((a) => a.m === "POST" && a.pfad.endsWith("/sendMail"));
  return g;
}

/** Le stockage simulé, avec les réponses de storage-js : l'objet (Blob), « Object not found » (400 / 404), ou muet
 *  (a.stumm = statut ou "netz"). a.gelesen : chaque objet demandé. */
export function ablageSim() {
  const a = { objekte: new Map(), stumm: null, gelesen: [] };
  a.lesen = async (eimer, name) => {
    a.gelesen.push(`${eimer}/${name}`);
    if (a.stumm === "netz") throw new TypeError("fetch failed");
    if (a.stumm) return { data: null, error: { message: `HTTP ${a.stumm} error`, status: a.stumm, statusCode: String(a.stumm) } };
    if (eimer !== "kv-dateien") return { data: null, error: { message: "Bucket not found", status: 400, statusCode: "404" } };
    return a.objekte.has(name) ? { data: new Blob([a.objekte.get(name)]), error: null }
      : { data: null, error: { message: "Object not found", status: 400, statusCode: "404" } };
  };
  return a;
}

// ---------------------------------------------------------------- le client Supabase du banc (PGlite)
const ident = (s) => { if (!/^[a-z_][a-z0-9_]*$/.test(String(s))) throw new Error("banc : identifiant " + s); return `"${s}"`; };
function clientAufPglite(db, welt) {
  let sp = 0;
  const lauf = async (fn, was = "") => {   // welt.dbStumm(« rpc:nom » | « tabelle:nom:valeurs ») → la base se tait
    const name = `c3_${(sp += 1)}`;
    await db.exec(`savepoint ${name}`);
    try { if (welt.dbStumm && welt.dbStumm(was)) throw Object.assign(new Error("banc : base muette"), { code: "57014" });
      const r = await fn(); await db.exec(`release savepoint ${name}`); return r; }
    catch (e) { await db.exec(`rollback to savepoint ${name}`); return { data: null, error: { code: e.code || "banc", message: String(e.message || e) } }; }
  };
  const from = (tabelle) => {
    const a = { spalten: "*", wo: [], p: [], limit: null, zaehlen: false, einzel: false };
    const b = {
      select(spalten = "*", opt = {}) { a.spalten = spalten; a.zaehlen = !!(opt && opt.count); return b; },
      eq(c, v) { a.p.push(v); a.wo.push(`x.${ident(c)} = $${a.p.length}`); return b; },
      in(c, vs) { a.p.push(vs.map(String)); a.wo.push(`x.${ident(c)}::text = any($${a.p.length}::text[])`); return b; },
      is(c, v) { if (v !== null) throw new Error("banc : is"); a.wo.push(`x.${ident(c)} is null`); return b; },
      not(c, op, v) { if (op !== "is" || v !== null) throw new Error("banc : not"); a.wo.push(`x.${ident(c)} is not null`); return b; },
      limit(n) { a.limit = Number(n); return b; },
      maybeSingle() { a.einzel = true; return b; },
      then(ok, ko) { return lauf(async () => {
        const wo = a.wo.length ? ` where ${a.wo.join(" and ")}` : "";
        if (a.zaehlen) return { data: null, error: null, count: (await db.query(`select count(*)::int n from public.${ident(tabelle)} x${wo}`, a.p)).rows[0].n };
        const spalten = a.spalten === "*" ? "x.*" : a.spalten.split(",").map((s) => s.trim()).map((s) => {
          const e = /^([a-z_]+)\(([a-z_,]+)\)$/.exec(s);   // ressource imbriquée : ln_mail_versand(status)
          if (!e) return `x.${ident(s)}`;
          if (tabelle !== "ln_mail_versand_ln" || e[1] !== "ln_mail_versand") throw new Error("banc : imbrication " + s);
          return `(select jsonb_build_object(${e[2].split(",").map((c) => `'${c}', v.${ident(c)}`).join(", ")}) from public.ln_mail_versand v where v.id = x.versand_id) as ln_mail_versand`;
        }).join(", ");
        const r = await db.query(`select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) r from (select ${spalten} from public.${ident(tabelle)} x${wo}${a.limit ? ` limit ${a.limit}` : ""}) q`, a.p);
        const zeilen = r.rows[0].r;
        return { data: a.einzel ? (zeilen[0] ?? null) : zeilen, error: null };
      }, `tabelle:${tabelle}:${a.p.join(",")}`).then(ok, ko); },
    };
    return b;
  };
  const setArt = new Map();
  const rpc = (name, args = {}) => lauf(async () => {
    welt.rpcs.push(name);
    if (!setArt.has(name)) setArt.set(name, (await db.query("select proretset s from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace", [name])).rows[0]?.s === true);
    const k = Object.keys(args); const p = k.map((x) => args[x]);
    const ruf = `public.${ident(name)}(${k.map((x, i) => `${ident(x)} := $${i + 1}`).join(", ")})`;
    if (setArt.get(name)) return { data: (await db.query(`select coalesce(jsonb_agg(to_jsonb(q)), '[]'::jsonb) r from (select * from ${ruf} limit 1000) q`, p)).rows[0].r, error: null };   // P5 23.12 : comme l'API, 1000 lignes au plus
    const v = (await db.query(`select ${ruf} r`, p)).rows[0].r;
    return { data: v instanceof Date ? v.toISOString() : v === "" || v === undefined ? null : v, error: null };
  }, `rpc:${name}`);
  return { from, rpc,
    storage: { from: (eimer) => ({ download: (name) => welt.ablage.lesen(eimer, name) }) },
    auth: { getUser: async (jwt) => (welt.jwts[jwt] ? { data: { user: welt.jwts[jwt] }, error: null } : { data: { user: null }, error: { message: "jwt" } }) } };
}

// ---------------------------------------------------------------- la fonction de bord, transpilée
/** Le code d'une fonction de bord ln-mail (TypeScript) transpilé ; ses trois `import` sont retirés (vérifiés) et remplacés
 *  par les mêmes modules au moment de l'appel. */
export async function edgeQuelle(ts) {
  const js = (await transformWithOxc(ts, "index.ts", { lang: "ts" })).code;
  const importe = js.match(/^import [^\n]*$/gm) || [];
  if (importe.length !== 3 || !importe.some((x) => x.includes("./kern.js")) || !importe.some((x) => x.includes("lnNummerKern.js")) || !importe.some((x) => x.includes("supabase-js")))
    throw new Error("banc : les imports de ln-mail/index.ts ont changé — adapter le décor (" + importe.join(" | ") + ")");
  return js.replace(/^import [^\n]*$/gm, "");
}

// ---------------------------------------------------------------- le monde
/** { db, q, graph, ruf(aktion, werte, wer), dienst(aktion), alsKonto(wer, fn), setzen(key, wert), journal } */
export async function weltAufbauen() {
  const db = await basisAufbauen();
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q(`insert into public.role_permissions (rolle, permission) values ('ln_manager', 'sonder.ln_mail_senden'),
    ('geschaeftsfuehrung', 'sonder.ln_mail_senden'), ('administrator', 'sonder.ln_mail_senden') on conflict do nothing`);
  const setzen = (key, wert) => q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(wert)]);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"ln:mail_ms_1203":"an","ln:projekt_buero_1203":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  await setzen("state:projekte", PROJEKTE);
  await setzen("state:dokumente", DOKS);
  for (const d of DOKS) if (d.entscheidungen.length) await setzen(`file:dokp-${d.id}`, { name: "ln.pdf", type: "application/pdf", data: `data:application/pdf;base64,${PDF_B64}` });
  await q(`insert into public.ln_mail_absender (adresse, testmail_status) values ('z1@example.com', 'ok'), ('z2@example.com', 'ok'), ('z3@example.com', 'ungeprueft')`);
  await q(`update public.ln_mail_einstellungen set an = array['standard@example.com'] where projekt_key = '*'`);
  await q(`insert into public.ln_mail_einstellungen (projekt_key, aktiv, zustaendig, vertretung, an, cc, bcc, bestaetigt_am) values   -- P5 23.12 : dans ce décor une personne a déjà dit oui ; sans ce oui : p5-mail-ln-1223-pglite.test.js
    ($1, true, 'z1@example.com', 'z2@example.com', array['bauueberwachung@example.com'], array['kopie@example.com'], array['archiv@example.com'], now()),
    ($2, true, 'z1@example.com', null, '{}', '{}', '{}', now()), ($3, true, 'z1@example.com', null, '{}', '{}', '{}', now())`, [PF.id, PK.id, PM.id]);


  const quelle = await edgeQuelle(fs.readFileSync(path.join(process.cwd(), "supabase/functions/ln-mail/index.ts"), "utf8"));
  let edge = { quelle, K };   // M40-CB : la fonction de bord jouée (par défaut celle du dépôt) ; welt.edgeSetzen la remplace (banc AUS contre la prod nue)

  const JWTS = Object.fromEntries(["lnb", "chefin", "master", "einsatzleiter"].map((d) => [`jwt-${d}`, { id: KONTEN[d].sub, email: `${d}@example.com` }]));
  const welt = { db, q, setzen, graph: graphSim(), ablage: ablageSim(), dbStumm: null, journal: [], rpcs: [], env: { ...ENV }, jwts: { ...JWTS } };
  const konsole = { log: (...a) => welt.journal.push(a.join(" ")), warn: (...a) => welt.journal.push(a.join(" ")), error: (...a) => welt.journal.push(a.join(" ")) };
  const handler = () => {
    let h = null;
    const Deno = { env: { get: (k) => welt.env[k] }, serve: (x) => { h = x; } };
    new Function("createClient", "K", "lnMailBetreff", "lnNummerParse", "Deno", "console", "fetch", edge.quelle)(
      () => clientAufPglite(db, welt), edge.K, lnMailBetreff, lnNummerParse, Deno, konsole, (u, i) => welt.graph.fetch(u, i));
    return h;
  };
  const post = async (kopf, body) => {
    const r = await handler()(new Request("http://banc.invalid/ln-mail", { method: "POST", headers: { "content-type": "application/json", ...(kopf ? { authorization: kopf } : {}) }, body: JSON.stringify(body) }));
    return { status: r.status, ...(await r.json()) };
  };
  /** Un appel de l'app (JWT de `wer`). */
  welt.ruf = (aktion, werte = {}, wer = "lnb") => post(`Bearer jwt-${wer}`, { aktion, ...werte });
  /** M40-CB : jouer une autre fonction de bord ({ quelle: edgeQuelle(ts), K: son kern.js }) ; sans argument, celle du dépôt. */
  welt.edgeSetzen = (e) => { edge = e || { quelle, K }; };
  /** Le tic (clé de service). */
  welt.dienst = (aktion = "faellig") => post(`Bearer ${DIENST}`, { aktion });
  welt.ohneAnmeldung = (aktion, werte = {}) => post(null, { aktion, ...werte });
  /** Une requête SQL au nom d'un compte (rôle authenticated + JWT). */
  welt.alsKonto = async (wer, fn) => {
    await db.exec("savepoint c3k");
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let r;
    try { r = await fn(); await db.exec("reset role"); }
    catch (e) { await db.exec("rollback to savepoint c3k"); await db.exec("reset role"); r = e.code || String(e.message || e); }
    await db.query("select set_config('request.jwt.claims', '', false)");
    return r;
  };
  /** Chaque cas dans une transaction annulée ; Graph et jeton remis à neuf. */
  welt.beginn = async () => { welt.graph = graphSim(); welt.ablage = ablageSim(); welt.dbStumm = null; welt.journal.length = 0; welt.rpcs.length = 0; welt.env = { ...ENV }; welt.jwts = { ...JWTS }; graphTokenCacheLeeren(); await db.exec("begin"); };
  welt.ende = async () => { await db.exec("rollback"); };
  welt.glocken = (art) => q("select n.typ, n.titel, n.text, n.zurueckgezogen_am, p.drole from public.notifications n join public.profiles p on p.id = n.empfaenger_id where n.quelle_id like $1 order by p.drole", [`ln-mail:${art || "%"}:%`]);
  welt.versand = () => q("select id, projekt_key, periode_schluessel, art, grund, absender, empfaenger_anzahl, empfaenger_hash, marke, status, versuche, message_id, internet_message_id, conversation_id, fehler, ausgeloest_von, gesendet_am from public.ln_mail_versand order by id");
  return welt;
}
