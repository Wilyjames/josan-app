// ============================================================
//  R3.3 · PERF · DIE WELT DER BOOT-BANK (27.10.2026).
//
//  PGlite mit ALLEN Migrationen (gleiche Prozedur wie scripts/db-test.mjs),
//  seed.sql, ein Konto je Rolle (16), Staging-ähnliche Mengen:
//    · 17 Wochen im Startfenster (wie der P17-Mitschnitt), über die echte RPC
//      plan_woche_schreiben in die Tabellen + KV-Kopie plan:week:<tag> ;
//    · state:dokumente ≈ 8,6 MB (982 Dokumente), state:msgs ≈ 65 KB,
//      85 geo:-Schlüssel, die übrigen state:-Schlüssel der Startwelle in
//      Demo-Form (demoData) ;
//    · read_from wie Staging: planung = tables.
//  Größen je Schlüssel lassen sich mit GROESSEN (JSON-Datei, key → Bytes)
//  auf eine Staging-Liste eichen: node bank.mjs --groessen <datei>.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../../lib/migrations-bootstrap.mjs";
import { ROLLE_ZU_DROLE } from "../../../src/lib/rechteSpeicher.js";
import { demoData } from "../../../src/lib/demoData.js";
import { packWeek } from "../../../src/lib/woche.js";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
export const PASSWORT = "bank";   // nur für das Double; kein echtes Konto

const uuid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
/** Ein Konto je Rolle. drole wie die App (rechteSpeicher.js). */
export const KONTEN = Object.entries(ROLLE_ZU_DROLE).map(([rolle, drole], i) => ({
  id: uuid(0xb000 + i), email: `p-rolle-${drole}@bank.test`, rolle, drole,
  role: drole === "mitarbeiter" ? "mitarbeiter" : "disposition",
}));

const pad = (n) => String(n).padStart(2, "0");
function wochenTag(montag) {
  const so = new Date(montag.getTime() + 6 * 86400000);
  return `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
}

const fueller = (n) => "x".repeat(Math.max(0, n));
function dokumente(n = 982) {
  return Array.from({ length: n }, (_, i) => ({
    id: `dok-${i}`, nummer: `R-2026-${String(i).padStart(5, "0")}`, typ: i % 3 ? "rechnung" : "angebot",
    kunde: `Kunde ${i % 40}`, datum: "2026-10-01", status: "erstellt",
    positionen: Array.from({ length: 12 }, (_, j) => ({ pos: j, text: fueller(640), menge: j, preis: 12.5 })),
  }));
}

/** Füllt einen Wert grob auf `bytes` auf (für die Eichung auf Staging-Größen). */
function aufGroesse(wert, bytes) {
  const jetzt = JSON.stringify(wert).length;
  if (!bytes || jetzt >= bytes) return wert;
  const rest = bytes - jetzt - 40;
  if (Array.isArray(wert)) return [...wert, ...Array.from({ length: Math.ceil(rest / 400) }, (_, i) => ({ id: "bank-" + i, f: fueller(360) }))];
  if (wert && typeof wert === "object") return { ...wert, __bank: fueller(rest) };
  return wert;
}

/** Staging, 27.10.2026 (Deploy-Agent) : les 34 domaines lus par la porte. */
export const LESETUER_STAGING = Object.freeze(("akten antraege bareme chat dispomsgs dispoprofile dokumentationen dokumentregister " +
  "dokumentregister_zeiger dossiers elkontrolle erinner fuelwk geo geoadr hinweise ist koordination ln lnanfragen msgs " +
  "notifstatus personalakte praesenz psaq qualis rechnreg rechnungzuordnung route sonstige_antraege " +
  "unterkunft_entscheidungen verf wa warueck").split(" "));

export async function weltBauen({ groessen = {}, log = () => {}, lesetuer = null, ma = 0, prodLage = false, geburtstag = false } = {}) {
  const t0 = performance.now();
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  for (const f of await migrationsReihenfolge(MIG)) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8")))); }
    catch (e) { throw new Error(`${f}: ${String(e.message || e).split("\n")[0]}`); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8")));
  log(`Migrationen + Seed: ${Math.round(performance.now() - t0)} ms`);

  const d = demoData();
  // --ma N : so viele Mitarbeiter wie Staging (Stundenlöhne : 1 Zeile je Mitarbeiter). ERFUNDEN.
  const L0 = Object.values(d.stammdaten.loehne || {})[0] || {};
  for (let i = d.stammdaten.mitarbeiter.length; i < ma; i++) {
    const id = `bank-ma-${i}`;
    d.stammdaten.mitarbeiter.push({ id, name: `Bank Person ${String(i).padStart(3, "0")}`, sprache: "de", setupOk: true });
    d.stammdaten.loehne = { ...(d.stammdaten.loehne || {}), [id]: JSON.parse(JSON.stringify(L0)) };
  }
  for (const k of KONTEN) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, $3, $4, $5, true)
      on conflict (id) do update set role = excluded.role, drole = excluded.drole, mitarbeiter_id = excluded.mitarbeiter_id`,
    [k.id, k.email, k.role, k.drole === "mitarbeiter" ? null : k.drole, k.drole === "mitarbeiter" ? String(d.stammdaten.mitarbeiter[0].id) : null]);
  }
  const master = KONTEN.find((k) => k.drole === "master");

  let v = 1;
  const kv = (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(aufGroesse(wert, groessen[key])), v++]);

  // Wochen: Startfenster wie P17 (07.09.–28.12.26, 17 Wochen) + ältere Archivwochen.
  { const w0 = d.weeks[0]; const ids = d.stammdaten.mitarbeiter.map((m) => m.id); const basis = w0.blocks.slice();
    const neu = []; for (let b = 0; b < 40; b++) { const v = JSON.parse(JSON.stringify(basis[b % basis.length])); delete v.rechnr; v.id = "zz-b" + b;
      if (Array.isArray(v.titles)) v.titles = v.titles.map((t) => (t ? "Baustelle " + b : t));
      if (Array.isArray(v.pers)) v.pers.forEach((p, j) => Array.isArray(p.perDay) && p.perDay.forEach((x, t) => { if (x && x.maId != null) { const id = ids[(b * 4 + j + t) % ids.length]; x.maId = id; } }));
      neu.push(v); } w0.blocks = neu; }
  const vorlage = packWeek(d.weeks[0]);
  const tags = [];
  const start = new Date(2026, 8, 7);
  const jetzt = new Date(); const bisHeute = Math.floor((new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + 12) - start) / (7 * 86400000)) + 1;   // M8 nuit 1121 : fenêtre glissante — après le 03.01.2027 le monde garde la semaine courante et la suivante ; avant, les 25 semaines d'origine, à l'identique
  for (let i = -8; i < Math.max(17, bisHeute); i++) {
    const montag = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i * 7);   // P013-F6 (11.11.2026) : un lundi LOCAL à 00:00, été comme hiver (des tranches de 24 h tombaient le dimanche 23:00 après le 25.10)
    const tag = wochenTag(montag);
    tags.push(tag);
    const w = { ...JSON.parse(JSON.stringify(vorlage)), tag, monday: montag.toISOString() };
    await kv("plan:week:" + tag, w);
  }
  await kv("plan:index", tags);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  // die Tabellen-Seite über die echte RPC (als master)
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  let tabOk = 0; const tabFehler = [];
  for (const tag of tags) {
    const p = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
    try { const r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(p)]); if (r.rows[0].r && r.rows[0].r.ok) tabOk++; else tabFehler.push(tag + ":" + JSON.stringify(r.rows[0].r).slice(0, 80)); }
    catch (e) { tabFehler.push(tag + ":" + String(e.message).slice(0, 80)); }
  }
  await db.exec("reset role");
  log(`Wochen: ${tags.length} KV, ${tabOk} Tabellen${tabFehler.length ? " — Fehler: " + tabFehler.slice(0, 2).join(" | ") : ""}`);

  // R3.5 (d) : `--geburtstag` — le premier Mitarbeiter (celui du compte MA) a son anniversaire AUJOURD'HUI (jour local). ERFUNDEN.
  if (geburtstag) { const h = new Date(); d.stammdaten.mitarbeiter[0].geburtstag = `1990-${String(h.getMonth() + 1).padStart(2, "0")}-${String(h.getDate()).padStart(2, "0")}`; }
  await kv("app:stammdaten", d.stammdaten);
  for (const [k, w] of Object.entries(d.demoStates || {})) await kv("state:" + k, w);
  // L'annuaire Dispo porte déjà chaque compte (comme Staging) : le premier démarrage
  // d'une rôle ne s'y inscrit pas (dispoEintragFaellig « neu ») — l'état durable se mesure.
  const dp = { ...((d.demoStates || {}).dispoprofiles || {}) };
  for (const k of KONTEN) if (k.role === "disposition") dp[k.email.toLowerCase()] = { ...(dp[k.email.toLowerCase()] || {}), email: k.email, drole: k.drole };
  // R3.4 · --prod-lage (Wächter) : deux faits mesurés au rundgang lesend de Prod 3.3,
  // pour que la bank rougisse sur eux. ① un compte sans entrée d'annuaire (lohn) ;
  // ② la semaine courante porte dans le KV une Baustelle que les tables n'ont plus
  // (Karlsruhe, 27.10 : la copie KV oubliée par la cascade). ERFUNDEN.
  if (prodLage) delete dp["p-rolle-lohn@bank.test"];
  await kv("state:dispoprofiles", dp);
  if (prodLage) {
    const tag = tags[15];
    const w = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
    const extra = JSON.parse(JSON.stringify(w.blocks[0])); extra.t = ["( R34 ) Nur im KV", "", "", "", "", "", ""];
    await kv("plan:week:" + tag, { ...w, blocks: [...w.blocks, extra] });
    // ③ (28.10.2026, ECRAN-TEST (4)) : la cloche comme en Prod — read_from.notifications =
    // tables, l'émission passe par `glocke_senden` (sinon la bank ne voyait que state:notifv2).
    await db.query(`update public.app_config set value = value || '{"notifications":"tables"}'::jsonb where key = 'read_from'`);
    log(`prod-lage: lohn ohne Verzeichniseintrag; ${tag}: Baustelle nur im KV; notifications = tables`);
  }
  await kv("state:dokumente", dokumente());
  await kv("state:msgs", Array.from({ length: 160 }, (_, i) => ({ id: `m-${i}`, von: `ma-${i % 9}`, an: "dispo", text: fueller(360), ts: "2026-10-27T08:00:00Z" })));
  for (let i = 0; i < 85; i++) await kv(`geo:perf-${i}`, { lat: 49.4, lon: 8.6 });
  for (const k of Object.keys(groessen)) {
    const da = (await db.query("select 1 from public.app_state where key = $1", [k])).rows.length;
    if (!da) await kv(k, aufGroesse(k.startsWith("state:") ? {} : {}, groessen[k]));
  }
  // P4 : la porte de lecture comme sur Staging (27.10.2026, Deploy-Agent) —
  // read_from["kvs:<d>"] = tables, le miroir du domaine allumé et rattrapé.
  if (lesetuer && lesetuer.length) {
    const rf = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0];
    const neu = { ...((rf && rf.value) || {}) };
    const spiegel = new Set();
    for (const dom of lesetuer) {
      neu["kvs:" + dom] = "tables";
      const q = (await db.query("select spiegel from public.kv_lese_quellen where domaene = $1", [dom])).rows[0];
      if (q) spiegel.add(q.spiegel); else log(`Lesetür: ${dom} nicht in kv_lese_quellen`);
    }
    await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(neu)]);
    const ks = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0];
    const an = { ...((ks && ks.value) || {}) };
    for (const sp of spiegel) an[sp] = "an";
    await db.query("insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb) on conflict (key) do update set value = excluded.value", [JSON.stringify(an)]);
    const fehler = [];
    for (const sp of spiegel) { try { await db.query("select public.kv_spiegel_angleichen($1, true)", [sp]); } catch (e) { fehler.push(sp + ": " + String(e.message).slice(0, 60)); } }
    log(`Lesetür: ${lesetuer.length} Domänen auf tables, ${spiegel.size} Spiegel an${fehler.length ? " — Fehler: " + fehler.join(" | ") : ""}`);
  }
  const n = (await db.query("select count(*)::int n, sum(octet_length(value))::bigint b from public.app_state")).rows[0];
  log(`app_state: ${n.n} Schlüssel, ${(Number(n.b) / 1e6).toFixed(1)} MB — Welt in ${Math.round(performance.now() - t0)} ms`);
  return { db, konten: KONTEN, tags };
}
