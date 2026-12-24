// RECETTE · le banc qui reste ouvert (d'après scripts/ma-telefon-1223/offen.mjs) : POST / avec le corps d'une fonction async (bank, S, neu, sql, kv, tippe, log). S = les sessions gardées par nom.
//  node offen.mjs --arbre <dépôt> --dist <build> --karte <CLES.tsv> --port 4801 [--an a,b]
import http from "node:http"; import path from "node:path"; import { pathToFileURL } from "node:url";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const ARBRE = path.resolve(arg("arbre")), karte = path.resolve(arg("karte")), dist = path.resolve(arg("dist"));
const { bankStarten, KONTEN } = await import(pathToFileURL(path.join(ARBRE, "scripts/planspiel-abnahme-1222/bank.mjs")).href);
const PERSONEN = String(arg("personen", "pa-ma-01,pa-ma-02,pa-ma-03")).split(",").filter(Boolean).filter((id) => !KONTEN.some((k) => k.person === id));   // un compte Mitarbeiter par personne : neu("a", "mitarbeiter", 390, { person: "pa-ma-01" })
PERSONEN.forEach((id, i) => KONTEN.push({ id: `00000000-0000-4000-8000-00000000e0${10 + i}`, email: `person-${id}@bank.test`, rolle: "Mitarbeiter", drole: "mitarbeiter", role: "mitarbeiter", person: id }));
const bank = await bankStarten({ karte, dist, bauen: false, an: String(arg("an", "")).split(",").filter(Boolean) }); const S = {};
const { PgRest } = await import(pathToFileURL(path.join(ARBRE, "scripts/r33/boot-bank/pgrest.mjs")).href); const sim = await (await import("./lexsim.mjs")).lexsim(ARBRE, bank, PgRest);
for (const k of KONTEN.filter((x) => PERSONEN.includes(x.person))) { await bank.db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
  await bank.db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, 'mitarbeiter', null, $3, true) on conflict (id) do update set role = excluded.role, mitarbeiter_id = excluded.mitarbeiter_id", [k.id, k.email, k.person]); }
// Le banc commun ne garde que les clés « an » et « ein » : la cloche écrivait dans l'ancien magasin. Ces trois valeurs sont celles de la production (CLES-PROD-1223-H96.tsv).
await bank.db.query("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "chat:bilanz": "server" })]);
// La table `mitarbeiter` est vide dans le monde commun ; en production elle porte les Stammdaten (les gardes du serveur lisent les noms là).
{ const v = (await bank.db.query("select value from public.app_state where key = 'app:stammdaten'")).rows[0]; const sd = v && (typeof v.value === "string" ? JSON.parse(v.value) : v.value);
  for (const m of (sd && sd.mitarbeiter) || []) await bank.db.query("insert into public.mitarbeiter (source_key, name) select $1, $2 where not exists (select 1 from public.mitarbeiter where source_key = $1)", [m.id, m.name]); }
const neu = async (name, drole, breite = 1440, mehr = {}) => { if (S[name]) await S[name].zu(); return (S[name] = await bank.sitzung({ drole, breite, planspiel: false, ruhig: 300, fremdRest: sim.kante, ...mehr })); };
const sql = async (q, v) => (await bank.db.query(q, v)).rows, kv = async (k) => (await sql("select value from public.app_state where key=$1", [k]))[0]?.value;
const tippe = async (p, wort, { genau = true, n = 0 } = {}) => { const l = p.getByText(wort, { exact: genau }).filter({ visible: true }).nth(n); await l.scrollIntoViewIfNeeded(); await l.click({ timeout: 4000 }); await p.waitForTimeout(400); };
const AF = Object.getPrototypeOf(async () => {}).constructor;
http.createServer(async (req, res) => { let b = ""; for await (const c of req) b += c; const aus = []; const log = (...x) => aus.push(x.map((y) => (typeof y === "string" ? y : JSON.stringify(y, null, 1))).join(" "));
  try { const r = await new AF("bank", "S", "neu", "sql", "kv", "tippe", "log", "sim", b)(bank, S, neu, sql, kv, tippe, log, sim); if (r !== undefined) log(r); } catch (e) { log("FEHLER " + e.stack.slice(0, 900)); } res.end(aus.join("\n") + "\n"); }).listen(Number(arg("port", 4801)), "127.0.0.1", () => console.log("offen"));
