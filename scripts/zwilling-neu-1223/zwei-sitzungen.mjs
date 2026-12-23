// ZWILLING NEU · Z5 — un ordre échu, plusieurs VRAIES connexions en même temps (PGlite n'en a qu'une). Un Postgres jetable de la machine, jamais une base existante.
// La table et les fonctions viennent des migrations ; les gardes, le niveau et la carte des clés sont remplacés par des bouchons (les droits sont dans le banc PGlite).
// node scripts/zwilling-neu-1223/zwei-sitzungen.mjs  → code 0 si chaque ordre n'est écrit qu'une fois avec la réservation, et plusieurs fois sans elle.
import { execFileSync, spawn } from "node:child_process"; import fs from "node:fs";
const BIN = "/usr/lib/postgresql/" + fs.readdirSync("/usr/lib/postgresql").sort().at(-1) + "/bin", D = fs.mkdtempSync("/var/tmp/z5-pg-"), PORT = "54" + String(process.pid % 1000).padStart(3, "0");
const root = process.getuid() === 0, als = (c, a) => (root ? ["runuser", ["-u", "postgres", "--", c, ...a]] : [c, a]), los = (c, a) => execFileSync(...als(c, a), { stdio: ["ignore", "pipe", "pipe"], cwd: "/" }).toString();
if (root) execFileSync("chown", ["postgres", D]);
const ARG = ["-h", D, "-p", PORT, "-U", "postgres", "-d", "postgres", "-v", "ON_ERROR_STOP=1", "-qAt"], sql = (s) => los(BIN + "/psql", [...ARG, "-c", s]).trim();
const sitzung = (s) => new Promise((ja, nein) => { const p = spawn(...als(BIN + "/psql", ARG), { cwd: "/" }); let o = "", e = ""; p.stdout.on("data", (x) => (o += x)); p.stderr.on("data", (x) => (e += x)); p.on("close", (c) => (c ? nein(new Error(e)) : ja(o))); p.stdin.end(s); });
const M = new URL("../../supabase/migrations/", import.meta.url), alt = fs.readFileSync(new URL("20261217120400_vernetzung_auftraege.sql", M), "utf8");
const stueck = (re) => { const m = alt.match(re); if (!m) throw new Error("introuvable : " + re); return m[0]; };
let gut = true; const sag = (ok, t) => { gut &&= ok; console.log(ok ? "OK   " : "ROUGE", t); };
try {
  los(BIN + "/initdb", ["-D", D + "/d", "-A", "trust", "-U", "postgres", "--no-sync"]);
  los(BIN + "/pg_ctl", ["-D", D + "/d", "-w", "-l", D + "/log", "-o", `-k ${D} -p ${PORT} -c listen_addresses='' -c fsync=off -c max_connections=60`, "start"]);
  sql(`create role anon; create role authenticated; create role service_role; create schema auth;
    create function public.vernetzung_ausfuehrer_an() returns boolean language sql stable as 'select true';
    create function public.zwilling_regler_garde() returns uuid language sql stable as $$ select '00000000-0000-0000-0000-000000000001'::uuid $$;
    create function public.vernetzung_stufe(text, text, text, text, text, int) returns jsonb language sql stable as $$ select '{"quelle":"probe"}'::jsonb $$;
    create table public.geschrieben (auftrag uuid, sitzung int, wie text);`);
  sql(stueck(/create table if not exists public\.zwilling_auftraege \([\s\S]*?\n\);/).replace(/ references [a-z_.]+\([a-z_]+\)( on delete [a-z ]+(?=[,\n]))?/g, ""));
  sql(stueck(/create or replace function public\.vernetzung_auftrag_zeile[\s\S]*?\n\$\$;/)); sql(stueck(/create or replace function public\.vernetzung_auftrag_schritt[\s\S]*?\n\$\$;/));
  sql(stueck(/create or replace function public\.zwilling_auftrag_erledigt[\s\S]*?\n\$\$;/));
  sql(fs.readFileSync(new URL("20261223205000_zwilling_auftrag_einmal.sql", M), "utf8"));
  const N = 60, S = 12, neu = (w) => sql(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, stufe, status) select '${w}' || i, 'probe', 'probe', 4, 'faellig' from generate_series(1, ${N}) i`);
  const ids = (w) => sql(`select id from public.zwilling_auftraege where schluessel like '${w}%' order by erstellt_am, id`).split("\n"), zahl = (w) => sql(`select count(*) || ' ' || count(distinct auftrag) from public.geschrieben where wie = '${w}'`).split(" ").map(Number);
  // toutes les sessions partent à la même seconde du serveur
  const start = () => `select pg_sleep(greatest(0, extract(epoch from '${sql("select clock_timestamp() + interval '1 second'")}'::timestamptz - clock_timestamp())));`;
  // sans réservation (hier) : lire « faellig », écrire, puis marquer
  neu("alt"); let I = ids("alt"), t = start();
  await Promise.all(Array.from({ length: S }, (_, k) => sitzung("\\set ON_ERROR_STOP 0\n" + t + I.map((id) => `insert into public.geschrieben select id, ${k}, 'alt' from public.zwilling_auftraege where id = '${id}' and status = 'faellig'; select pg_sleep(0.002); select 1 from public.zwilling_auftrag_erledigt('${id}', true);`).join("\n"))));
  let [n, d] = zahl("alt"); sag(n > d && d === N, `ohne Reservierung: ${d} Aufträge, ${n} mal geschrieben (der Fehler von heute zeigt sich)`);
  // avec : réserver ; écrire seulement si on a la marque ; conclure avec elle
  neu("neu"); I = ids("neu"); t = start();
  await Promise.all(Array.from({ length: S }, (_, k) => sitzung(t + I.map((id) => `select r ->> 'marke' as m, coalesce((r ->> 'reserviert')::boolean, false) as da from (select public.zwilling_auftrag_einmal_reservieren('${id}') r) x \\gset
\\if :da
insert into public.geschrieben values ('${id}', ${k}, 'neu'); select pg_sleep(0.002); select 1 from public.zwilling_auftrag_einmal_abschliessen('${id}', :'m', true);
\\endif`).join("\n"))));
  [n, d] = zahl("neu"); const wer = +sql("select count(distinct sitzung) from public.geschrieben where wie = 'neu'"), fertig = +sql("select count(*) from public.zwilling_auftraege where schluessel like 'neu%' and status = 'ausgefuehrt' and reserviert_mal = 1");
  sag(n === N && d === N && fertig === N, `mit Reservierung: ${d} Aufträge, ${n} mal geschrieben, ${fertig} fertig, ${wer} von ${S} Sitzungen haben welche bekommen`);
  // l'appareil meurt : expiré, douze sessions le veulent, une seule l'a, et elle sait que c'est une reprise
  neu("tot"); I = ids("tot").slice(0, 20); for (const id of I) sql(`select public.zwilling_auftrag_einmal_reservieren('${id}')`); sql("update public.zwilling_auftraege set reserviert_bis = clock_timestamp() - interval '1 second' where schluessel like 'tot%'"); t = start();
  await Promise.all(Array.from({ length: S }, (_, k) => sitzung(t + I.map((id) => `insert into public.geschrieben select '${id}', ${k}, 'tot' from (select public.zwilling_auftrag_einmal_reservieren('${id}') r offset 0) x where (r ->> 'reserviert')::boolean and (r ->> 'wiederholt')::boolean;`).join("\n"))));
  [n, d] = zahl("tot"); sag(n === 20 && d === 20, `nach Ablauf der Frist: ${d} Aufträge, ${n} mal neu reserviert, als Wiederholung gemeldet`);
} finally { try { los(BIN + "/pg_ctl", ["-D", D + "/d", "-m", "immediate", "stop"]); } catch { /* pas démarré */ } fs.rmSync(D, { recursive: true, force: true }); }
process.exit(gut ? 0 : 1);
