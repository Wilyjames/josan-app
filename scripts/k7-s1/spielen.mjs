// K7 · S1 (24.12) — chaque fonction SECURITY DEFINER appelable par un compte connecté, jouée sur le banc (PGlite, données INVENTÉES)
// par un Mitarbeiter, un Teamleiter et un compte bloqué, avec les identifiants d'une AUTRE personne. Tout est annulé après chaque appel.
//   BANK_TMP=<dossier> node scripts/k7-s1/spielen.mjs <i/n> <sortie.jsonl> [motif]
import fs from "node:fs";
import { weltHolen, KONTEN } from "../planspiel-abnahme-1222/bank.mjs";
const [part, aus, motif = "", cles] = process.argv.slice(2), [pi, pn] = part.split("/").map(Number);
const db = await weltHolen();
const q = async (s, p) => (await db.query(s, p)).rows;
// les clés de la PRODUCTION (portes c15, e42_40…) : le banc juge comme elle
if (cles) { const karte = {}; for (const z of fs.readFileSync(cles, "utf8").split("\n").slice(1)) { const [k, v] = z.split("\t"); if (k && v && v !== "autre" && !/^(kvs:|lies_zeile\.|schreib_zeile\.|eigen_)/.test(k)) karte[k.trim()] = v.trim(); }
  await db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(karte)]); }
// comme en production : les 15 portes c15 fermées (compte désactivé compris)
await db.exec("update public.app_state_c15_schalter set scharf = true");
await db.query("select public.konto_gueltig_sperre_nachziehen()");
console.log("portes", JSON.stringify(await q("select count(*)::int n, count(*) filter (where scharf)::int zu, array_agg(tuer) from public.app_state_c15_schalter")));
const fns = await q(`select p.oid, p.proname as name, pg_get_function_identity_arguments(p.oid) as ident, p.prosrc as src, p.provolatile as vol, p.proretset as set,
  format_type(p.prorettype,null) as ret, p.proargnames as namen, coalesce(p.proargmodes::text[], '{}') as modi,
  array(select format_type(t,null) from unnest(p.proargtypes) with ordinality u(t,o) order by o) as typen, p.pronargdefaults as vorgaben
  from pg_proc p join pg_namespace n on n.oid=p.pronamespace
  where n.nspname='public' and p.prosecdef and has_function_privilege('authenticated', p.oid, 'execute') and format_type(p.prorettype,null) not in ('trigger','event_trigger')
  order by p.proname, 3`);
const pro = await q("select id, email, role, drole, mitarbeiter_id from public.profiles");
const ma = pro.find((p) => p.drole == null && p.mitarbeiter_id), tl = pro.find((p) => p.drole === "teamleiter"), chef = pro.find((p) => p.drole === "chefin");
if (!ma || !tl || !chef) throw new Error("compte manquant : " + JSON.stringify(pro.map((p) => p.drole)));
const stamm = JSON.parse((await q("select value from public.app_state where key='app:stammdaten'"))[0]?.value || "{}");
const andere = (stamm.mitarbeiter || []).find((m) => String(m.id) !== String(ma.mitarbeiter_id)) || { id: "x", name: "x" };
const ich = (stamm.mitarbeiter || []).find((m) => String(m.id) === String(ma.mitarbeiter_id)) || {};
const wochen = await q("select tag from public.plan_wochen where deleted_at is null order by tag desc limit 3").catch(() => []);
const tag = wochen[0]?.tag || "52-2026", monat = new Date().toISOString().slice(0, 7), heute = new Date().toISOString().slice(0, 10);
// un identifiant réel par table (pas celui du Mitarbeiter)
const tabellen = await q("select c.table_name t, c.data_type d from information_schema.columns c where c.table_schema='public' and c.column_name='id' and c.table_name not like '%\\_v'");
const ids = new Map();
for (const { t, d } of tabellen) { try { const r = await q(`select id::text as id from public."${t}" limit 1`); if (r[0]) ids.set(t, { id: r[0].id, d }); } catch {} }
const passt = (arg, typ) => { const w = arg.replace(/^p_/, "").replace(/_?ids?$/, ""); if (!w || w.length < 3) return null;
  const k = [...ids.keys()].filter((t) => t.includes(w) || w.includes(t.replace(/(en|e|n|s)$/, ""))).sort((a, b) => a.length - b.length);
  const hit = k.find((t) => (typ.startsWith("uuid") ? ids.get(t).d === "uuid" : true)); return hit ? ids.get(hit).id : null; };
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
function wert(name = "", typ) {
  const n = name.toLowerCase(), feld = typ.endsWith("[]"), t = feld ? typ.slice(0, -2) : typ; let v;
  if (t === "uuid") v = passt(n, t) || (/ma|person|user|profil|empf|wer|an/.test(n) ? chef.id : chef.id);
  else if (/int|numeric|real|double/.test(t)) v = /jahr|year/.test(n) ? "2026" : /kw|woche/.test(n) ? "52" : /monat/.test(n) ? "12" : "1";
  else if (t === "boolean") v = "false";
  else if (t === "date") v = heute;
  else if (/^timestamp/.test(t)) v = new Date().toISOString();
  else if (/^time/.test(t)) v = "07:00";
  else if (t === "interval") v = "1 day";
  else if (t === "jsonb" || t === "json") v = JSON.stringify(/liste|zeilen|eintraege|items|rows|s$/.test(n) && !/daten|opts|felder|werte|was/.test(n) ? [] : { maId: andere.id, ma_id: andere.id, person: andere.id, name: andere.name, monat, tag, id: chef.id });
  else if (/email|mail/.test(n)) v = chef.email;
  else if (/(^|_)(ma|maid|ma_id|mitarbeiter|person)(_|$)|mitarbeiter/.test(n)) v = andere.id;
  else if (/name|wer$/.test(n)) v = andere.name;
  else if (/monat/.test(n)) v = monat;
  else if (/tag|woche|week|kw/.test(n)) v = tag;
  else if (/key|schluessel/.test(n)) v = "app:stammdaten";
  else if (/domaene|domain|bereich|modul/.test(n)) v = "lohn";
  else if (/id|ref/.test(n)) v = passt(n, "text") || andere.id;
  else v = "bank-s1";
  if (t.startsWith("public.") || !/^(uuid|text|character|boolean|date|time|timestamp|interval|jsonb|json|integer|bigint|smallint|numeric|real|double)/.test(t)) return "null::" + typ;
  return feld ? `array[${lit(v)}]::${typ}` : `${lit(v)}::${typ}`;
}
// ce qui trahit une autre personne dans une réponse
const marken = [andere.name, andere.id, chef.id, chef.email, ...pro.filter((p) => p.id !== ma.id && p.id !== tl.id).map((p) => p.email)].filter((x) => x && String(x).length > 3);
const rollen = [["mitarbeiter", ma, true], ["teamleiter", tl, true], ["gesperrt", ma, false]];
fs.writeFileSync(aus, "");
const liste = fns.filter((f, i) => i % pn === pi - 1 && (!motif || new RegExp(motif).test(f.name)));
for (const f of liste) {
  const ein = f.typen.map((t, i) => { const modus = f.modi[i]; const n = (f.namen || [])[i] || ""; return { t, n, modus }; });
  const args = ein.map((a) => (a.n ? `"${a.n}" := ` : "") + wert(a.n, a.t)).join(", ");
  const aufruf = `select to_jsonb(x) as r from public."${f.name}"(${args}) x`;
  const zeile = { name: f.name, ident: f.ident, vol: f.vol, ret: f.ret, rollen: {} };
  for (const [rolle, p, aktiv] of rollen) {
    const e = {};
    try {
      await db.exec("begin");
      if (!aktiv) await db.query("update public.profiles set aktiv=false where id=$1", [p.id]);
      await db.exec("set local statement_timeout = '4s'");
      await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: p.id, email: p.email, role: "authenticated", aud: "authenticated" })]);
      await db.exec("set local role authenticated");
      await db.query("select public.konto_vor_anfrage()");   // la porte que PostgREST appelle avant chaque demande
      const zaehlen = async () => new Map((await db.query("select schemaname||'.'||relname n, n_tup_ins+n_tup_upd+n_tup_del s from pg_stat_xact_all_tables where schemaname='public'")).rows.map((r) => [r.n, Number(r.s)]));
      const vorher = await zaehlen();
      const res = await db.query(aufruf);
      const geschrieben = [...await zaehlen()].filter(([n, s]) => s > (vorher.get(n) || 0)).map(([n, s]) => `${n.slice(7)}:${s - (vorher.get(n) || 0)}`);
      const text = JSON.stringify(res.rows.map((r) => r.r));
      e.ok = true; e.zeilen = res.rows.length; e.laenge = text.length; e.fremd = marken.filter((m) => text.includes(String(m))).length; e.probe = text.slice(0, 600);
      e.schreibt = geschrieben;
    } catch (err) { e.ok = false; e.code = err.code || ""; e.msg = String(err.message).slice(0, 160); }
    finally { await db.exec("rollback").catch(() => {}); }
    zeile.rollen[rolle] = e;
  }
  fs.appendFileSync(aus, JSON.stringify(zeile) + "\n");
}
console.log("FERTIG", part, liste.length, "de", fns.length);
await db.close(); process.exit(0);
