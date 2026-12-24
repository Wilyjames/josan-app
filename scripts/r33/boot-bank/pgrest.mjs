// ============================================================
//  R3.3 · PERF · EIN MINIMALES POSTGREST-DOUBLE AUF PGLITE (27.10.2026).
//
//  Die Boot-Bank (bank.mjs) lässt die GEBAUTE App in Chromium laufen; jeder
//  Aufruf an Supabase wird per page.route hierher umgeleitet. Hier läuft er
//  gegen eine PGlite-Datenbank mit ALLEN Migrationen, unter der Rolle
//  `authenticated` und den JWT-Claims des angemeldeten Kontos — die RLS und
//  die Türen (app_state_lesbar, kv_tabellen_lesen …) entscheiden wie auf
//  Staging. Nichts verlässt die Maschine.
//
//  Abgedeckt: GET/HEAD/POST/PATCH/DELETE auf /rest/v1/<tabelle> (select,
//  eq/neq/in/gt/gte/lt/lte/like/ilike/is, order, limit, offset, on_conflict,
//  Prefer return=representation / resolution=merge-duplicates / count=exact,
//  Accept vnd.pgrst.object+json), POST /rest/v1/rpc/<fn>, /auth/v1/token,
//  /auth/v1/user, /auth/v1/logout. Unbekanntes → 400 und Eintrag in `fremd`,
//  damit die Bank sieht, was sie nicht kann.
// ============================================================

/** Une colonne `date` sort de PostgREST en « 2026-12-28 », jamais en horodatage (PGlite en ferait un Date, donc « …T00:00:00.000Z »). 1082 = date. */
const WIE_POSTGREST = { parsers: { 1082: (w) => w } };

const ident = (s) => {
  const j = /^([A-Za-z_][A-Za-z0-9_]*)->>([A-Za-z_][A-Za-z0-9_]*)$/.exec(s); if (j) return '"' + j[1] + '"->>\'' + j[2] + "'";   // « daten->>zurueck_grund », comme PostgREST
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(s)) throw new Error("Bezeichner: " + s);
  return '"' + s + '"';
};
/** Eine Spalte im Filter oder in der Reihenfolge, auch mit JSON-Pfad wie bei PostgREST : „daten->>grund“, „daten->a->>b“. */
const spalte = (s) => {
  const [kopf, ...weg] = s.split(/(->>|->)/);
  let aus = ident(kopf);
  for (let i = 0; i < weg.length; i += 2) {
    if (!/^[A-Za-z0-9_]+$/.test(weg[i + 1])) throw new Error("JSON-Pfad: " + s);
    aus += /^[0-9]+$/.test(weg[i + 1]) ? weg[i] + weg[i + 1] : `${weg[i]}'${weg[i + 1]}'`;
  }
  return weg.length ? `(${aus})` : aus;
};
const json = (v) => JSON.stringify(v, (_k, x) => (typeof x === "bigint" ? Number(x) : x));

/** Ein Wert aus der URL (PostgREST-Literal). */
function literal(s) { return decodeURIComponent(s); }

function inListe(s) {
  // in.(a,b,"c,d")
  const m = /^\((.*)\)$/.exec(s);
  if (!m) throw new Error("in: " + s);
  const aus = []; let cur = ""; let q = false;
  for (let i = 0; i < m[1].length; i++) {
    const c = m[1][i];
    if (c === '"') { q = !q; continue; }
    if (c === "\\" && q) { cur += m[1][++i]; continue; }
    if (c === "," && !q) { aus.push(cur); cur = ""; continue; }
    cur += c;
  }
  if (m[1].length) aus.push(cur);
  return aus;
}

/** Eine Bedingung in einem « or=(…) » : or(…), and(…) oder spalte.op.wert. */
function bedingungSql(x, werte, praefix) {
  const g = /^(or|and)\((.*)\)$/s.exec(x); if (g) return filterSql([[g[1], `(${g[2]})`]], werte, praefix).slice(7);
  const p = x.indexOf("."), wert = x.slice(p + 1), ohne = wert.replace(/^([a-z]+)\."(.*)"$/s, (_, o, w) => `${o}.${w.replace(/\\(.)/g, "$1")}`);
  return x.slice(0, p) === "updated_at" ? (werte.push(ohne.slice(ohne.indexOf(".") + 1)), `${praefix}updated_at ${ohne.startsWith("neq.") ? "<>" : "="} $${werte.length}::text::timestamptz`) : filterSql([[x.slice(0, p), ohne]], werte, praefix).slice(7);
}

function filterSql(params, werte, praefix = "") {
  const where = [];
  for (const [k, roh] of params) {
    if (["select", "order", "limit", "offset", "on_conflict", "columns"].includes(k)) continue;
    if (k === "or" || k === "and") { where.push(`(${spaltenTeilen(roh.replace(/^\(|\)$/g, "")).map((x) => bedingungSql(x, werte, praefix)).join(` ${k} `)})`); continue; }
    let v = roh; let nicht = false;
    if (v.startsWith("not.")) { nicht = true; v = v.slice(4); }
    const p = v.indexOf(".");
    const op = v.slice(0, p); const rest = v.slice(p + 1);
    const col = praefix && /->/.test(k) ? spalte(k).replace("(", "(" + praefix) : praefix + spalte(k);
    let s;
    if (op === "in") { werte.push(inListe(rest)); s = `${col}::text = any($${werte.length}::text[])`; }
    else if (op === "is") { s = `${col} is ${rest === "null" ? "null" : rest === "true" ? "true" : rest === "false" ? "false" : "null"}`; }
    else {
      const sqlOp = { eq: "=", neq: "<>", gt: ">", gte: ">=", lt: "<", lte: "<=", like: "like", ilike: "ilike" }[op];
      if (!sqlOp) throw new Error("Operator " + op);
      let x = literal(rest);
      if (op === "like" || op === "ilike") x = x.replace(/\*/g, "%");
      werte.push(x); s = `${col}::text ${sqlOp} $${werte.length}::text`;
      if (op === "gt" || op === "gte" || op === "lt" || op === "lte") s = `${col} ${sqlOp} $${werte.length}`;
    }
    where.push(nicht ? `not (${s})` : s);
  }
  return where.length ? " where " + where.join(" and ") : "";
}

/** Teilt an den Kommas außerhalb von Klammern : „a,kind(b,c)“ → ["a", "kind(b,c)"]. */
export function spaltenTeilen(sel) {
  const aus = []; let tief = 0, wort = "", zitat = false;
  for (const z of String(sel || "")) { if (z === '"' && !wort.endsWith("\\")) zitat = !zitat; if (z === "(" && !zitat) tief++; if (z === ")" && !zitat) tief--; if (z === "," && !tief && !zitat) { aus.push(wort); wort = ""; } else wort += z; }
  return wort ? [...aus, wort] : aus;
}
/** `kinder` : Map Kindtabelle → { spalte, eltern } (Fremdschlüssel auf die gelesene Tabelle) ; „kind(a,b)“ wird eine Liste, wie bei PostgREST. */
function selectSql(sel, kinder = null) {
  if (!sel || sel === "*") return "*";
  return spaltenTeilen(sel).map((c) => {
    c = c.trim();
    if (c === "*") return "*";
    const m = /^([a-z_][a-z0-9_]*)\(([a-z0-9_,\s]+)\)$/i.exec(c), kind = m && kinder && kinder.get(m[1]);
    if (kind) return `coalesce((select json_agg(json_build_object(${m[2].split(",").map((x) => `'${ident(x.trim())}', k.${ident(x.trim())}`).join(", ")})) from public.${ident(m[1])} k where k.${ident(kind.spalte)} = ${kind.eltern}.id), '[]'::json) as ${ident(m[1])}`;
    if (/\(/.test(c)) throw new Error("Einbettung nicht unterstützt: " + c);
    const [name, alias] = c.includes(":") ? c.split(":").reverse() : [c, null];
    return alias ? `${ident(name)} as ${ident(alias)}` : ident(name);
  }).join(", ");
}

function orderSql(o) {
  if (!o) return "";
  return " order by " + o.split(",").map((t) => {
    const [c, ...mods] = t.split(".");
    return spalte(c) + (mods.includes("desc") ? " desc" : " asc") + (mods.includes("nullslast") ? " nulls last" : mods.includes("nullsfirst") ? " nulls first" : "");
  }).join(", ");
}

/** Base64url eines JSON-Objekts. */
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
export function fakeJwt(user) {
  const jetzt = Math.floor(Date.now() / 1000);
  return [b64({ alg: "HS256", typ: "JWT" }), b64({ sub: user.id, email: user.email, role: "authenticated", aud: "authenticated", iat: jetzt, exp: jetzt + 86400 * 30 }), "sig"].join(".");
}
export function fakeSession(user) {
  const jetzt = Math.floor(Date.now() / 1000);
  return { access_token: fakeJwt(user), token_type: "bearer", expires_in: 86400 * 30, expires_at: jetzt + 86400 * 30, refresh_token: "r-" + user.id,
    user: { id: user.id, aud: "authenticated", role: "authenticated", email: user.email, app_metadata: { provider: "email" }, user_metadata: {}, created_at: "2026-01-01T00:00:00Z" } };
}

export class PgRest {
  /** db: PGlite ; nutzer: Map(email → {id,email}) */
  constructor(db, nutzer) {
    this.db = db; this.nutzer = nutzer; this.fremd = []; this.kette = Promise.resolve(); this.rpcArt = new Map();
    this.dbMs = 0;
  }
  /** Alle Abfragen hintereinander (PGlite kennt eine Verbindung). */
  // R3.4 : la file est celle de la BASE, pas de l'instance — deux rôles mesurés en parallèle
  // (bank.mjs --parallel) ne s'intercalent jamais entre set_config et la requête.
  seriell(fn) { const k = this.db.__kette || Promise.resolve(); const p = k.then(fn, fn); this.db.__kette = p.catch(() => {}); return p; }

  async alsKonto(sub, fn, frage = null) {
    return this.seriell(async () => {
      const t0 = performance.now();
      try {
        return await this.db.transaction(async (tx) => {
          if (sub) {
            await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [json({ sub, role: "authenticated" }), sub]);
            await tx.exec("set local role authenticated");
          } else await tx.exec("set local role anon");
          if (frage) await tx.query("select set_config('request.headers', $1, true), set_config('request.method', $2, true), set_config('request.path', $3, true)", [json(frage.headers), frage.method, frage.path]);   // wie PostgREST
          return await fn(tx);
        });
      } finally { this.dbMs += performance.now() - t0; }
    });
  }

  async fnArt(name) {
    if (this.rpcArt.has(name)) return this.rpcArt.get(name);
    const r = await this.seriell(() => this.db.query(
      `select p.proretset, t.typtype, t.typname, p.proargnames namen, (select array_agg(format_type(u.t, null) order by u.o) from unnest(coalesce(p.proallargtypes, p.proargtypes::oid[])) with ordinality u(t, o)) typen from pg_proc p join pg_type t on t.oid = p.prorettype
       join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = $1 limit 1`, [name]));
    const z = r.rows[0] || null;
    this.rpcArt.set(name, z);
    return z;
  }

  /** Antwort { status, headers, body(string) } auf eine Anfrage. */
  async behandeln({ method, url, headers, body }) {
    const u = new URL(url);
    const pfad = u.pathname;
    try {
      if (pfad.startsWith("/auth/v1/")) return this.auth(method, pfad, u, headers, body);
      const auth = headers.authorization || headers.Authorization || "";
      const sub = this.subAus(auth);
      try {
        if (pfad.startsWith("/rest/v1/rpc/")) return await this.rpc(pfad.slice(13), sub, body, headers);
        if (pfad.startsWith("/rest/v1/")) return await this.tabelle(method, pfad.slice(9), u, sub, headers, body);
      } catch (e) { if (!sub) e.anon = true; throw e; }
      this.fremd.push(method + " " + pfad);
      return { status: 404, body: "{}" };
    } catch (e) {
      const msg = String(e && e.message || e);
      const code = e && e.code ? e.code : (/permission denied|row-level security/i.test(msg) ? "42501" : "P0001");
      const status = code === "42501" ? (e && e.anon ? 401 : 403) : code === "42883" || code === "PGRST202" ? 404 : code === "PT409" ? 409 : 400;
      if (/nicht unterstützt|Operator|Bezeichner/.test(msg)) this.fremd.push(method + " " + pfad + u.search + " → " + msg);
      return { status, body: json({ code, message: msg, details: null, hint: null }) };
    }
  }

  subAus(auth) {
    const t = String(auth).replace(/^Bearer\s+/i, "").split(".");
    if (t.length !== 3) return null;
    try { const p = JSON.parse(Buffer.from(t[1], "base64url").toString()); return p.role === "authenticated" ? p.sub : null; } catch { return null; }
  }

  auth(method, pfad, u, headers, body) {
    if (pfad === "/auth/v1/token") {
      const b = body ? JSON.parse(body) : {};
      let n = null;
      if (u.searchParams.get("grant_type") === "password") n = this.nutzer.get(String(b.email || "").toLowerCase());
      else if (u.searchParams.get("grant_type") === "refresh_token") n = [...this.nutzer.values()].find((x) => "r-" + x.id === b.refresh_token);
      if (!n) return { status: 400, body: json({ error: "invalid_grant", error_description: "Invalid login credentials" }) };
      return { status: 200, body: json(fakeSession(n)) };
    }
    if (pfad === "/auth/v1/user") {
      const sub = this.subAus(headers.authorization || "");
      const n = [...this.nutzer.values()].find((x) => x.id === sub);
      if (!n) return { status: 401, body: json({ message: "invalid JWT" }) };
      return { status: 200, body: json(fakeSession(n).user) };
    }
    if (pfad === "/auth/v1/logout") return { status: 204, body: "" };
    this.fremd.push(method + " " + pfad);
    return { status: 404, body: "{}" };
  }

  async rpc(name, sub, body, headers) {
    ident(name);
    const art = await this.fnArt(name);
    if (!art) return { status: 404, body: json({ code: "PGRST202", message: "Could not find the function public." + name }) };
    const args = body ? JSON.parse(body) : {};
    const namen = Object.keys(args);
    const werte = namen.map((k) => { const v = args[k]; const typ = (art.typen || [])[(art.namen || []).indexOf(k)]; return v !== null && typeof v === "object" ? (Array.isArray(v) && (typ ? typ.endsWith("[]") : v.every((x) => typeof x === "string")) ? v : json(v)) : v; });   // P063-H2 : un tableau part en tableau quand le PARAMÈTRE en est un (bigint[] : « malformed array literal "[1]" »), en JSON sinon — comme PostgREST
    const aufruf = `public.${ident(name)}(${namen.map((k, i) => `${ident(k)} => $${i + 1}`).join(", ")})`;
    const satz = art.proretset || art.typtype === "c" ? `select * from ${aufruf}` : `select ${aufruf} as v`;
    const r = await this.alsKonto(sub, (tx) => tx.query(satz, werte, WIE_POSTGREST), { headers, method: "POST", path: "/rpc/" + name });
    let aus;
    if (art.proretset) aus = r.rows;
    else if (art.typtype === "c") aus = r.rows[0] || null;
    else { aus = r.rows[0] ? r.rows[0].v : null; }
    if (art.typname === "void") return { status: 204, body: "" };
    const einzeln = /vnd\.pgrst\.object/.test(headers.accept || "");
    if (einzeln && Array.isArray(aus)) aus = aus[0] || null;
    return { status: 200, body: json(aus) };
  }

  /** Die Kindtabellen eines select, mit ihrem Fremdschlüssel auf `tab` (einmal nachgeschlagen). */
  async kinderVon(tab, sel) {
    const aus = new Map();
    for (const c of spaltenTeilen(sel)) {
      const m = /^\s*([a-z_][a-z0-9_]*)\(/i.exec(c); if (!m) continue;
      const k = tab + ">" + m[1]; this.kindArt = this.kindArt || new Map();
      if (!this.kindArt.has(k)) {
        const r = await this.seriell(() => this.db.query("select a.attname spalte from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1] where c.contype = 'f' and array_length(c.conkey, 1) = 1 and c.conrelid = to_regclass($1) and c.confrelid = to_regclass($2) limit 1", ["public." + ident(m[1]), "public." + ident(tab)]));
        this.kindArt.set(k, r.rows[0] ? { spalte: r.rows[0].spalte, eltern: "public." + ident(tab) } : null);
      }
      aus.set(m[1], this.kindArt.get(k));
    }
    return aus;
  }

  /** Die Spalten des Primärschlüssels (einmal nachgeschlagen). */
  async schluesselVon(tab) {
    this.pkArt = this.pkArt || new Map();
    if (!this.pkArt.has(tab)) { const r = await this.seriell(() => this.db.query("select a.attname spalte from pg_index i join unnest(i.indkey) with ordinality k(nr, platz) on true join pg_attribute a on a.attrelid = i.indrelid and a.attnum = k.nr where i.indisprimary and i.indrelid = $1::regclass order by k.platz", ["public." + ident(tab)])); this.pkArt.set(tab, r.rows.map((x) => x.spalte)); }
    return this.pkArt.get(tab);
  }

  async tabelle(method, tab, u, sub, headers, body) {
    const t = "public." + ident(tab);
    const p = [...u.searchParams.entries()];
    const sel = u.searchParams.get("select");
    const prefer = String(headers.prefer || "");
    const einzeln = /vnd\.pgrst\.object/.test(headers.accept || "");
    const werte = [];
    let satz;
    if (method === "GET" || method === "HEAD") {
      satz = `select ${selectSql(sel, /\(/.test(sel || "") ? await this.kinderVon(tab, sel) : null)} from ${t}${filterSql(p, werte)}${orderSql(u.searchParams.get("order"))}`
        + (u.searchParams.get("limit") ? ` limit ${Number(u.searchParams.get("limit"))}` : "")
        + (u.searchParams.get("offset") ? ` offset ${Number(u.searchParams.get("offset"))}` : "");
    } else if (method === "POST") {
      let zeilen = body ? JSON.parse(body) : [];
      if (!Array.isArray(zeilen)) zeilen = [zeilen];
      if (!zeilen.length) return { status: 201, body: "[]" };
      const spalten = [...new Set(zeilen.flatMap((z) => Object.keys(z)))];
      werte.push(json(zeilen));
      const upsert = /resolution=merge-duplicates/.test(prefer);
      const ignore = /resolution=ignore-duplicates/.test(prefer);
      const konflikt = u.searchParams.get("on_conflict");
      satz = `insert into ${t} (${spalten.map(ident).join(", ")}) select ${spalten.map(ident).join(", ")} from json_populate_recordset(null::${t}, $1::json)`;
      if (upsert || ignore) {
        // ohne on_conflict nimmt PostgREST den Primärschlüssel
        const ziel = konflikt ? konflikt.split(",").map(ident).join(", ") : (await this.schluesselVon(tab)).map(ident).join(", ");
        if (!ziel) throw new Error("upsert: Tabelle ohne Primärschlüssel");
        satz += ignore ? ` on conflict (${ziel}) do nothing` : ` on conflict (${ziel}) do update set ${spalten.map((c) => `${ident(c)} = excluded.${ident(c)}`).join(", ")}`;
      }
      satz += " returning " + selectSql(sel);
    } else if (method === "PATCH") {
      const z = body ? JSON.parse(body) : {};
      const spalten = Object.keys(z);
      werte.push(json(z));
      const w = filterSql(p, werte, t + ".");
      satz = `update ${t} set ${spalten.map((c) => `${ident(c)} = r.${ident(c)}`).join(", ")} from json_populate_record(null::${t}, $1::json) r${w}`
        .replace(" from json_populate_record", " from (select * from json_populate_record").replace("::json) r", "::json)) r");
      satz += " returning " + (sel ? selectSql(sel).split(", ").map((c) => (c === "*" ? `${t}.*` : `${t}.${c}`)).join(", ") : `${t}.*`);
    } else if (method === "DELETE") {
      satz = `delete from ${t}${filterSql(p, werte)} returning ${selectSql(sel)}`;
    } else throw new Error("Methode nicht unterstützt: " + method);
    const r = await this.alsKonto(sub, (tx) => tx.query(satz, werte, WIE_POSTGREST), { headers, method, path: "/" + tab });
    const rows = r.rows;
    const status = method === "POST" ? 201 : 200;
    const kopf = {};
    if (/count=exact/.test(prefer)) kopf["content-range"] = `0-${Math.max(0, rows.length - 1)}/${rows.length}`;
    if (method !== "GET" && method !== "HEAD" && !/return=representation/.test(prefer)) return { status: method === "POST" ? 201 : 204, headers: kopf, body: "" };
    if (einzeln) {
      if (rows.length > 1) return { status: 406, body: json({ code: "PGRST116", message: "multiple rows" }) };
      if (!rows.length) return { status: 406, body: json({ code: "PGRST116", message: "JSON object requested, multiple (or no) rows returned", details: "The result contains 0 rows" }) };
      return { status, headers: kopf, body: json(rows[0]) };
    }
    return { status, headers: kopf, body: method === "HEAD" ? "" : json(rows) };
  }
}
