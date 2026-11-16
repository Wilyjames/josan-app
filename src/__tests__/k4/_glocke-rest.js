// ============================================================
//  29.10.2026 · K4-NOTIF-KV-AUS — die Glocke an der PGlite-Bank.
//
//  Der gemeinsame Doppelgänger (w4/_pglite-rest.js) kennt für `from()` nur
//  eq/gt/neq/in/limit und reicht Arrays an RPCs als JSON-Text weiter. Die
//  Glocke liest ihre Zeilen aber seitenweise (order/range/is/or, count) mit
//  eingebettetem Lesestand (`notification_gelesen(profil,gelesen_am)`) und
//  ruft glocke_lesestand/glocke_meldungen mit text[]. Dieser Aufsatz gilt NUR
//  für die Tabellen der Glocke und für RPC-Argumente, deren Typ in pg_proc ein
//  Array ist ; alles andere geht unverändert an den gemeinsamen Doppelgänger.
//  Gleiche Sitzung wie dort : request.jwt.claims + `set role authenticated`.
// ============================================================
const GLOCKEN_TABELLEN = new Set(["notifications", "notification_gelesen"]);

export function glockeKlient(basis, G) {
  // ZUG5-ROT (04.11.2026) : LA file du doppelgänger commun (G.reihe, w4/_pglite-rest.js), pas une seconde :
  // deux files sur la même PGlite entrelaçaient set_config / set role / requête de deux sessions — mesuré :
  // « A ablehnen » jugé sous les claims de L (dont le Verlauf courait encore) → 0 ligne → « Bereits bestätigt ».
  let kette = Promise.resolve();
  const reihe = G.reihe || ((fn) => { const r = kette.then(fn, fn); kette = r.then(() => {}, () => {}); return r; });
  const sql = (text, params) => { const sub = G.sub; return reihe(async () => {
    const db = G.db;
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return { rows: (await db.query(text, params)).rows, error: null }; }
    catch (e) { return { rows: null, error: { code: e.code || "XX000", message: String(e.message || e) } }; }
    finally { await db.exec("reset role"); }
  }); };
  const ident = (c) => '"' + String(c).replace(/"/g, "") + '"';
  const teile = (s) => { const out = []; let t = "", tiefe = 0; for (const ch of String(s)) { if (ch === "(") tiefe++; if (ch === ")") tiefe--; if (ch === "," && !tiefe) { out.push(t.trim()); t = ""; } else t += ch; } if (t.trim()) out.push(t.trim()); return out; };
  const fkCache = new Map();
  async function fk(kind, eltern) {
    const k = kind + ">" + eltern;
    if (!fkCache.has(k)) {
      const r = await sql(`select a.attname as von, b.attname as nach from pg_constraint c
        join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1]
        join pg_attribute b on b.attrelid = c.confrelid and b.attnum = c.confkey[1]
        where c.contype = 'f' and c.conrelid = ('public.' || $1)::regclass and c.confrelid = ('public.' || $2)::regclass limit 1`, [kind, eltern]);
      fkCache.set(k, r.rows && r.rows[0]);
    }
    return fkCache.get(k);
  }
  function tisch(tabelle) {
    const st = { op: "select", cols: "*", f: [], oder: [], ordnung: [], von: null, bis: null, lim: null, p: null, ret: null, count: false };
    const params = [];
    const p = (v) => { params.push(v); return "$" + params.length; };
    const where = () => {
      const w = st.f.map(([c, op, v]) => (op === "is" ? `${ident(c)} is ${v === null ? "null" : v ? "true" : "false"}` : op === "in" ? `${ident(c)} = any(${p(v)})` : `${ident(c)} ${op} ${p(v)}`));
      for (const o of st.oder) w.push("(" + o.map(([c, op, v]) => `${ident(c)} ${op} ${p(v)}`).join(" or ") + ")");
      return w.length ? " where " + w.join(" and ") : "";
    };
    async function spalten(cols) {
      const out = [];
      for (const t of teile(cols || "*")) {
        const m = t.match(/^(\w+)\(([^)]*)\)$/);
        if (!m) { out.push(t === "*" ? "t.*" : "t." + ident(t)); continue; }
        const r = await fk(m[1], tabelle);
        const felder = m[2].split(",").map((x) => x.trim()).filter(Boolean);
        out.push(`(select coalesce(json_agg(json_build_object(${felder.map((x) => `'${x}', e.${ident(x)}`).join(",")})), '[]'::json) from public.${ident(m[1])} e where e.${ident(r.von)} = t.${ident(r.nach)}) as ${ident(m[1])}`);
      }
      return out.join(",");
    }
    const lauf = async (einzeln) => {
      let r;
      if (st.op === "select") {
        const sp = await spalten(st.cols);
        const ord = st.ordnung.length ? " order by " + st.ordnung.map(([c, auf]) => `t.${ident(c)} ${auf ? "asc" : "desc"}`).join(",") : "";
        const lim = st.von != null ? ` limit ${st.bis - st.von + 1} offset ${st.von}` : st.lim ? ` limit ${st.lim}` : "";
        r = await sql(`select ${sp} from public.${ident(tabelle)} t${where()}${ord}${lim}`, params);
        if (!r.error && st.count) { const z = await sql(`select count(*)::int as n from public.${ident(tabelle)}${where()}`, params); r.count = z.rows ? z.rows[0].n : null; }
      } else if (st.op === "update") {
        const set = Object.keys(st.p).map((k) => `${ident(k)} = ${p(st.p[k])}`);
        r = await sql(`update public.${ident(tabelle)} set ${set.join(",")}${where()} returning *`, params);
      } else {
        const ks = Object.keys(st.p);
        r = await sql(`insert into public.${ident(tabelle)} (${ks.map(ident).join(",")}) values (${ks.map((k) => p(st.p[k])).join(",")}) returning *`, params);
      }
      G.protokoll.push({ tabelle, op: st.op, status: r.error ? 400 : 200, fehler: r.error && r.error.message });
      if (r.error) return { data: null, error: r.error, status: 400 };
      const zeilen = st.op === "select" || st.ret ? r.rows : null;
      return { data: einzeln ? (zeilen && zeilen[0]) || null : zeilen, error: null, status: 200, count: r.count ?? null };
    };
    const oderParsen = (s) => teile(s).map((x) => { const [c, op, ...v] = x.split("."); return [c, { gt: ">", gte: ">=", lt: "<", lte: "<=", eq: "=", neq: "<>" }[op] || "=", v.join(".")]; });
    const b = {
      select(c, opt) { if (st.op === "select") { st.cols = c || "*"; st.count = !!(opt && opt.count); } else st.ret = c; return b; },
      update(x) { st.op = "update"; st.p = x; return b; },
      insert(x) { st.op = "insert"; st.p = Array.isArray(x) ? x[0] : x; return b; },
      eq(c, v) { st.f.push([c, "=", v]); return b; }, neq(c, v) { st.f.push([c, "<>", v]); return b; },
      gt(c, v) { st.f.push([c, ">", v]); return b; }, gte(c, v) { st.f.push([c, ">=", v]); return b; },
      lt(c, v) { st.f.push([c, "<", v]); return b; }, lte(c, v) { st.f.push([c, "<=", v]); return b; },
      is(c, v) { st.f.push([c, "is", v]); return b; }, in(c, v) { st.f.push([c, "in", v]); return b; },
      or(s) { st.oder.push(oderParsen(s)); return b; },
      order(c, o) { st.ordnung.push([c, !(o && o.ascending === false)]); return b; },
      range(a, z) { st.von = a; st.bis = z; return b; }, limit(n) { st.lim = n; return b; },
      not() { return b; }, abortSignal() { return b; },
      maybeSingle() { return lauf(true); }, single() { return lauf(true); },
      then(ok, nein) { return lauf(false).then(ok, nein); },
    };
    return b;
  }
  const argTypen = new Map();
  async function rpc(name, args) {
    if (!argTypen.has(name)) {
      const r = await sql(`select proargnames as n, (select array_agg(format_type(t, null) order by i) from unnest(proargtypes) with ordinality as x(t, i)) as t
        from pg_proc where proname = $1 and pronamespace = 'public'::regnamespace limit 1`, [name]);
      const z = r.rows && r.rows[0];
      argTypen.set(name, z ? Object.fromEntries((z.n || []).map((n, i) => [n, (z.t || [])[i]])) : {});
    }
    const typen = argTypen.get(name);
    const ks = Object.keys(args || {});
    const r = await sql(`select * from public.${name.replace(/[^a-z0-9_]/gi, "")}(${ks.map((k, i) => `${k} => $${i + 1}`).join(",")})`,
      ks.map((k) => { const v = args[k]; return v != null && typeof v === "object" && !(Array.isArray(v) && /\[\]$/.test(typen[k] || "")) ? JSON.stringify(v) : v; }));
    G.protokoll.push({ rpc: name, key: args && args.p_key, status: r.error ? 400 : 200, fehler: r.error && r.error.message });
    if (r.error) return { data: null, error: r.error, status: 400 };
    const zeilen = r.rows;
    const eine = zeilen.length === 1 && Object.keys(zeilen[0]).length === 1 && Object.keys(zeilen[0])[0] === name;
    return { data: eine ? zeilen[0][name] : zeilen, error: null, status: 200 };
  }
  const GLOCKEN_RPC = /^(glocke_|push_)/;
  return new Proxy(basis, {
    get(z, k) {
      if (k === "from") return (t) => (GLOCKEN_TABELLEN.has(t) ? tisch(t) : z.from(t));
      if (k === "rpc") return (n, a) => { if (!GLOCKEN_RPC.test(n)) return z.rpc(n, a); const pr = { abortSignal() { return pr; }, then(ok, nein) { return rpc(n, a).then(ok, nein); } }; return pr; };
      return z[k];
    },
  });
}
