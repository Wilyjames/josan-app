// =============================================================================
// scripts/r33/spiegel-dokumente-bank.mjs — R3.3 PERF P3 : ce que coûte le
// miroir state:dokumente → ausgangsdokumente à TAILLE STAGING.
// =============================================================================
// scripts/w2-kv/trigger-messung.mjs a mesuré le miroir avec 50 documents de
// quelques octets (+1,5 ms). Staging porte 982 documents, ≈ 8,6 Mo : chaque
// écriture de la clé faisait relire et comparer DEUX listes entières.
// Ici : PGlite, toutes les migrations du dépôt, une base ; les scénarios
// ALTERNENT tour après tour (la dérive de la machine touche tout le monde).
//   C0  déclencheurs trg_95_* coupés            (l'état sans miroir)
//   C   déclencheurs posés, interrupteur coupé  (le coût du WHEN + lecture app_config)
//   D   interrupteur allumé, 1 document change sur N
//   D0  interrupteur allumé, réécriture à l'identique (rien ne change)
//   P0  dokument_setzen (20261029160200), miroir coupé — LE document seul monte
//   P   dokument_setzen, miroir allumé — le miroir range CE document (teil)
// Chaque tour = M écritures (upsert, comme window.storage.set ; P/P0 : l'appel
// de la porte, comme window.storage.setTeil). Médiane en ms ; `ko_envoyes` =
// ce que le navigateur envoie par geste. Sans la porte (arbre d'avant), P/P0
// sont sautés.
// PGlite n'est ni Staging ni la Production : les ms se comparent ENTRE
// scénarios, et entre avant/après sur la même machine.
//   node scripts/r33/spiegel-dokumente-bank.mjs [--n 982] [--tours 5] [--m 3] [--json f]
// =============================================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, ohneSupabaseExtension, migrationsReihenfolge } from "../lib/migrations-bootstrap.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const N = Number(arg("n", 982));
const TOURS = Number(arg("tours", 5));
const M = Number(arg("m", 3));
const MIG = path.join(process.cwd(), "supabase", "migrations");

const db = new PGlite({ extensions: { pgcrypto } });
await db.exec(SUPABASE_DEKOR);
for (const f of await migrationsReihenfolge(MIG)) await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(MIG, f), "utf8"))));

// Un document de la forme de dokumentAblage (≈ 8,7 Ko, comme Staging).
const fueller = (n) => "x".repeat(n);
const dok = (i, rev = 0) => ({
  id: "dok-" + i, wurzel: "dok-" + i, vorgaenger: null, version: 1, modellVersion: 1,
  vorlage: "JOS-QM-CL-BAU-001", vorlageVersion: "3", akte: "akte-" + (i % 60), baustelle: "Baustelle " + (i % 40),
  sids: ["s-" + i], zeitraum: { von: "2026-10-01", bis: "2026-10-07" },
  felder: Object.fromEntries(Array.from({ length: 12 }, (_, j) => ["f" + j, { wert: fueller(640), rev: j === 0 ? rev : 0 }])),
  zustand: "Entwurf", erstelltAm: "2026-10-01T08:00:00Z", erstelltVon: "Bank", geaendertAm: "2026-10-01T08:00:00Z", verlauf: [],
});
const basis = Array.from({ length: N }, (_, i) => dok(i));
const liste = (rev) => { const l = basis.slice(); if (rev) l[rev % N] = dok(rev % N, rev); return JSON.stringify(l); };

const trg = (await db.query(`select tgname from pg_trigger where tgrelid = 'public.app_state'::regclass and tgname like 'trg_95_%'`)).rows.map((r) => r.tgname);
const spiegel = async (an) => { for (const t of trg) await db.exec(`alter table public.app_state ${an ? "enable" : "disable"} trigger ${t}`); };
const schalter = async (wert) => {
  await db.query(`delete from public.app_config where key = 'kv_spiegel'`);
  if (wert) await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)`, [JSON.stringify(wert)]);
};

let v = 1; let rev = 0;
await db.query(`insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1)`, [liste(0)]);
// Ligne de départ : la table alignée (comme après kv_spiegel_angleichen).
await schalter({ dokumente: "an" });
await db.query(`select public.kvs_dokumente(null, value, version, key) from public.app_state where key = 'state:dokumente'`);
const tabelle = Number((await db.query(`select count(*)::int n from public.ausgangsdokumente`)).rows[0].n);

const tuer = (await db.query(`select 1 from pg_proc where proname = 'dokument_setzen'`)).rows.length > 0;
async function tour(identisch, teil) {
  if (teil) {
    const doks = Array.from({ length: M }, () => { rev += 1; return JSON.stringify(dok(rev % N, rev)); });
    const t0 = performance.now();
    for (const d of doks) {
      const r = (await db.query(`select public.dokument_setzen('state:dokumente', $1, $2) r`, [d, v])).rows[0].r;
      if (!r.ok) throw new Error("dokument_setzen : " + JSON.stringify(r));
      v = Number(r.version);
    }
    return (performance.now() - t0) / M;
  }
  const werte = Array.from({ length: M }, () => { if (!identisch) rev += 1; return liste(rev); });
  const t0 = performance.now();
  for (const w of werte) {
    v += 1;
    await db.query(`insert into public.app_state (key, value, version) values ('state:dokumente', $1, $2)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [w, v]);
  }
  return (performance.now() - t0) / M;
}
const SZ = [
  { name: "C0 sans miroir", an: false, s: null },
  { name: "C  miroir posé, coupé", an: true, s: null },
  { name: "D  allumé, 1 document change", an: true, s: { dokumente: "an" } },
  { name: "D0 allumé, rien ne change", an: true, s: { dokumente: "an" }, identisch: true },
  ...(tuer ? [
    { name: "P0 dokument_setzen, coupé", an: true, s: null, teil: true },
    { name: "P  dokument_setzen, allumé", an: true, s: { dokumente: "an" }, teil: true },
  ] : []),
];
const mess = Object.fromEntries(SZ.map((s) => [s.name, []]));
for (const s of SZ) { await spiegel(s.an); await schalter(s.s); await tour(s.identisch, s.teil); }   // chauffe
for (let t = 0; t < TOURS; t++) for (const s of SZ) { await spiegel(s.an); await schalter(s.s); mess[s.name].push(await tour(s.identisch, s.teil)); }
const median = (xs) => xs.slice().sort((a, b) => a - b)[Math.floor(xs.length / 2)];
const zeilen = SZ.map((s) => ({ szenario: s.name, ms_median: Math.round(median(mess[s.name]) * 10) / 10,
  ms_min: Math.round(Math.min(...mess[s.name]) * 10) / 10, ms_max: Math.round(Math.max(...mess[s.name]) * 10) / 10,
  ko_envoyes: Math.round((s.teil ? JSON.stringify(dok(1, 1)).length : liste(1).length) / 1024) }));
await schalter({ dokumente: "an" });
const par = (await db.query(`select public.kvs_dokumente_paritaet() p`)).rows[0].p;
// Parité du chemin de la porte SEUL : la table réalignée, puis M gestes par
// dokument_setzen miroir allumé → zéro écart attendu. (La parité ci-dessus
// porte les tours écrits miroir coupé, C0/C/P0 : leur écart est voulu.)
let paritaetTeil = null;
if (tuer) {
  await spiegel(true);
  await db.query(`select public.kvs_dokumente(null, value, version, key) from public.app_state where key = 'state:dokumente'`);
  await tour(false, true);
  const p = (await db.query(`select public.kvs_dokumente_paritaet() p`)).rows[0].p;
  paritaetTeil = { fehlt: p.fehlt, ueberzaehlig: p.ueberzaehlig, abweichend: p.abweichend, fehler_24h: p.fehler_24h };
}
const aus = { n: N, porte: tuer, paritaet_teil: paritaetTeil, kb: Math.round(liste(0).length / 1024), tabelle_start: tabelle, tours: TOURS, m: M, zeilen,
  paritaet: { kv: par.kv, tabelle: par.tabelle, fehlt: par.fehlt, ueberzaehlig: par.ueberzaehlig, abweichend: par.abweichend, fehler_24h: par.fehler_24h } };
console.table(zeilen);
console.log(JSON.stringify(aus.paritaet), "porte :", JSON.stringify(paritaetTeil));
if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(aus, null, 2));
await db.close();
