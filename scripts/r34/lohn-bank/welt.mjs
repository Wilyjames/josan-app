// ============================================================
//  R3.4 · LOHN-PERF · DIE VT2609-WELT DER LOHN-BANK (27.10.2026).
//
//  PGlite mit ALLEN Migrationen + seed.sql (wie die Boot-Bank r33), ein Konto
//  je Rolle (KONTEN der Boot-Bank), und die Welt des VT2609 (LAUF 4) aus dem
//  Bank-Schnappschuss docs/AUTOPILOT/VT2609/LAUF-4/SCHNAPPSCHUSS-BANC-<tag>.json :
//  120 Mitarbeiter, Stammdaten, Bestätigungen, Durchführung, Zeitbefunde,
//  Nachweis, Büro, Lohn-Konditionen … — jede state:/app:/plan:-Klammer außer
//  Dateien (file:), Demo-Kopien (demo:) und Sicherungen (backup:).
//
//  Die drei Plan-Wochen der Welt (23.11.–13.12.26) werden für die MENGE wie
//  Staging (ein halbes Jahr Plan) rückwärts geklont: --wochen N (Vorgabe 26).
//  Die Klone tragen dieselben Einsätze unter neuem Wochen-Tag; die Lohn-Zahlen
//  der drei echten Wochen bleiben die der Welt. Planung read_from = tables
//  (wie Staging), die Tabellen-Seite über die echte RPC plan_woche_schreiben.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../lib/migrations-bootstrap.mjs";
import { KONTEN, PASSWORT } from "../../r33/boot-bank/welt.mjs";

export { KONTEN, PASSWORT };
const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
export const SCHNAPPSCHUSS = path.join(ROOT, "docs", "AUTOPILOT", "VT2609", "LAUF-4", "SCHNAPPSCHUSS-BANC-2026-12-16.json");

const pad = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag.getTime() + 6 * 86400000);
  return `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}
const NEHMEN = (k) => !/^(demo:|file:|backup:|chat:)/.test(k);

export async function weltBauen({ log = () => {}, wochen = 26, schnappschuss = SCHNAPPSCHUSS } = {}) {
  const t0 = performance.now();
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(MIG)) {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"))); }
    catch (e) { throw new Error(`${f}: ${String(e.message || e).split("\n")[0]}`); }
  }
  await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8"));
  log(`Migrationen + Seed: ${Math.round(performance.now() - t0)} ms`);

  const mem = JSON.parse(fs.readFileSync(schnappschuss, "utf8")).zustand.mem;
  const g = (k) => (typeof mem[k] === "string" ? JSON.parse(mem[k]) : mem[k]);
  const sd = g("app:stammdaten");

  for (const k of KONTEN) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, $3, $4, $5, true)
      on conflict (id) do update set role = excluded.role, drole = excluded.drole, mitarbeiter_id = excluded.mitarbeiter_id`,
    [k.id, k.email, k.role, k.drole === "mitarbeiter" ? null : k.drole, k.drole === "mitarbeiter" ? String(sd.mitarbeiter[0].id) : null]);
  }
  const master = KONTEN.find((k) => k.drole === "master");

  let v = 1;
  const kv = (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v++]);

  // Wochen: die echten drei + rückwärts geklonte bis `wochen`.
  const echt = g("plan:index") || [];
  const echteWochen = echt.map((tag) => ({ ...g("plan:week:" + tag), tag }));
  const erste = new Date(echteWochen[0].monday);
  const tags = [];
  for (let i = wochen - echteWochen.length; i > 0; i--) {
    const montag = new Date(erste.getTime() - i * 7 * 86400000);
    const vorlage = echteWochen[i % echteWochen.length];
    const tag = wochenTag(new Date(montag.getTime() + 3600000 * 12));
    tags.push(tag);
    await kv("plan:week:" + tag, { ...JSON.parse(JSON.stringify(vorlage)), tag, monday: montag.toISOString() });
  }
  for (const w of echteWochen) { tags.push(w.tag); await kv("plan:week:" + w.tag, w); }
  await kv("plan:index", tags);

  let n = 0;
  for (const k of Object.keys(mem)) {
    if (!NEHMEN(k) || k.startsWith("plan:week:") || k === "plan:index") continue;
    await kv(k, g(k)); n++;
  }
  // Das Dispo-Verzeichnis trägt jedes Konto (wie Staging).
  const dp = { ...(g("state:dispoprofiles") || {}) };
  for (const k of KONTEN) if (k.role === "disposition") dp[k.email.toLowerCase()] = { ...(dp[k.email.toLowerCase()] || {}), email: k.email, drole: k.drole };
  await kv("state:dispoprofiles", dp);

  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let tabOk = 0; const tabFehler = [];
  for (const tag of tags) {
    const p = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
    try { const r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(p)]); if (r.rows[0].r && r.rows[0].r.ok) tabOk++; else tabFehler.push(tag + ":" + JSON.stringify(r.rows[0].r).slice(0, 80)); }
    catch (e) { tabFehler.push(tag + ":" + String(e.message).slice(0, 80)); }
  }
  await db.exec("reset role");
  log(`VT2609: ${sd.mitarbeiter.length} MA, ${n} Schlüssel, Wochen ${tags.length} KV / ${tabOk} Tabellen${tabFehler.length ? " — Fehler: " + tabFehler.slice(0, 2).join(" | ") : ""}`);
  const s = (await db.query("select count(*)::int n, sum(octet_length(value))::bigint b from public.app_state")).rows[0];
  log(`app_state: ${s.n} Schlüssel, ${(Number(s.b) / 1e6).toFixed(1)} MB — Welt in ${Math.round(performance.now() - t0)} ms`);
  return { db, konten: KONTEN, tags };
}
