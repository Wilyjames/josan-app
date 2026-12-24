// TANKBELEG ABLEHNEN UND TEILANNAHME : DER KOMMENTAR IST FREIWILLIG (A4, 24.12.2026) : 20261224009800. ALLE DATEN ERFUNDEN ; keine echte Datenbank.
//   node scripts/kraftstoff-kommentar-freiwillig-1224/server.pglite.mjs
import fs from "node:fs"; import process from "node:process";
import { weltAufbauen, KONTEN } from "../../src/__tests__/m2-s-droits/_welt.js";
const M = "20261224009800_kraftstoff_beleg_kommentar_freiwillig_1224"; let schlecht = 0, n = 0;
const pruef = (was, ist, soll) => { const ok = JSON.stringify(ist) === JSON.stringify(soll); if (!ok) schlecht++; console.log(`${ok ? "ok " : "ROT"} ${was}${ok ? "" : ` : ist ${JSON.stringify(ist)}, soll ${JSON.stringify(soll)}`}`); };
const lies = (p) => fs.readFileSync(`supabase/${p}`, "utf8"), neu = lies(`migrations/${M}.sql`), zurueck = lies(`rollback/${M}_inverse.sql`);
const db = await weltAufbauen(), q = async (s, p) => (await db.query(s, p)).rows, eins = async (s, p) => ((await q(s, p))[0] || {}).r;
async function als(k, sql, p) { await db.exec("begin");
  try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); const r = await eins(sql, p); await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return { fehler: e.code, text: e.message }; } }
await q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ "kraftstoff:beleg_ablehnen": "an", "kraftstoff:beleg_teilannahme_1128": "an" })]);
const beleg = async () => { const id = `kf-${++n}`, ma = KONTEN.ma.maId, w = { anfragen: [{ id: "a", maId: ma, status: "beleg_erhalten", betragFreigegeben: 40 }], transaktionen: [{ id: "t", anfrageId: "a", maId: ma, betrag: 40 }],
    belege: [{ id, transaktionId: "t", dateien: [`${id}-1`, `${id}-2`], belegBetrag: 40, betragGesendet: 40, betragAusgezahlt: 40, status: "eingereicht", createdAt: "2026-12-24T09:00:00.000Z", verbuchtDifferenz: 0 }], bewegungen: [], konten: {} };
  await db.exec("set session_replication_role = replica"); try { await q("insert into public.app_state (key, value, version) values ('state:fuelreq', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(w)]); } finally { await db.exec("set session_replication_role = origin"); } return id; };
const ab = async (wer, komm, grund = "unleserlich", id = null) => als(wer, "select public.kraftstoff_beleg_ablehnen_protokollieren($1, $2, $3) r", [id || await beleg(), grund, komm]);
const teil = async (wer, komm, betrag = 25) => { const id = await beleg(); return als(wer, "select public.kraftstoff_beleg_teilannahme_protokollieren($1, $2, $3, $4, $5) r", [id, [`${id}-1`], betrag, "falsche Transaktion", komm]); };
const komm = (r) => eins("select kommentar r from public.kraftstoff_beleg_ablehnung where id = $1", [r.id]);
const zeilen = () => eins("select md5(coalesce(string_agg(x::text, '|' order by x.id), '')) r from public.kraftstoff_beleg_ablehnung x");
const rechte = () => q("select r, has_function_privilege(r, 'public.kraftstoff_beleg_ablehnen_protokollieren(text,text,text)', 'execute') a, has_function_privilege(r, 'public.kraftstoff_beleg_teilannahme_protokollieren(text,text[],numeric,text,text)', 'execute') b from unnest(array['anon','authenticated','service_role']) r");

console.log("VOR der Migration"); await db.exec(zurueck);
pruef("ohne Kommentar : beide Türen lehnen ab", [(await ab("kraftstoff", "")).fehler, (await teil("kraftstoff", "ok")).fehler], ["22023", "22023"]); const alt = await ab("kraftstoff", "Auf dem Foto ist nichts lesbar"); pruef("mit langem Kommentar geht es", !!alt.id, true); const R = await rechte(), Z = await zeilen();

console.log("\nNACH der Migration (zweimal gespielt)"); await db.exec(neu); await db.exec(neu);
pruef("keine alte Zeile ist geändert, kein Recht ist geändert", [await zeilen() === Z, await rechte()], [true, R]);
for (const [k, soll] of [[null, ""], ["   ", ""], ["  ok ", "ok"], ["Auf dem Foto ist nichts lesbar", "Auf dem Foto ist nichts lesbar"]]) { const a = await ab("kraftstoff", k), t = await teil("kraftstoff", k); pruef(`Kommentar ${JSON.stringify(k)} : beide Türen nehmen ihn, das Protokoll sagt genau das`, [a.fehler, t.fehler, a.id && await komm(a), t.id && await komm(t)], [undefined, undefined, soll, soll]); }
{ const id = await beleg(), a = await ab("kraftstoff", null, "doppelt", id), b = await ab("kraftstoff", " ", "doppelt", id); pruef("derselbe Klick zweimal : eine Zeile", [b.id === a.id, b.schon], [true, true]); }
pruef("der Grund bleibt Pflicht", [(await ab("kraftstoff", "", null)).fehler, (await ab("kraftstoff", "", "zu teuer")).fehler], ["22023", "22023"]);
pruef("ein falscher Betrag bleibt abgelehnt", (await teil("kraftstoff", "", 41)).fehler, "22023");
for (const w of ["ma", "lohn", "einsatzleiter"]) pruef(`${w} : weiter kein Recht`, [(await ab(w, "")).fehler, (await teil(w, "")).fehler], ["42501", "42501"]);

console.log("\nDie Inverse"); const Z2 = await zeilen(); await db.exec(zurueck); await db.exec(zurueck);
pruef("wieder mindestens 10 Zeichen, die gespeicherten Zeilen bleiben", [(await ab("kraftstoff", "ok")).fehler, (await teil("kraftstoff", "ok")).fehler, await zeilen() === Z2], ["22023", "22023", true]);
await db.exec(neu); pruef("und noch einmal vor", (await ab("kraftstoff", "ok")).fehler, undefined);
await db.close(); console.log(schlecht ? `\n${schlecht} ROT` : "\nalles grün"); process.exit(schlecht ? 1 : 0);
