// ============================================================
//  27.10.2026 (Release 3.1) — LA PORTE PostgREST JOUÉE DANS PGlite, partagée.
//  Même machine que rls-lesen-smoke-pglite.test.js (copiée de là), plus un
//  PROTOCOLE : chaque réponse (table, RPC) y est notée avec son statut, pour
//  qu'un banc exige « 0 réponse >= 400 » sur un geste réel.
//  Usage : vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());
// ============================================================
export const G = { db: null, sub: null, protokoll: [], authHoerer: [],
  /** H2-ter (06.11.2026) : connecter un compte AUSSI pour l'app — `sub` (la base) et la session annoncée comme
   *  Supabase le fait (SIGNED_IN), pour que `kontoId()` le connaisse. Additif : sans appel, rien ne change. */
  anmelden(id) { G.sub = id; for (const cb of G.authHoerer) cb("SIGNED_IN", id ? { user: { id } } : null); } };
// ------------------------------------------------------------
//  PostgREST, ce que supabase.js et les repositories en demandent, joué en SQL
// ------------------------------------------------------------
// UNE requête à la fois : la session (claims + rôle) ne se mélange jamais
// entre deux appels qui courent en même temps (cloches, Verlauf).
// ZUG5-ROT (04.11.2026) : la file est CELLE DE G, partagée avec tout aufsatz qui parle à la même base
// (k4/_glocke-rest.js) — deux files sur une PGlite mêlaient leurs sessions : le set_config de l'une
// tombait entre le set_config et la requête de l'autre (la cloche de A jugée sous les claims de L).
let kette = Promise.resolve();
export const reihe = (fn) => { const r = kette.then(fn, fn); kette = r.then(() => {}, () => {}); return r; };
G.reihe = reihe;
// INVENTAIRE ZÉRO (11.11.2026, A.t32) : FERMETURE ORDONNÉE. Un appel déjà dans la file (set_config / set role /
// requête) peut courir encore quand le banc ferme la base — « PGlite is closed », rejet non tenu. On vide la
// file AVANT de fermer : attente explicite de la fin de ce qui a commencé, aucun délai.
G.schliessen = async () => { await reihe(() => {}); if (G.db) await G.db.close(); };
function sql(text, params) {
  const sub = G.sub;
  // R3.4 : `G.latenz` (ms) — l'aller-retour du Staging, simulé AVANT la file
  // (les requêtes d'un même geste se recouvrent comme au réseau).
  if (G.latenz) return new Promise((r) => setTimeout(r, G.latenz)).then(() => reihe(() => ausfuehren(sub, text, params)));
  return reihe(() => ausfuehren(sub, text, params));
}
function ausfuehren(sub, text, params) {
  return (async () => {
    const db = G.db;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return { rows: (await db.query(text, params)).rows, error: null }; }
    catch (e) { return { rows: null, error: { code: e.code || "XX000", message: String(e.message || e) } }; }
    finally { await db.exec("reset role"); }
  })();
}
export const status = (e) => (!e ? 200 : e.code === "42501" ? 403 : e.code === "23505" ? 409 : e.code === "42P01" || e.code === "42883" ? 404 : 400);
function von(tabelle) {
  const st = { op: "select", cols: "*", f: [], in: null, p: null, ret: null, lim: null };
  const ident = (c) => '"' + String(c).replace(/"/g, "") + '"';
  const where = (params) => {
    const w = [];
    for (const [c, op, v] of st.f) { params.push(v); w.push(`${ident(c)} ${op} $${params.length}`); }
    if (st.in) { params.push(st.in[1]); w.push(`${ident(st.in[0])} = any($${params.length})`); }
    return w.length ? " where " + w.join(" and ") : "";
  };
  const lauf = async (einzeln) => {
    const params = [];
    let r;
    if (st.op === "select") {
      r = await sql(`select ${st.cols === "*" ? "*" : st.cols.split(",").map(ident).join(",")} from public.${ident(tabelle)}${where(params)}${st.lim ? " limit " + st.lim : ""}`, params);
    } else if (st.op === "update") {
      const set = Object.keys(st.p).map((k) => { params.push(st.p[k]); return `${ident(k)} = $${params.length}`; });
      r = await sql(`update public.${ident(tabelle)} set ${set.join(",")}${where(params)} returning *`, params);
    } else {
      const ks = Object.keys(st.p);
      const vs = ks.map((k) => { params.push(st.p[k]); return "$" + params.length; });
      const konflikt = st.op === "upsert" ? ` on conflict (key) do update set ${ks.map((k) => `${ident(k)} = excluded.${ident(k)}`).join(",")}` : "";
      r = await sql(`insert into public.${ident(tabelle)} (${ks.map(ident).join(",")}) values (${vs.join(",")})${konflikt} returning *`, params);
    }
    G.protokoll.push({ tabelle, op: st.op, cols: st.cols, key: (st.p && st.p.key) || (st.f.find((x) => x[0] === "key") || [])[2], status: r.error ? status(r.error) : 200, fehler: r.error && r.error.message, zeilen: r.rows ? r.rows.length : 0 });
    if (r.error) return { data: null, error: r.error, status: status(r.error) };
    const zeilen = st.op === "select" || st.ret ? r.rows : null;
    return { data: einzeln ? (zeilen && zeilen[0]) || null : zeilen, error: null, status: 200 };
  };
  const b = {
    select(c) { if (st.op === "select") st.cols = c || "*"; else st.ret = c; return b; },
    update(p) { st.op = "update"; st.p = p; return b; },
    insert(p) { st.op = "insert"; st.p = Array.isArray(p) ? p[0] : p; return b; },
    upsert(p) { st.op = "upsert"; st.p = Array.isArray(p) ? p[0] : p; return b; },
    eq(c, v) { st.f.push([c, "=", v]); return b; },
    gt(c, v) { st.f.push([c, ">", v]); return b; },
    neq(c, v) { st.f.push([c, "<>", v]); return b; },   // R3.3 P5a : la relecture « seulement si la version a changé »
    in(c, v) { st.in = [c, v]; return b; },
    limit(n) { st.lim = n; return b; },
    not() { return b; }, like() { return b; }, order() { return b; }, gte() { return b; }, lte() { return b; },
    is() { return b; }, or() { return b; }, range() { return b; },
    abortSignal() { return b; },
    maybeSingle() { return lauf(true); }, single() { return lauf(true); },
    then(ok, nein) { return lauf(false).then(ok, nein); },
  };
  return b;
}
// R3.5 · 28.10.2026 (perf login) : les paramètres text[]/bigint[] de la porte (kv_tabellen_lesen*) partent en tableau,
// comme PostgREST les convertit — en texte JSON, Postgres les refusait (« malformed array literal »).
const TEXT_ARRAYS = new Set(["p_keys", "p_versionen", "p_staende", "p_wurzeln", "p_ids", "p_entfernen"]);   // EXT-19 (28.10.2026) : p_ids de dokumente_entfernen · 3.5.4 : p_entfernen de app_state_setzen_mit_entfernen
function rpc(name, args) {
  const lauf = async () => {
    const ks = Object.keys(args || {});
    const r = await sql(`select * from public.${name.replace(/[^a-z0-9_]/gi, "")}(${ks.map((k, i) => `${k} => $${i + 1}`).join(",")})`,
      ks.map((k) => (TEXT_ARRAYS.has(k) && Array.isArray(args[k]) ? args[k] : args[k] != null && typeof args[k] === "object" ? JSON.stringify(args[k]) : args[k])));
    G.protokoll.push({ rpc: name, key: args && args.p_key, status: r.error ? status(r.error) : 200, fehler: r.error && r.error.message });
    if (r.error) return { data: null, error: r.error, status: status(r.error) };
    const zeilen = r.rows;
    const eine = zeilen.length === 1 && Object.keys(zeilen[0]).length === 1 && Object.keys(zeilen[0])[0] === name;
    return { data: eine ? zeilen[0][name] : zeilen, error: null, status: 200 };
  };
  const p = { abortSignal() { return p; }, then(ok, nein) { return lauf().then(ok, nein); } };
  return p;
}
export const supabaseModul = () => ({
  createClient: () => ({
    from: (t) => von(t),
    rpc: (n, a) => rpc(n, a),
    storage: { from: () => ({ upload: async () => ({ error: null }), download: async () => ({ data: null, error: null }) }) },
    auth: {
      onAuthStateChange: (cb) => { G.authHoerer.push(cb); setTimeout(() => cb("INITIAL_SESSION", G.sub ? { user: { id: G.sub } } : null), 0); return { data: { subscription: { unsubscribe() {} } } }; },
      getSession: async () => ({ data: { session: G.sub ? { user: { id: G.sub } } : null } }),
      getUser: async () => ({ data: { user: G.sub ? { id: G.sub } : null } }),
      refreshSession: async () => ({ data: { session: null }, error: null }),
      signOut: async () => ({}),
    },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: () => {},
  }),
});
