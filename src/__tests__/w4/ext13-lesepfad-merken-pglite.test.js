// ============================================================
//  EXT-13 (28.10.2026) · LE TEXTE GARDÉ PAR LA PORTE (variante A) —
//  migration 20261030130100, sur le monde à la taille de la Production.
//  Les conditions de la coordination (PR #16, 28.10.2026) :
//   (iv)  après CHAQUE écriture — de app_state (le miroir suit) ou du miroir
//         seul (ligne changée, réparée, retirée, remise ; fahrzeuge pour fuhrpark) — le
//         lecteur suivant a la nouvelle valeur, jamais l'ancien texte : celle
//         des tables d'à présent (kvl_wert_text), = le KV quand le KV a écrit ;
//         et la lecture d'après (gardée) rend le même texte ;
//   (i)   transaction en lecture seule : la valeur part, RIEN ne s'écrit, et
//         sans erreur attrapée (la porte lit transaction_read_only avant) ;
//   (ii)  seules les clés C2/C3 se gardent ; une autre clé lue en tables
//         (qualis, hinweise…) n'y laisse rien ;
//   (iii) ni déclencheur, ni miroir, ni temps réel sur kv_lese_wert ;
//  et : la part du Mitarbeiter ne se garde jamais ; la mémoire et les
//  fonctions internes restent fermées aux rôles d'API.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import path from "node:path";
import { weltVT2609, prodGroesse, basisBauen, kvSchreiben, modusSetzen, als, tuer, KONTEN, DOMAENEN, SCHLUESSEL } from "./_ext13-welten.js";

const FAELLE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/w4/lese-faelle.json"), "utf8"));
const TABELLE = { material: "material_kv_eintraege", bestaetigungen: "bestaetigung_kv_eintraege", bestaetigungen_v1: "bestaetigung_kv_eintraege",
  fuelreq: "kraftstoff_kv_eintraege", fuhrpark: "fuhrpark_kv_eintraege", notation: "notation_kv_eintraege" };
let db, PROD;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const kanonisch = async (key) => (await eins("select value::jsonb::text t from public.app_state where key = $1", [key])).t;
const tabellenJetzt = async (d, key) => (await eins(`select public.kvl_wert_text($1, $2, q.spec, f.form) t
  from public.kv_lese_quellen q, public.kv_lese_form f where q.domaene = $1 and f.schluessel = $2`, [d, key])).t;
const gemerkt = async (key) => eins("select kv_version, stand from public.kv_lese_wert where schluessel = $1", [key]);
const LESER = [KONTEN.master, KONTEN.lohn, KONTEN.ma];

beforeAll(async () => {
  PROD = prodGroesse(await weltVT2609());
  db = await basisBauen();
  await kvSchreiben(db, PROD);
  await modusSetzen(db, "tables");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

/** Les comptes qui lisent la clé entière (le Mitarbeiter lit sa part de fuelreq, fuhrpark, notation). */
async function lesende(key) {
  const aus = [];
  for (const k of LESER) if ((await tuer(db, k, key)).quelle === "tabellen") aus.push(k);
  return aus;
}

/** Les écritures d'un tour : KV, puis le miroir seul (ligne changée, retirée, remise). */
async function schreiben(d, art, n) {
  const key = SCHLUESSEL[d];
  if (art === "kv") {
    const w = JSON.parse((await eins("select value from public.app_state where key = $1", [key])).value);
    const ziel = d.startsWith("bestaetigungen") ? w : w[Object.keys(w).find((x) => Array.isArray(w[x]) && w[x].length)];
    if (Array.isArray(ziel)) ziel[0] = { ...ziel[0], ext13Runde: n };
    else { const x = Object.keys(ziel)[0]; ziel[x] = { ...ziel[x], ext13Runde: n }; }
    await kvSchreiben(db, { [d]: w });
    return;
  }
  const t = TABELLE[d];
  const z = await eins(`select teil, eintrag_id from public.${t} where quelle = $1 order by teil, eintrag_id limit 1`, [key]);
  if (art === "spiegel") {
    await q(`update public.${t} set daten = daten || jsonb_build_object('ext13Spiegel', $3::int) where quelle = $1 and teil = $2 and eintrag_id = $4`,
      [key, z.teil, n, z.eintrag_id]);
  } else if (art === "heil") {
    await q(`update public.${t} set daten = daten - 'ext13Spiegel' where quelle = $1 and daten ? 'ext13Spiegel'`, [key]);
  } else if (art === "weg") {
    await q(`create temp table if not exists ext13_weg_${d} as select * from public.${t} limit 0`);
    await q(`insert into ext13_weg_${d} select * from public.${t} where quelle = $1 and teil = $2 and eintrag_id = $3`, [key, z.teil, z.eintrag_id]);
    await q(`delete from public.${t} where quelle = $1 and teil = $2 and eintrag_id = $3`, [key, z.teil, z.eintrag_id]);
  } else if (art === "zurueck") {
    await q(`insert into public.${t} (quelle, teil, eintrag_id, daten, kv_version)
             select quelle, teil, eintrag_id, daten, kv_version from ext13_weg_${d} where quelle = $1`, [key]);   // colonnes générées : nommées
    await q(`delete from ext13_weg_${d} where quelle = $1`, [key]);
  } else if (art === "fahrzeug") {
    await q("update public.fahrzeuge set daten = daten || jsonb_build_object('ext13Spiegel', $1::int) where source_key = (select min(source_key) from public.fahrzeuge where daten is not null)", [n]);
  }
}

describe("EXT-13 · (iv) après chaque écriture, le lecteur suivant a la nouvelle valeur", () => {
  for (const d of DOMAENEN) {
    it(d, async () => {
      const key = SCHLUESSEL[d];
      const leser = await lesende(key);
      expect(leser.length, `${d} : comptes qui lisent la clé entière`).toBeGreaterThanOrEqual(2);
      // nach « heil » und « zurueck » sind die Tabellen wieder der KV (le miroir ne recopie que ce qui change au KV :
      // une ligne faussée le reste tant que son entité ne bouge pas — d'où « heil » avant le second « kv »)
      const arten = ["kv", "spiegel", "heil", "weg", "zurueck", "kv", "spiegel", ...(d === "fuhrpark" ? ["fahrzeug"] : [])];
      let alt = (await tuer(db, KONTEN.master, key)).value;   // gardé
      expect((await tuer(db, KONTEN.master, key)).value).toBe(alt);
      for (const [n, art] of arten.entries()) {
        await schreiben(d, art, n + 1);
        const soll = await tabellenJetzt(d, key);
        expect(soll, `${d}/${art} : l'écriture change la valeur`).not.toBe(alt);
        if (["kv", "heil", "zurueck"].includes(art)) expect(soll, `${d}/${art} : tables = KV`).toBe(await kanonisch(key));
        // le premier lecteur après l'écriture, puis chacun (gardé) : la nouvelle valeur
        for (const [i, k] of [...leser, ...leser].entries()) {
          const z = await tuer(db, k, key);
          expect({ quelle: z.quelle, neu: z.value === soll }, `${d}/${art}/${k.drole}/${i}`).toEqual({ quelle: "tabellen", neu: true });
        }
        expect(Number((await gemerkt(key)).kv_version)).toBe(Number((await eins("select version from public.app_state where key = $1", [key])).version));
        alt = soll;
      }
    }, 120000);
  }
});

describe("EXT-13 · (i) (ii) (iii) les conditions", () => {
  it("(i) lecture seule : la valeur part, rien ne s'écrit, aucune erreur attrapée", async () => {
    const src = (await eins("select prosrc from pg_proc where proname = 'kvl_tabellen_text'")).prosrc;
    expect(src).toMatch(/current_setting\('transaction_read_only'\) = 'off'/);
    expect(src).not.toMatch(/exception/i);
    await q("delete from public.kv_lese_wert");
    for (const d of DOMAENEN) {
      await db.exec("begin read only");
      let z;
      try { z = await tuer(db, KONTEN.master, SCHLUESSEL[d]); } finally { await db.exec("commit"); }
      expect(z.quelle).toBe("tabellen");
      expect(z.value, d).toBe(await tabellenJetzt(d, SCHLUESSEL[d]));
    }
    expect((await eins("select count(*)::int n from public.kv_lese_wert")).n).toBe(0);
  });

  it("(ii) seules les clés C2/C3 se gardent ; la part du Mitarbeiter jamais", async () => {
    // PERF-0311 (20261103120200) : zeitbefunde se garde aussi, par sa source groupée (banc perf-0311/perf-lese-form-cache)
    expect((await eins("select public.kvl_gemerkt_domaenen() d")).d.sort()).toEqual([...DOMAENEN, "zeitbefunde"].sort());
    await q("delete from public.kv_lese_wert");
    // une autre clé lue en tables : rien de gardé
    for (const d of ["qualis", "hinweise", "msgs"]) {
      const { key, a } = FAELLE[d];
      const sp = (await eins("select spiegel from public.kv_lese_quellen where domaene = $1", [d])).spiegel;
      await q(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
        on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify({ [sp]: "an" })]);
      await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [key, JSON.stringify(a)]);
      const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
      await q(sqlFuer("schalten", d, "dual")); await q(sqlFuer("schalten", d, "tables"));
      const z = await tuer(db, KONTEN.master, key);
      expect(z.quelle, d).toBe("tabellen");
    }
    expect((await eins("select count(*)::int n from public.kv_lese_wert")).n).toBe(0);
    // la part du Mitarbeiter
    for (const d of ["fuelreq", "fuhrpark", "notation"]) expect((await tuer(db, KONTEN.ma, SCHLUESSEL[d])).quelle, d).toBe("eigen");
    expect((await eins("select count(*)::int n from public.kv_lese_wert")).n).toBe(0);
    // les six clés lues : six lignes au plus
    for (const d of DOMAENEN) await tuer(db, KONTEN.master, SCHLUESSEL[d]);
    expect((await q("select schluessel from public.kv_lese_wert order by 1")).map((r) => r.schluessel)).toEqual(Object.values(SCHLUESSEL).sort());
  });

  it("(iii) ni déclencheur, ni miroir, ni temps réel sur kv_lese_wert", async () => {
    expect((await eins("select count(*)::int n from pg_trigger where tgrelid = 'public.kv_lese_wert'::regclass and not tgisinternal")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.kv_spiegel_quellen where funktion ilike '%lese_wert%' or schluessel ilike '%lese_wert%'")).n).toBe(0);
    expect((await eins("select count(*)::int n from public.kv_lese_quellen where tabelle ilike '%kv_lese_wert%'")).n).toBe(0);
    expect((await eins("select count(*)::int n from pg_publication_tables where tablename = 'kv_lese_wert'")).n).toBe(0);
    // seule la porte l'écrit : aucune autre fonction ne la nomme
    const nennen = (await q("select proname from pg_proc where prosrc ilike '%kv_lese_wert%' order by 1")).map((r) => r.proname);
    expect(nennen).toEqual(["kvl_tabellen_text"]);
  });

  it("droits : RLS sans policy, fonctions internes fermées, aucun compte ne lit la mémoire", async () => {
    expect((await eins("select relrowsecurity b from pg_class where oid = 'public.kv_lese_wert'::regclass")).b).toBe(true);
    expect((await eins("select count(*)::int n from pg_policies where tablename = 'kv_lese_wert'")).n).toBe(0);
    for (const rolle of ["anon", "authenticated"]) {
      for (const f of ["kvl_gemerkt_domaenen()", "kvl_stand_sql(text)", "kvl_tabellen_text(text, text, bigint, jsonb, jsonb, timestamptz)"]) {
        expect((await eins("select has_function_privilege($1, $2, 'execute') b", [rolle, "public." + f])).b, `${rolle} ${f}`).toBe(false);
      }
    }
    expect((await eins("select count(*)::int n from public.kv_lese_wert")).n).toBeGreaterThan(0);
    for (const k of Object.values(KONTEN)) {
      const r = await als(db, k, async () => { try { return (await db.query("select count(*)::int n from public.kv_lese_wert")).rows[0].n; } catch (e) { return String(e.message); } });
      expect([0, "permission denied for table kv_lese_wert"], k.drole).toContain(r);
    }
  });
});
