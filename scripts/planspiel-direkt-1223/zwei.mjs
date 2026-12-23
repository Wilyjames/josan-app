// ============================================================
//  K11 · 23.12.2026 — LE BANC À DEUX NAVIGATEURS (contrat du direct, ligne 40).
//  Même app montée et même base inventée que planspiel-abnahme-1222/bank.mjs (rien n'y est changé), et en plus :
//   . UN VRAI TEMPS RÉEL : ce que la base annonce part vers chaque navigateur, comme chez Supabase. Seules les tables de la
//     publication supabase_realtime (celle des migrations) sont annoncées ; l'abonné ne reçoit que ce que sa RLS laisse lire ;
//     un message perdu pendant une coupure n'est JAMAIS rejoué ; realtime.send (canaux privés) aussi.
//   . LE RÉSEAU D'UN SEUL NAVIGATEUR se coupe et revient :
//       s.netz.aus()      coupure dite (événement « offline », requêtes et canal morts) ;
//       s.netz.aus(true)  coupure muette (le Wi-Fi reste, plus rien ne passe : ni refus, ni événement, le canal se tait) ;
//       s.netz.antwortWeg(n)  les n prochaines écritures arrivent en base, mais leur réponse se perd ;
//       s.netz.an()       retour.
//  Limites : pas de présence (réponse « ok » vide) ; la taille d'un message n'est pas bornée.
//  Usage : const bank = await zweiStarten({ karte, an: [] }); const a = await bank.sitzung({ drole: "chefin" }), b = await bank.sitzung({ drole: "einsatzleitung", breite: 390 });
// ============================================================
import { bankStarten, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
export { KONTEN };

const HORCHER = `
create schema if not exists realtime; create schema if not exists bank_rt;
create table if not exists bank_rt.post (nr bigserial primary key, art text not null, tabelle text, neu jsonb, alt jsonb, thema text, ereignis text, inhalt jsonb, am timestamptz not null default clock_timestamp());
create or replace function bank_rt.melden() returns trigger language plpgsql security definer set search_path = '' as $f$
begin insert into bank_rt.post (art, tabelle, neu, alt) values (tg_op, tg_table_name, case when tg_op <> 'DELETE' then to_jsonb(new) end, case when tg_op <> 'INSERT' then to_jsonb(old) end); return null; end $f$;
create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true) returns void language sql security definer set search_path = '' as $f$
  insert into bank_rt.post (art, thema, ereignis, inhalt) values ('SENDEN', topic, event, payload) $f$;
do $d$ declare t text; begin for t in select tablename from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' loop
  execute format('drop trigger if exists zz_bank_rt on public.%I', t);
  execute format('create trigger zz_bank_rt after insert or update or delete on public.%I for each row execute function bank_rt.melden()', t); end loop; end $d$;`;

export async function zweiStarten(opt = {}) {
  const bank = await bankStarten(opt), db = bank.db, sitzungen = [], schluessel = new Map(), spalten = new Map();
  const seriell = (fn) => { const p = (db.__kette || Promise.resolve()).then(fn, fn); db.__kette = p.catch(() => {}); return p; };   // la file de pgrest.mjs : une seule connexion
  await seriell(() => db.exec(HORCHER));
  const publiziert = (await seriell(() => db.query("select tablename from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' order by 1"))).rows.map((r) => r.tablename);
  for (const t of publiziert) {
    schluessel.set(t, (await seriell(() => db.query("select a.attname n from pg_index i join pg_attribute a on a.attrelid = i.indrelid and a.attnum = any(i.indkey) where i.indisprimary and i.indrelid = $1::regclass", ["public." + t]))).rows.map((r) => r.n));
    spalten.set(t, (await seriell(() => db.query("select a.attname n, format_type(a.atttypid, null) typ from pg_attribute a where a.attrelid = $1::regclass and a.attnum > 0 and not a.attisdropped and has_column_privilege('authenticated', a.attrelid, a.attnum, 'select')", ["public." + t]))).rows);
  }
  const als = (sub, sql, werte) => seriell(() => db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)", [JSON.stringify({ sub, role: "authenticated" }), sub]); await tx.exec("set local role authenticated");
    return (await tx.query(sql, werte)).rows; }));

  // ---- le facteur : ce que la base a annoncé, vers chaque navigateur encore branché ----
  const passt = (filter, z) => { if (!filter) return true; const m = /^([a-z_0-9]+)=(eq|neq|in)\.(.*)$/i.exec(filter); if (!m || !z) return false; const v = String(z[m[1]]);
    return m[2] === "eq" ? v === m[3] : m[2] === "neq" ? v !== m[3] : m[3].replace(/^\(|\)$/g, "").split(",").includes(v); };
  const post = [];   // journal : [ms, art, table ou canal, clé, destinataires]
  let zuEnde = false;
  const austragen = async () => {
    const zeilen = (await seriell(() => db.query("delete from bank_rt.post returning *"))).rows.sort((x, y) => Number(x.nr) - Number(y.nr));
    for (const z of zeilen) {
      const an = [];
      for (const s of sitzungen) for (const [topic, k] of s.kanaele) {
        if (s.netz.zustand !== "an") continue;
        if (z.art === "SENDEN") { if (topic === "realtime:" + z.thema && k.offen) { k.sag("broadcast", { type: "broadcast", event: z.ereignis, payload: z.inhalt || {} }); an.push(s.konto.drole); } continue; }
        const ids = k.pg.flatMap((c, i) => (c.table === z.tabelle || c.table === "*" || !c.table) && (c.event === "*" || c.event === z.art) && passt(c.filter, z.neu || z.alt) ? [i + 1] : []); if (!ids.length) continue;
        const pk = schluessel.get(z.tabelle), nurPk = (r) => Object.fromEntries(pk.map((n) => [n, r && r[n]])), sp = spalten.get(z.tabelle), rec = z.neu ? Object.fromEntries(sp.map(({ n }) => [n, z.neu[n]])) : {};
        if (z.neu) { const da = await als(s.konto.id, `select 1 from public."${z.tabelle}" where ${pk.map((n, i) => `"${n}"::text = $${i + 1}`).join(" and ")}`, pk.map((n) => String(z.neu[n]))).catch(() => []); if (!da.length) continue; }   // la RLS décide
        k.sag("postgres_changes", { ids, data: { schema: "public", table: z.tabelle, type: z.art, commit_timestamp: new Date(z.am).toISOString(), columns: sp.map(({ n, typ }) => ({ name: n, type: typ })), record: rec, old_record: z.alt ? nurPk(z.alt) : {}, errors: null } }); an.push(s.konto.drole);
      }
      post.push([Date.now(), z.art, z.tabelle || z.thema, z.neu ? schluessel.get(z.tabelle).map((n) => z.neu[n]).join("/") : "", an]);
    }
  };
  const lauf = (async () => { while (!zuEnde) { await austragen().catch((e) => { if (!zuEnde) console.error("[zwei] facteur : " + e.message); }); await new Promise((r) => setTimeout(r, 40)); } })();

  /** Comme bank.sitzung, avec un canal vivant et un réseau qui se coupe. */
  const bauen = async (o = {}) => {
    const konto = KONTEN.find((k) => k.drole === (o.drole || "chefin")), kanaele = new Map(), sockets = new Set(), halte = new Set();
    const kappen = async (grund) => { for (const w of [...sockets]) { try { await w.close({ code: 4000, reason: grund }); } catch { /* déjà fermé */ } } sockets.clear(); kanaele.clear(); };
    const netz = { zustand: "an", verloren: 0, muster: null, protokoll: [], ctx: null,
      async aus(stumm = false) { netz.zustand = stumm ? "stumm" : "aus"; netz.protokoll.push([Date.now(), netz.zustand]); if (stumm) return; await kappen("Netz weg"); await netz.ctx.setOffline(true); },
      async an() { const vorher = netz.zustand; netz.zustand = "an"; netz.protokoll.push([Date.now(), "an"]); for (const f of [...halte]) f(); halte.clear(); if (vorher === "stumm") await kappen("Netz wieder da"); else await netz.ctx.setOffline(false); },
      antwortWeg(n = 1, muster = /\/rest\/v1\/rpc\/.*(schreib|write|patch|speicher)|app_state/) { netz.verloren = n; netz.muster = muster; } };
    const alt = bank.browser.newContext.bind(bank.browser);
    bank.browser.newContext = async (...a) => {
      bank.browser.newContext = alt; const ctx = await alt(...a); netz.ctx = ctx; const route = ctx.route.bind(ctx), ws0 = ctx.routeWebSocket.bind(ctx);
      ctx.route = (m, h) => route(m, async (r) => {
        const url = r.request().url(); if (/^(data|blob):/.test(url)) return h(r);
        if (netz.zustand === "aus") return r.abort("internetdisconnected");
        if (netz.zustand === "stumm") { await new Promise((f) => halte.add(f)); return r.abort("connectionreset").catch(() => {}); }   // la demande reste sans réponse jusqu'au retour, puis meurt
        const weg = netz.verloren > 0 && !["GET", "HEAD"].includes(r.request().method()) && netz.muster.test(new URL(url).pathname);
        if (weg) { netz.verloren -= 1; netz.protokoll.push([Date.now(), "Antwort verloren", new URL(url).pathname]); }
        return h(new Proxy(r, { get: (z, k) => (k === "fulfill" ? (x) => (weg || netz.zustand !== "an" ? z.abort("connectionreset") : z.fulfill(x)).catch(() => {}) : typeof z[k] === "function" ? z[k].bind(z) : z[k]) }));
      });
      ctx.routeWebSocket = () => ws0(/.*/, (ws) => {
        if (netz.zustand === "aus") { ws.close({ code: 4000, reason: "Netz weg" }).catch(() => {}); return; }
        sockets.add(ws); ws.onClose(() => { sockets.delete(ws); for (const [t, k] of kanaele) if (k.ws === ws) kanaele.delete(t); ws.close().catch(() => {}); });
        ws.onMessage(async (roh) => {
          if (netz.zustand !== "an") return; let m; try { m = JSON.parse(String(roh)); } catch { return; }
          const arr = Array.isArray(m), [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
          const raus = (j, r, e, p) => { if (netz.zustand === "an" && sockets.has(ws)) ws.send(JSON.stringify(arr ? [j, r, topic, e, p] : { join_ref: j, ref: r, topic, event: e, payload: p })); };
          const antwort = (status, response) => raus(jr, ref, "phx_reply", { status, response });
          if (event === "phx_join") {
            const c = (payload && payload.config) || {}, pg = c.postgres_changes || []; let offen = true;
            if (c.private && !(c.presence && c.presence.key)) { const thema = topic.replace(/^realtime:/, ""); offen = thema === "zwilling" || ((await als(konto.id, "select public.realtime_thema_lesbar($1) ja", [thema]).catch(() => []))[0] || {}).ja === true; }
            if (!offen) return antwort("error", { reason: "Unauthorized" });
            kanaele.set(topic, { ws, pg, offen, sag: (e, p) => raus(jr, null, e, p) });
            antwort("ok", { postgres_changes: pg.map((x, i) => ({ ...x, id: i + 1 })) });
            if (pg.length) raus(jr, null, "system", { status: "ok", extension: "postgres_changes", channel: topic.replace(/^realtime:/, ""), message: "Subscribed to PostgreSQL" });
          } else if (event === "phx_leave") { kanaele.delete(topic); antwort("ok", {}); } else if (["heartbeat", "access_token", "presence"].includes(event)) antwort("ok", {});
        });
      });
      return ctx;
    };
    const eintrag = { konto, kanaele, netz }; sitzungen.push(eintrag);
    return Object.assign(await bank.sitzung(o), eintrag);
  };
  let reihe = Promise.resolve();   // une connexion à la fois (newContext est emprunté le temps d'une connexion)
  const sitzung = (o) => { const p = reihe.then(() => bauen(o)); reihe = p.catch(() => {}); return p; };
  return { ...bank, sitzung, publiziert, post, als, seriell, zu: async () => { zuEnde = true; await lauf; await bank.zu(); } };
}
