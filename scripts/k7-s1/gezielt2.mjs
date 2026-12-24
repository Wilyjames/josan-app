// K7 · S1 — les fonctions que les arguments génériques n'atteignaient pas : de VRAIS contenus d'autrui, posés par
// les fonctions de l'app elles-mêmes (compte chefin), puis essayés par Mitarbeiter, Teamleiter et compte bloqué.
//   BANK_TMP=<dossier> node scripts/k7-s1/gezielt2.mjs <cles.tsv>
import { bankS1 } from "./bank-s1.mjs";
const B = await bankS1(process.argv[2]), { db, q, pro, ma, tl, andere, als, rollen } = B;
const chef = pro.find((p) => p.drole === "chefin");
const autre = pro.find((p) => p.role === "disposition" && p.id !== chef.id && p.id !== tl.id && !/test/.test(p.email) && p.drole === "lohn") || pro.find((p) => p.role === "disposition" && ![chef.id, tl.id].includes(p.id));
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'", j = (o) => lit(JSON.stringify(o)) + "::jsonb";
async function un(p, aktiv, sql, behalten) {
  await db.exec("begin");
  try { await als(p, aktiv); const r = await db.query(sql); const t = JSON.stringify(r.rows); if (behalten) await db.exec("commit"); else await db.exec("rollback"); return { ok: true, t }; }
  catch (e) { await db.exec("rollback"); return { ok: false, t: e.code + " " + String(e.message).slice(0, 80) }; }
}
const als_chef = async (sql) => { const r = await un(chef, true, sql, true); console.log("posé", sql.slice(7, 40), r.ok ? "ok" : r.t); return r; };
// un groupe et un DM dont ni le Mitarbeiter ni le Teamleiter ne sont
const g = await als_chef(`select public.team_gruppe_anlegen('K7 privé','allgemein', array[${lit(autre.id)}]::uuid[]) x`);
const gid = (g.t.match(/[0-9a-f]{8}-[0-9a-f-]{27}/) || [])[0];
const datei = { name: "k7.pdf", mime: "application/pdf", daten: "JVBERi0xLjQK" };
await als_chef(`select public.team_gruppe_senden(${lit(gid)}::uuid, ${lit(chef.id + ':k7001')}, 'SECRETK7 message', false) x`);
await als_chef(`select public.team_anhang_senden(${lit("gruppe:" + gid)}, ${lit(chef.id + ':k7002')}, ${j({ text: "SECRETK7" })}, ${j(datei)}) x`);
const paar = [chef.id, autre.id].sort().join(":"), dm = "dispo:dm:" + paar, grf = "team:gruppe:" + gid;
for (const f of [dm, grf]) { await als_chef(`select public.dispo_chat_termin_anlegen(${lit(f)}, ${lit("k7termin" + f.length)}, 'SECRETK7', now() + interval '2 days', 'Ort') x`);
  await als_chef(`select public.dispo_chat_umfrage_anlegen(${lit(f)}, ${lit("k7umfrage" + f.length)}, 'SECRETK7?', array['a','b'], false) x`); }
await db.exec("set session_replication_role = replica");
await db.query("insert into public.app_state (key, value, version) values ('chat:konv:b_k7_b0', $1, 1) on conflict (key) do update set value=excluded.value", [JSON.stringify({ id: "b_k7_b0", teilnehmer: [chef.id, autre.id], nachrichten: [{ id: "k7m", text: "SECRETK7", von: chef.id }] })]);
await db.query("insert into public.smart_relais (id, von_konto, von_profil, an_profil, frage) values ('assistent-relais:k7', $1, 'chefin', 'lohn', 'SECRETK7') on conflict do nothing", [chef.id]).catch((e) => console.log("relais", e.message));
await db.exec("set session_replication_role = origin");
const fragen = {
  "team_anhaenge_lesen (groupe d'autrui)": `select public.team_anhaenge_lesen(${lit("gruppe:" + gid)}, null) x`,
  "team_anhang_lesen": `select public.team_anhang_lesen(${lit("gruppe:" + gid)}, ${lit(chef.id + ':k7002')}) x`,
  "team_anhang_senden": `select public.team_anhang_senden(${lit("gruppe:" + gid)}, 'k7msg003', ${j({ text: "x" })}, ${j(datei)}) x`,
  "team_namen_lesen": `select public.team_namen_lesen('gruppe', ${lit(gid)}::uuid) x`,
  "team_bearbeitet_lesen": `select public.team_bearbeitet_lesen('gruppe', ${lit(gid)}::uuid) x`,
  "team_nachricht_markieren": `select public.team_nachricht_markieren('gruppe', ${lit(chef.id + ':k7001')}) x`,
  "team_nachricht_bearbeiten": `select public.team_nachricht_bearbeiten('gruppe', ${lit(chef.id + ':k7001')}, 'changé') x`,
  "team_reaktion_setzen (groupe)": `select public.team_reaktion_setzen('chat:konv:b_k7_b0', 'k7m', '👍') x`,
  "team_reaktionen_lesen": `select * from public.team_reaktionen_lesen('chat:konv:b_k7_b0')`,
  "team_faden_runde": `select public.team_faden_runde('b_k7_b0') x`,
  "dispo_chat_termine_lesen (DM)": `select * from public.dispo_chat_termine_lesen(${lit(dm)})`,
  "dispo_chat_termine_lesen (groupe)": `select * from public.dispo_chat_termine_lesen(${lit(grf)})`,
  "dispo_chat_umfragen_lesen (DM)": `select * from public.dispo_chat_umfragen_lesen(${lit(dm)})`,
  "dispo_chat_umfragen_lesen (groupe)": `select * from public.dispo_chat_umfragen_lesen(${lit(grf)})`,
  "dispo_chat_termin_anlegen": `select public.dispo_chat_termin_anlegen(${lit(dm)}, 'k7intrus01', 'x', now() + interval '1 day', 'y') x`,
  "dispo_chat_umfrage_anlegen": `select public.dispo_chat_umfrage_anlegen(${lit(grf)}, 'k7intrus02', 'x?', array['a','b'], false) x`,
  "josan_relais_beantworten (à un autre)": `select public.josan_relais_beantworten('assistent-relais:k7', 'x', 'antwort') x`,
  "smart_relais_beantworten (à un autre)": `select public.smart_relais_beantworten('assistent-relais:k7', 'x') x`,
  "kraftstoff_beleg_doppel_vorpruefen": `select public.kraftstoff_beleg_doppel_vorpruefen(${j({ transaktionId: "k7-fremd" })}) x`,
};
// pièces d'autrui : Leistungsnachweis et Tankbeleg qui ne sont pas les siens
await db.exec("set session_replication_role = replica");
for (const t of ["leistungsnachweise", "tankbelege", "kraftstoff_transaktionen", "kraftstoff_anfragen"]) for (const k of await q("select conname n from pg_constraint where conrelid=('public.'||$1)::regclass and contype='c'", [t])) await db.exec(`alter table public.${t} drop constraint "${k.n}"`);
async function poser(t, fest) { const cs = await q("select column_name n, data_type t, is_nullable z, column_default d, udt_name u from information_schema.columns where table_schema='public' and table_name=$1", [t]);
  const w = async (c) => c.n in fest ? lit(fest[c.n]) : c.t === "uuid" ? "gen_random_uuid()" : c.t === "USER-DEFINED" ? lit((await q("select enumlabel l from pg_enum where enumtypid=$1::regtype order by enumsortorder limit 1", [c.u]))[0].l) : /timestamp/.test(c.t) ? "now()" : c.t === "date" ? "current_date" : /int|numeric/.test(c.t) ? "1" : /json/.test(c.t) ? "'{}'" : c.t === "boolean" ? "false" : "'k7'";
  const s = cs.filter((c) => c.n in fest || (c.z === "NO" && !c.d)); const v = []; for (const c of s) v.push(await w(c));
  try { return (await db.query(`insert into public.${t} (${s.map((c) => c.n).join(",")}) values (${v.join(",")}) returning *`)).rows[0]; } catch (e) { console.log("posé", t, e.message.slice(0, 90)); } }
const fremdMa = "00000000-0000-4000-8000-0000000a0002";
await poser("leistungsnachweise", { sakra_mitarbeiter_id: fremdMa });
const an = await poser("kraftstoff_anfragen", { mitarbeiter_id: fremdMa }); const tx = await poser("kraftstoff_transaktionen", { anfrage_id: an?.id }); await poser("tankbelege", { transaktion_id: tx?.id });
await db.exec("set session_replication_role = origin");
const lnw = (await q("select id from public.leistungsnachweise where sakra_mitarbeiter_id is distinct from (select mitarbeiter_uuid from public.profiles where id=$1) limit 1", [ma.id]))[0];
const tb = (await q("select transaktion_id t from public.tankbelege limit 1"))[0];
if (lnw) fragen["ln_einreichen (d'un autre)"] = `select public.ln_einreichen(${lit(lnw.id)}::uuid, gen_random_uuid(), 'k7') x`;
if (tb) fragen["tankbeleg_einreichen (d'un autre)"] = `select public.tankbeleg_einreichen(${lit(tb.t)}::uuid, gen_random_uuid(), 10, 10, 'k7') x`;
console.log("ln", !!lnw, "tankbeleg", !!tb);
for (const [was, sql] of Object.entries(fragen)) {
  const z = [];
  for (const [rolle, p, aktiv] of rollen) { const r = await un(p, aktiv, sql); z.push(rolle + " " + (r.ok ? (/SECRETK7|k7\.pdf|AAAA/.test(r.t) ? "VOIT " : "ok ") + r.t.slice(0, 70) : r.t.slice(0, 5))); }
  console.log("@@", was, "|", z.join(" | "));
}
await db.close(); process.exit(0);
