// =============================================================================
// scripts/w2-kv/trigger-messung.mjs — PLAN KV : ce que les miroirs coûtent au
// chemin chaud (app_state = 53 % du temps de la base en Production).
// =============================================================================
// PGlite, toutes les migrations du dépôt, UNE base. Les scénarios ALTERNENT
// tour après tour (les déclencheurs trg_95_* désactivés / réactivés entre deux
// tours) : la dérive de la machine touche tous les scénarios pareil. Chaque
// tour = 1 000 écritures app_state (upsert, comme `window.storage.set`) ; la
// médiane des tours est retenue.
//   A  déclencheurs trg_95_* DÉSACTIVÉS, clé ordinaire (l'état d'avant le plan KV)
//   B  déclencheurs actifs, clé ordinaire              → la clause WHEN seule
//   C0 déclencheurs désactivés, state:dokumente (50 documents)
//   C  déclencheurs actifs, state:dokumente, interrupteur COUPÉ
//   D  déclencheurs actifs, state:dokumente, interrupteur ALLUMÉ, 1 document change
// PGlite n'est ni le staging ni la Production : les microsecondes se comparent
// ENTRE scénarios, jamais à la Production.
//
//   node scripts/w2-kv/trigger-messung.mjs            (TOURS=9 par défaut)
// =============================================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, ohneSupabaseExtension, migrationsReihenfolge } from "../lib/migrations-bootstrap.mjs";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const N = 1000;
const TOURS = Number(process.env.TOURS || 9);

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(SUPABASE_DEKOR);
for (const f of await migrationsReihenfolge(MIG)) {
  await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8"))));
}
const trg = (await db.query(
  `select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname like 'trg_95_%'`)).rows.map((r) => r.tgname);
const spiegel = async (an) => {
  for (const t of trg) await db.exec(`alter table public.app_state ${an ? "enable" : "disable"} trigger ${t}`);
};
const schalter = async (wert) => {
  await db.query(`delete from public.app_config where key = 'kv_spiegel'`);
  if (wert) await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)`, [JSON.stringify(wert)]);
};

const doks = (n) => JSON.stringify(Array.from({ length: 50 }, (_, i) => ({
  id: "dok-" + i, wurzel: "dok-" + i, vorlage: "JOS-QM-CL-BAU-001", zustand: "Entwurf", version: 1,
  felder: { a: { wert: i === n % 50 ? n : 0 } }, verlauf: [],
})));
let v = 0;
async function tour(key, wert) {
  const t0 = performance.now();
  for (let i = 0; i < N; i++) {
    v += 1;
    await db.query(
      `insert into public.app_state (key, value, version) values ($1, $2, $3)
       on conflict (key) do update set value = excluded.value, version = excluded.version`,
      [key, wert(v), v]);
  }
  return ((performance.now() - t0) / N) * 1000;   // µs par écriture
}

const SZ = [
  { name: "A  sans miroir, clé ordinaire", an: false, s: null, key: "state:anderes", w: (i) => JSON.stringify({ n: i }) },
  { name: "B  miroirs posés, clé ordinaire", an: true, s: null, key: "state:anderes", w: (i) => JSON.stringify({ n: i }) },
  { name: "C0 sans miroir, state:dokumente", an: false, s: null, key: "state:dokumente", w: doks },
  { name: "C  miroir posé, coupé", an: true, s: null, key: "state:dokumente", w: doks },
  { name: "D  miroir posé, allumé", an: true, s: { dokumente: "an" }, key: "state:dokumente", w: doks },
];
const mess = Object.fromEntries(SZ.map((s) => [s.name, []]));
for (const s of SZ) { await spiegel(s.an); await schalter(s.s); await tour(s.key, s.w); }   // chauffe
for (let t = 0; t < TOURS; t++) {
  for (const s of SZ) { await spiegel(s.an); await schalter(s.s); mess[s.name].push(await tour(s.key, s.w)); }
}
const median = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const zeilen = SZ.map((s) => {
  const xs = mess[s.name];
  return { szenario: s.name, us_median: Math.round(median(xs)), us_min: Math.round(Math.min(...xs)), us_max: Math.round(Math.max(...xs)) };
});
console.table(zeilen);
const m = Object.fromEntries(zeilen.map((z) => [z.szenario.slice(0, 2).trim(), z.us_median]));
console.log(`B − A  (clé ordinaire, miroirs posés)   : ${m.B - m.A} µs par écriture`);
console.log(`C − C0 (clé miroitée, coupé)            : ${m.C - m.C0} µs par écriture`);
console.log(`D − C0 (clé miroitée, allumé)           : ${m.D - m.C0} µs par écriture`);
await db.exec("set enable_seqscan = off");   // app_config compte ~20 lignes : sans cela, une page lue à plat
const plan = await db.query(`explain (costs off) select (c.value ->> 'dokumente') = 'an' from public.app_config c where c.key = 'kv_spiegel'`);
console.log("Lecture de l'interrupteur (dans kv_spiegel_an) :\n" + plan.rows.map((x) => "  " + x["QUERY PLAN"]).join("\n"));
const when = await db.query(`select pg_get_triggerdef(oid) d from pg_trigger where tgname = 'trg_95_kv_spiegel'`);
console.log("Clause WHEN payée par CHAQUE écriture :\n  " + when.rows[0].d.slice(when.rows[0].d.indexOf("WHEN")));
console.log(`miroir : ${(await db.query("select count(*)::int n from public.ausgangsdokumente")).rows[0].n} lignes, `
  + `${(await db.query("select count(*)::int n from public.kv_spiegel_fehler")).rows[0].n} erreurs`);
await db.close();
