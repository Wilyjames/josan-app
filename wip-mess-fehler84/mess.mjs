// FEHLER 84 — Messung: Leserecht auf chat:konv:* und die Chat-Türen,
// VORHER (ohne 20261031127000) und NACHHER (alle Migrationen). Nur lesend.
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../src/__tests__/bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261031127000_c1b_ma_chat_konv_wie_27_10.sql";
const DISPO = ["master", "chefin", "teamleiter", "einsatzleiter", "unterkunft", "fahrgemeinschaft", "statistiker",
  "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "qm"];
const AKTEURE = [...DISPO, "mitarbeiter", "ma_ohne_konv", "ohne_profil", "anon"];
const SUB = Object.fromEntries(AKTEURE.map((r, i) => [r, `00000000-0000-4000-8000-0000000a7${String(i + 1).padStart(3, "0")}`]));
const msg = (id, ts, extra = {}) => ({ id, ts, text: "geheimtext-" + id, vonName: "M1 Muster", vonId: "ma1", gelesenVon: [], ...extra });

async function bau(mitMigration) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) { if (!mitMigration && f === MIGRATION) continue; await spielen(db, f); }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.exec("grant usage on schema auth to authenticated; grant execute on function auth.uid() to authenticated;");
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  await q(`insert into public.mitarbeiter (name, source_key) values ('Rolle Probe', 'gpt-rt')`);
  await q(`insert into public.mitarbeiter (name, source_key) values ('Ohne Faden', 'gpt-ohne')`);
  for (const r of AKTEURE) {
    if (r === "anon") continue;
    await q("insert into auth.users (id, email) values ($1, $2)", [SUB[r], r + "@gptrt.test"]);
    if (r === "mitarbeiter") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'gpt-rt', 'Rolle Probe')", [SUB[r], r + "@gptrt.test"]);
    else if (r === "ma_ohne_konv") await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', 'gpt-ohne', 'Ohne Faden')", [SUB[r], r + "@gptrt.test"]);
    else if (r === "ohne_profil") { /* kein profiles-Satz */ }
    else await q("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [SUB[r], r + "@gptrt.test", r]);
  }
  const faeden = {
    "a_lohn_m1": { messages: [msg("1", "2026-10-28T08:00Z"), msg("2", "2026-10-28T09:00Z", { vonRolle: "lohn", vonId: SUB.lohn, gelesenVon: [SUB.chefin] }), msg("2", "2026-10-28T09:00Z"), null] },
    "b_verwaltung_m2": { messages: [msg("x", "2026-10-27T08:00Z", { gelesenVon: [SUB.verwaltung] })] },
    "b_verwaltung_m2_frag": { messages: [msg("x", "2026-10-27T08:00Z"), msg("y", "2026-10-27T09:00Z")] },
    "s_baustelle_k1": { messages: [msg("s1", "2026-10-26T08:00Z", { vonId: SUB.teamleiter })] },
  };
  for (const [id, s] of Object.entries(faeden))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 2) on conflict (key) do update set value = excluded.value", ["chat:konv:" + id, JSON.stringify(s)]);
  const k = ["00000000-0000-4000-8000-00000000c001", "00000000-0000-4000-8000-00000000c002"];
  for (const id of k) await q("insert into public.konversationen (id, typ, titel) values ($1, 'sakra_kanal', 'probe')", [id]);
  const teiln = [...DISPO, "mitarbeiter"];
  for (const [i, r] of teiln.entries())
    await q("insert into public.konversation_teilnehmer (konversation_id, profil_id, letzte_lesung_am) values ($1, $2, $3)", [k[i % 2], SUB[r], i % 3 ? "2026-10-27T00:00Z" : null]);
  const autoren = [SUB.chefin, SUB.lohn, SUB.mitarbeiter, null];
  for (let n = 0; n < 12; n++)
    await q("insert into public.nachrichten (konversation_id, autor_id, text, created_at) values ($1, $2, 'geheimtext', $3)", [k[n % 2], autoren[n % 4], `2026-10-2${6 + (n % 3)}T1${n % 10}:00Z`]);
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ "chat:bilanz": "server" })]);
  return { db, q, keys: Object.keys(faeden).map((x) => "chat:konv:" + x) };
}

async function als(db, rolle, fn) {
  if (rolle === "anon") { await db.exec("set role anon"); try { return await fn(); } finally { await db.exec("reset role"); } }
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SUB[rolle], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

async function matrix(welt, etikett) {
  const { db, q, keys } = welt;
  const zeilen = [];
  for (const r of AKTEURE) {
    const z = { akteur: r };
    const fang = async (f, d) => { try { return await f(); } catch (e) { return d + "/" + String(e.message || e).slice(0, 28); } };
    z.kvChat = await fang(() => als(db, r, async () => (await q("select key from public.app_state where key like 'chat:konv:%' order by key")).length), "ERR");
    z.kvWelche = await fang(() => als(db, r, async () => (await q("select key from public.app_state where key like 'chat:konv:%' order by key")).map((x) => x.key.replace("chat:konv:", "")).join(",")), "ERR");
    z.bilanzZeilen = await fang(() => als(db, r, async () => (await q("select * from public.chat_faden_bilanz($1::jsonb, $2, $3)", [JSON.stringify(keys.map((x) => [x])), SUB[r] || null, true])).length), "ERR");
    z.konv = await fang(() => als(db, r, async () => (await q("select id from public.konversationen order by id limit 200")).length), "ERR");
    z.nachrichten = await fang(() => als(db, r, async () => (await q("select id from public.nachrichten")).length), "ERR");
    zeilen.push(z);
  }
  console.log("\n### " + etikett);
  console.log("| Akteur | chat:konv lesbar | welche | chat_faden_bilanz Zeilen (4 Gruppen) | konversationen | nachrichten |");
  console.log("|---|---|---|---|---|---|");
  for (const z of zeilen) console.log(`| ${z.akteur} | ${z.kvChat} | ${z.kvWelche || "–"} | ${z.bilanzZeilen} | ${z.konv} | ${z.nachrichten} |`);
  return zeilen;
}

async function probeDefiner(welt, etikett) {
  const { db, q, keys } = welt;
  const vor = [];
  for (const r of AKTEURE) {
    let n;
    try { n = await als(db, r, async () => (await q("select key from public.app_state where key like 'chat:konv:%'")).length); }
    catch (e) { n = "ERR"; }
    vor.push([r, n]);
  }
  await db.exec("alter function public.chat_faden_bilanz(jsonb, text, boolean) security definer");
  const nach = [];
  for (const r of AKTEURE) {
    let n;
    try { n = await als(db, r, async () => (await q("select * from public.chat_faden_bilanz($1::jsonb, $2, $3)", [JSON.stringify(keys.map((x) => [x])), SUB[r] || null, true])).length); }
    catch (e) { n = "ERR:" + String(e.message || e).slice(0, 30); }
    nach.push([r, n]);
  }
  await db.exec("alter function public.chat_faden_bilanz(jsonb, text, boolean) security invoker");
  console.log(`\n### ${etikett} — Mutationsprobe (chat_faden_bilanz SECURITY DEFINER)`);
  console.log("| Akteur | kv sichtbar | Bilanz-Zeilen mit DEFINER | Probe schlägt an |");
  console.log("|---|---|---|---|");
  for (const [i, [r, n]] of nach.entries()) {
    const s = vor[i][1];
    console.log(`| ${r} | ${s} | ${n} | ${typeof n === "number" && n > s ? "JA" : "nein"} |`);
  }
}

const argv = process.argv.slice(2);
for (const mit of argv.includes("--nur-nachher") ? [true] : argv.includes("--nur-vorher") ? [false] : [false, true]) {
  const welt = await bau(mit);
  const et = mit ? "NACHHER (alle Migrationen, mit 20261031127000)" : "VORHER (alle Migrationen OHNE 20261031127000)";
  await matrix(welt, et);
  await probeDefiner(welt, et);
  await welt.db.close();
}
