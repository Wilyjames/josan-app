// NICHTS GEHT VON SELBST AN LEXOFFICE (Z4, 24.12.2026) : 20261224009000. ALLE DATEN ERFUNDEN ; keine echte Datenbank, Lexoffice wird nie gerufen.
//   node scripts/lexoffice-nie-automatisch-1224/server.pglite.mjs
// Alle Schalter AN (autopilot:geld_1214, fix:autonomie_ohne_deckel_1221, Lexoffice), Stufe 4 : vorher geht ein Beleg allein los, nachher keiner.
import fs from "node:fs";
import process from "node:process";
import { weltAufbauen, KONTEN } from "../../src/__tests__/m2-s-droits/_welt.js";
const M = "20261224009000_lexoffice_nie_automatisch_1224", F950 = "migrations/20261221950000_autonomie_ohne_deckel_1221.sql";
let schlecht = 0;
const pruef = (was, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) schlecht++; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : ` — ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); };
const lies = (p) => fs.readFileSync(`supabase/${p}`, "utf8"), vor = lies(`rollback/${M}_inverse.sql`), neu = lies(`migrations/${M}.sql`);
const db = await weltAufbauen(); const q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => ((await q(s, p))[0] || {}).r;
const code = async (f) => { try { return await f(); } catch (e) { return e.code || String(e.message); } };
async function als(k, sql, p, rolle = "authenticated") {
  await db.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k ? { sub: KONTEN[k].sub, role: rolle } : { role: rolle })]); await db.exec(`set local role ${rolle}`); const r = await eins(sql, p); await db.exec("commit"); return r; }
  catch (e) { await db.exec("rollback"); return e.code || String(e.message); }
}
await db.exec(`create table public.banc_stufe (id int primary key, stufe int); insert into public.banc_stufe values (1, 4);
  create or replace function public.autopilot_darf(p_domaene text, p_noetig int) returns boolean language sql stable as $f$ select p_domaene = 'geld' and (select stufe from public.banc_stufe) >= p_noetig $f$;`);
const AN = { "autopilot:geld_1214": "an", "zwilling:autopilot_1214": "an", "kraftstoff:lexoffice_1201": "an", "fix:autonomie_ohne_deckel_1221": "an" };
await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(AN)]);
let n = 0;
const beleg = async () => { const id = `nm-${++n}`; await q(`insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_aktuell, betrag_gesendet, beleg_datum, datei_ids, eingereiht_am, aktualisiert_am)
  values ($1, 'TB-' || substr(md5($1), 1, 10), 'wartet_freigabe', 41.70, 41.70, '2026-11-12', array['f-' || $1], now() - interval '40 days', now() - interval '40 days')`, [id]); return id; };
const st = (id) => eins("select status r from public.kraftstoff_lexoffice_belege where beleg_id = $1", [id]);
const lauf = (tage) => eins("select public.geld_lexoffice_auto_freigeben(now() + make_interval(days => $1::int)) r", [tage]);
const alleine = async (id) => { for (const t of [0, 1, 3, 5, 10, 30]) await lauf(t); return st(id); };
const holen = async () => ((await als(null, "select public.kraftstoff_lexoffice_holen(50, 'echt') r", [], "service_role")) || []).map((x) => x.beleg_id).sort();
const leer = () => q("update public.kraftstoff_lexoffice_belege set status = 'verworfen', lease_bis = null where beleg_id like 'nm-%'");

console.log("— VOR der Migration : alle Schalter an, Stufe 4 —"); await db.exec(vor);
{ const a = await beleg(); pruef("der Beleg gibt sich nach der Frist selbst frei (der Fehler)", await alleine(a), "wartet"); pruef("und steht bei dem, was an Lexoffice geht", await holen(), [a]); await leer(); }

console.log("\n— NACH der Migration (zweimal gespielt) —"); await db.exec(neu); await db.exec(neu);
const b = await beleg();
pruef("derselbe Beleg wartet nach 30 Tagen noch", await alleine(b), "wartet_freigabe");
pruef("der Lauf schlägt nur vor", (({ modus, freigegeben }) => [modus, freigegeben])(await lauf(5)), ["vorschlag", 0]);
pruef("eine Glocke ruft den Menschen", (await q("select 1 from public.notifications where typ = 'geld_autopilot_lexoffice_bereit' limit 1")).length, 1);
pruef("nichts geht los", await holen(), []);
for (const s of [1, 3, 4, 5]) { await q("update public.banc_stufe set stufe = $1", [s]); pruef(`Stufe ${s} : wartet`, await alleine(b), "wartet_freigabe"); }
{ const k = await als("kraftstoff", "select public.geld_autopilot_heute() r"); pruef("die Karte sagt : nie automatisch, keine Uhrzeit", [k.allein, k.lexoffice_nie_automatisch, k.liste.some((x) => x.freigabe_um)], [false, true, false]); }
pruef("der alte Text, noch einmal von Hand gerufen : abgelehnt", await code(async () => { await q("insert into public.geld_lexoffice_hinweis (lexoffice_id, gewarnt_am, abdruck) select x.id, now() - interval '9 days', public.geld_lexoffice_abdruck(x) from public.kraftstoff_lexoffice_belege x where x.beleg_id = $1 on conflict (lexoffice_id) do update set gewarnt_am = excluded.gewarnt_am", [b]); await db.exec("create or replace function public.geld_lexoffice_gewarnt_am(b public.kraftstoff_lexoffice_belege) returns timestamptz language sql stable security definer set search_path = '' as $$ select public.geld_lexoffice_gewarnt_am_ohne_deckel_1221(b) $$"); return eins("select public.geld_lexoffice_auto_freigeben_ohne_deckel_1221(now() + interval '5 days') r"); }), "42501");
await db.exec(lies(F950)); pruef("die Migration 950000 noch einmal gespielt : die Sperre der Tabelle hält", [await code(() => alleine(b)), await st(b)], ["42501", "wartet_freigabe"]); await db.exec(neu);
pruef("ein Server-Auftrag setzt den Status direkt : abgelehnt", await als(null, "update public.kraftstoff_lexoffice_belege set status = 'wartet' where beleg_id = $1 returning status r", [b], "service_role").then((x) => x === "42501"), true);
pruef("der Eigentümer (pg_cron), mit fremdem Namen : abgelehnt", await code(() => q("update public.kraftstoff_lexoffice_belege set status = 'wartet', freigegeben_von = $2 where beleg_id = $1", [b, KONTEN.kraftstoff.sub])), "42501");
pruef("der Name allein, ohne Status : abgelehnt", await code(() => q("update public.kraftstoff_lexoffice_belege set freigegeben_von = $2 where beleg_id = $1", [b, KONTEN.kraftstoff.sub])), "42501");
pruef("eine neue Zeile, gleich « wartet » : abgelehnt", await code(() => q("insert into public.kraftstoff_lexoffice_belege (beleg_id, voucher_nummer, status, betrag_aktuell, beleg_datum, datei_ids) values ('nm-x', 'TB-x', 'wartet', 1, '2026-11-12', array['f'])")), "42501");
pruef("wer kein Recht hat, gibt nicht frei", await als("ma", "select public.kraftstoff_lexoffice_freigeben($1) r", [b]), "42501");

console.log("\n— DER MENSCH arbeitet wie vorher —");
pruef("ein Mensch gibt frei", (await als("kraftstoff", "select public.kraftstoff_lexoffice_freigeben($1) r", [b])).status, "wartet");
pruef("genau dieser Beleg geht los", await holen(), [b]);
const id = await eins("select id r from public.kraftstoff_lexoffice_belege where beleg_id = $1", [b]);
const erg = (e, f = null) => als(null, "select public.kraftstoff_lexoffice_ergebnis($1::bigint, $2, null, $3, null, null, null) r", [id, e, f], "service_role");
pruef("ein Fehler von Lexoffice : neuer Versuch erlaubt", await erg("fehler", "http:503"), "fehler");
await q("update public.kraftstoff_lexoffice_belege set naechster_versuch = now() - interval '1 minute', lease_bis = null where id = $1", [id]);
pruef("der zweite Versuch geht los", await holen(), [b]);
{ const t = await beleg(); await als("chefin", "select public.kraftstoff_lexoffice_freigeben($1) r", [t]); await q("update public.kraftstoff_lexoffice_belege set status = 'trocken', trocken_am = now(), lease_bis = null where beleg_id = $1", [t]);
  pruef("noch einmal freigeben, von einem Menschen", (await als("kraftstoff", "select public.kraftstoff_lexoffice_erneut_freigeben($1) r", [t])).status, "wartet"); }
pruef("die anderen Abläufe behalten ihre Freiheit : ohne Obergrenze", [await eins("select public.autonomie_ohne_deckel_tx() r"), await eins("select min(public.zwilling_autonomie_grenze(id)) r from public.zwilling_katalog where modul = 'lohn'")], [true, 4]);
pruef("niemand ruft die Sperre direkt", (await q("select has_function_privilege(x, 'public.kraftstoff_lexoffice_nur_mensch()', 'execute') r from unnest(array['anon', 'authenticated', 'service_role']) x")).some((x) => x.r), false);

console.log("\n— Die Inverse —"); await leer(); await db.exec(vor); await q("update public.banc_stufe set stufe = 4");
pruef("zurück auf dem Stand von gestern", await alleine(await beleg()), "wartet");
await db.close(); console.log(schlecht ? `\n${schlecht} ROT` : "\nalles grün"); process.exit(schlecht ? 1 : 0);
