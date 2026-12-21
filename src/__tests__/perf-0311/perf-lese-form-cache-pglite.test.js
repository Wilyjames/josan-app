// ============================================================
//  PERF 03.11.2026 · A — state:zeitbefunde GARDÉ PAR LA PORTE, lohnsaetze
//  HORS dual (migration 20261103120200).
//
//  Ce que le banc prouve, sous un vrai Postgres (PGlite, toutes les migrations) :
//   ① la porte (kv_tabellen_lesen, chemin tables) rend pour state:zeitbefunde
//     EXACTEMENT le texte de l'ancien chemin — kvl_zusammensetzen(spec,
//     kvl_zeilen(…), true, form)::text, celui d'avant la migration — octet
//     pour octet : à la première lecture (recomposée) ET à la suivante
//     (gardée), pour des clés de longueurs et d'octets variés (ordre jsonb) ;
//   ② après chaque écriture — du KV (le miroir suit) ou du miroir SEUL (ligne
//     changée, retirée, remise) — le lecteur suivant a la nouvelle valeur ;
//   ③ en lecture seule rien ne s'écrit et la valeur est la même ;
//   ④ lohnsaetze : la migration rejouée retire kvs:lohnsaetze = dual (et
//     « :seit ») et rien d'autre ; la valeur lue est celle que dual rendait
//     (le KV), octet pour octet ; une valeur tables/kv n'est jamais touchée.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisBauen, als, KONTEN } from "../w4/_ext13-welten.js";
import { ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const MIG = path.join(process.cwd(), "supabase", "migrations", "20261103120200_perf_lese_form_cache.sql");
const KEY = "state:zeitbefunde";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const tuer = (key) => als(db, KONTEN.master, async () =>
  (await db.query("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen(array[$1])", [key])).rows[0]);
// l'ancien chemin, tel que la porte le prenait AVANT la migration (kvl_quelle_sql NULL pour zeitbefunde)
const altText = async () => (await eins(`select public.kvl_zusammensetzen(q.spec, public.kvl_zeilen('zeitbefunde', $1), true, f.form)::text t
  from public.kv_lese_quellen q, public.kv_lese_form f where q.domaene = 'zeitbefunde' and f.schluessel = $1`, [KEY])).t;
const kanonisch = async () => (await eins("select value::jsonb::text t from public.app_state where key = $1", [KEY])).t;

let version = 70000;
async function kvSchreiben(key, wert) {
  version += 1;
  await q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), version]);
}
// des noms de longueurs et d'octets variés : l'ordre des clés jsonb (longueur, puis octets) est en jeu
const NAMEN = ["anna", "bo", "zoë-müller", "ärger", "Émile", "x", "camille-perrin-lang", "ßeta", "ab", "aa"];
function befunde(n, runde = 0) {
  const w = {};
  for (let i = 0; i < n; i++) {
    const p = NAMEN[i % NAMEN.length] + (i >= NAMEN.length ? "-" + i : "");
    w[`s:${1000 + i}|p:${p}`] = { sid: String(1000 + i), tag: `2026-10-${String(1 + (i % 28)).padStart(2, "0")}`,
      person: { name: p, maId: "ma-" + i }, ort: { weekTag: "19.10-25.10.26", d: i % 7, bi: i % 3, pi: i % 5 },
      quellen: { ist: { von: "07:00", bis: "15:30" } }, korrekturen: i % 4 ? [] : [{ id: "k" + i, minuten: 30 + runde }], runde };
  }
  return w;
}

beforeAll(async () => {
  db = await basisBauen();
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"zeitbefunde": "an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`);
  await kvSchreiben(KEY, befunde(40));
  const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
  await q(sqlFuer("schalten", "zeitbefunde", "dual"));
  await q(sqlFuer("schalten", "zeitbefunde", "tables"));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("PERF-0311 A · zeitbefunde : la porte rend l'ancien texte, gardé", () => {
  it("la source groupée existe et le domaine se garde", async () => {
    expect((await eins("select public.kvl_quelle_sql('zeitbefunde') s")).s).toMatch(/from public\.zeitbefunde z where z\.daten is not null/);
    expect((await eins("select 'zeitbefunde' = any (public.kvl_gemerkt_domaenen()) g")).g).toBe(true);
    // les autres domaines « eigen » gardent l'ancien chemin
    expect((await eins("select public.kvl_quelle_sql('akten') s")).s).toBeNull();
  });

  it("① première lecture (recomposée) puis suivante (gardée) : octet pour octet l'ancien chemin = le KV", async () => {
    await q("delete from public.kv_lese_wert");
    const soll = await altText();
    expect(soll).toBe(await kanonisch());
    const z1 = await tuer(KEY);
    expect(z1.quelle).toBe("tabellen");
    expect(z1.value).toBe(soll);
    const m = await eins("select kv_version from public.kv_lese_wert where schluessel = $1", [KEY]);
    expect(Number(m.kv_version)).toBe(version);
    const z2 = await tuer(KEY);
    expect(z2.value).toBe(soll);
    // le texte gardé est bien celui qui sort (et non une recomposition qui tomberait juste)
    await q("update public.kv_lese_wert set wert = wert where schluessel = $1", [KEY]);
    expect((await tuer(KEY)).value).toBe(soll);
  });

  it("① tailles et formes variées (vide, une entrée, 200 entrées)", async () => {
    for (const n of [0, 1, 7, 200]) {
      await kvSchreiben(KEY, befunde(n, n));
      const z = await tuer(KEY);
      expect(z.quelle, `n=${n}`).toBe("tabellen");
      expect(z.value, `n=${n}`).toBe(await altText());
      expect((await tuer(KEY)).value, `n=${n} gardé`).toBe(await altText());
    }
  });

  it("② après chaque écriture (KV, miroir seul), le lecteur suivant a la nouvelle valeur", async () => {
    await kvSchreiben(KEY, befunde(40, 1));
    let alt = (await tuer(KEY)).value;
    expect(alt).toBe(await altText());
    const schritte = [
      ["kv", async () => kvSchreiben(KEY, befunde(40, 2))],
      ["spiegel", async () => q("update public.zeitbefunde set daten = daten || '{\"perf0311\": 1}'::jsonb where befund_schluessel = (select min(befund_schluessel) from public.zeitbefunde where daten is not null)")],
      ["weg", async () => {
        await q("create temp table if not exists perf0311_weg as select * from public.zeitbefunde limit 0");
        await q("insert into perf0311_weg select * from public.zeitbefunde where befund_schluessel = (select max(befund_schluessel) from public.zeitbefunde where daten is not null)");
        await q("delete from public.zeitbefunde where befund_schluessel in (select befund_schluessel from perf0311_weg)");
      }],
      ["zurueck", async () => { await q("insert into public.zeitbefunde select * from perf0311_weg"); await q("delete from perf0311_weg"); }],
      ["kv", async () => kvSchreiben(KEY, befunde(41, 3))],
    ];
    for (const [i, [art, tun]] of schritte.entries()) {
      await tun();
      const soll = await altText();
      expect(soll, `${i}/${art} : l'écriture change la valeur`).not.toBe(alt);
      for (let n = 0; n < 2; n++) {
        const z = await tuer(KEY);
        expect({ quelle: z.quelle, gleich: z.value === soll }, `${i}/${art}/${n}`).toEqual({ quelle: "tabellen", gleich: true });
      }
      alt = soll;
    }
  }, 120000);

  it("③ lecture seule : même valeur, rien d'écrit", async () => {
    await q("delete from public.kv_lese_wert");
    await db.exec("begin read only");
    let z;
    try { z = await tuer(KEY); } finally { await db.exec("commit"); }
    expect(z.value).toBe(await altText());
    expect((await eins("select count(*)::int n from public.kv_lese_wert")).n).toBe(0);
  });
});

describe("PERF-0311 A · lohnsaetze sort de dual", () => {
  const LS = "state:lohnsaetze";
  it("④ la migration rejouée : dual → kv (clé et :seit retirées), le reste intact ; la valeur = celle de dual", async () => {
    await kvSchreiben(LS, { loehne: { "ma-1": { satz: 18.5 }, "ma-2": { satz: 21 } }, funktionsZusaetze: { vorarbeiter: 2 }, zuschlaege: {}, vma: { ab: 8 } });
    await q(`update public.app_config set value = coalesce(value, '{}'::jsonb)
             || '{"kvs:lohnsaetze": "dual", "kvs:lohnsaetze:seit": "2026-10-29 14:25:43+00", "kvs:lohnkosten": "tables"}'::jsonb
             where key = 'read_from'`);
    const vorher = await tuer(LS);
    const sql = ohneSupabaseExtension(fs.readFileSync(MIG, "utf8"));
    await db.exec(sql);
    await db.exec(sql);   // rejouable
    const rf = (await eins("select value from public.app_config where key = 'read_from'")).value;
    expect(rf["kvs:lohnsaetze"]).toBeUndefined();
    expect(rf["kvs:lohnsaetze:seit"]).toBeUndefined();
    expect(rf["kvs:lohnkosten"]).toBe("tables");
    expect(rf["kvs:zeitbefunde"]).toBe("tables");
    const nachher = await tuer(LS);
    expect(nachher.quelle).toBe("kv");
    expect(nachher.value).toBe(vorher.value);
    expect(nachher.value).toBe((await eins("select value from public.app_state where key = $1", [LS])).value);
    expect(Number(nachher.version)).toBe(Number(vorher.version));
  });

  it("④ une valeur tables (ou absente) n'est jamais touchée", async () => {
    await q(`update public.app_config set value = value || '{"kvs:lohnsaetze": "tables"}'::jsonb where key = 'read_from'`);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(MIG, "utf8"))));
    expect((await eins("select value ->> 'kvs:lohnsaetze' m from public.app_config where key = 'read_from'")).m).toBe("tables");
    await q(`update public.app_config set value = value - 'kvs:lohnsaetze' where key = 'read_from'`);
  });
});
