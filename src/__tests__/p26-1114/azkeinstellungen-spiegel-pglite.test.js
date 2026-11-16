// ============================================================
//  14.11.2026 · P1 P26 (train 41, couloir LM) — Réglages AZK : copie serveur en lignes.
//  Migration 20261113433305 (A.mig), partie ② de 20261101570200 en variante « MIROIR SEUL » :
//  kvs_azkeinstellungen + parité dans lohn_kv_eintraege, kv_spiegel_quellen, kv_lese_quellen.
//  PAS d'inscription KERN (kv_zeilen_domaenen) : le choix de d7 tient. PAS de « Blob aus ».
//  Interrupteur : kv_spiegel.azkeinstellungen, Standard AUS (pas d'entrée = pas de miroir).
//  ① AUS : une écriture de state:azkeinstellungen ne pose AUCUNE ligne ; la porte rend le KV.
//  ② AN  : le miroir suit, parité 0, la porte « tables » rend le même texte que le KV.
//  ③ Registres : serveur = client (KV_LESE_QUELLEN, KV_SPIEGEL), fonctions fermées à anon/authenticated,
//     et l'inscription KERN : ABSENTE au 41 (choix de d7) ; au 42, EXACTEMENT celle d'E4 20261113433680 (acte 15.11, M4 tdr8).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { KV_LESE_QUELLEN } from "../../data/kvLeseQuellen.js";
import { KV_SPIEGEL } from "../../data/quellenRegister.js";

const MIGRATION = "20261113433305_p26_kvs_azkeinstellungen.sql";
const D = "azkeinstellungen";
const KEY = "state:azkeinstellungen";
const TABELLE = "lohn_kv_eintraege";
const MASTER = "00000000-0000-4000-8000-000009926001";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 26000;
const kv = (wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [KEY, JSON.stringify(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const zeilen = async () => (await eins(`select count(*)::int n from public.${TABELLE} where quelle = $1`, [KEY])).n;
async function tuer() {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await q("select key, value, version, quelle, abweichung from public.kv_tabellen_lesen($1::text[])", [[KEY]]); }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const WERT1 = [{ id: "p26-a", ab: "2026-11-01", sollStunden: 173, vortragen: true }];
const WERT2 = [...WERT1, { id: "p26-b", ab: "2026-12-01", sollStunden: 160, vortragen: false }];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'master@p26.test')", [MASTER]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@p26.test', 'dispo', 'master')", [MASTER]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("P1 P26 · azkeinstellungen, miroir seul, sous kv_spiegel.azkeinstellungen AUS", () => {
  it("la migration 433305 est dans la chaîne", () => {
    expect(migrationsListe().some((f) => f.endsWith(MIGRATION)), `${MIGRATION} fehlt`).toBe(true);
  });

  it("① AUS (pas d'entrée kv_spiegel) : aucune ligne, la porte rend le KV", async () => {
    await setze("kv_spiegel", {});
    await kv(WERT1);
    expect(await zeilen()).toBe(0);
    await setze("read_from", { ["kvs:" + D]: "tables" });
    const t = await tuer();
    expect(t[0]).toMatchObject({ quelle: "kv", abweichung: "spiegel_aus" });
    expect(JSON.parse(t[0].value)).toEqual(WERT1);
    await setze("read_from", {});
  });

  it("② AN : le miroir suit, parité 0, la porte tables rend le texte du KV", async () => {
    await q("delete from public.app_state where key = $1", [KEY]);   // le miroir suit les écritures faites APRÈS l'allumage
    await setze("kv_spiegel", { [D]: "an" });
    for (const w of [WERT1, WERT2]) {
      await kv(w);
      expect((await eins("select public.kv_spiegel_angleichen($1, false) r", [D])).r.paritaet)
        .toMatchObject({ fehlt: 0, ueberzaehlig: 0, abweichend: 0, unlesbar: 0 });
      expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene in ($1, $2)", [D, "lese_" + D])).n).toBe(0);
      expect((await eins("select public.kv_lese_paritaet($1, true) r", [D])).r)   // comme f2-lohn-16 : la forme de lecture suit
        .toMatchObject({ abweichend: 0, form_fehlt: 0, unlesbar: 0 });
      await setze("read_from", { ["kvs:" + D]: "tables" });
      const t = await tuer();
      expect(t[0].quelle).toBe("tabellen");
      expect(JSON.parse(t[0].value)).toEqual(w);
      await setze("read_from", {});
    }
    expect(await zeilen()).toBe(WERT2.length);
    await setze("kv_spiegel", {});
  });

  it("③ registres : serveur = client, fonctions fermées, PAS d'inscription KERN", async () => {
    expect(await eins("select schluessel, praefix, funktion, paritaet from public.kv_spiegel_quellen where domaene = $1", [D]))
      .toEqual({ schluessel: KEY, praefix: false, funktion: "kvs_" + D, paritaet: "kvs_" + D + "_paritaet" });
    expect(await eins("select schluessel, zeilen, tabelle from public.kv_lese_quellen where domaene = $1", [D]))
      .toEqual({ schluessel: KV_LESE_QUELLEN[D].schluessel, zeilen: KV_LESE_QUELLEN[D].zeilen, tabelle: KV_LESE_QUELLEN[D].tabelle });
    expect(KV_SPIEGEL[D]).toEqual({ quelle: "kv:" + KEY, tabelle: TABELLE, migration: MIGRATION });
    // ACTE 15.11 (A.mig ; M4 2v2f) : au 42, E4 20261113433680 INSCRIT azkeinstellungen au KERN (décision transmise par CTRL
    // 14.11 12:37Z), inerte tant que schreib_zeile/lies_zeile.azkeinstellungen sont AUS. « 0 inscription » (choix de d7, train 41)
    // devient « exactement l'inscription d'E4 », 1 pour 1 : la spec du client SOCLE, mot pour mot.
    expect(await q("select muster, spec, los from public.kv_zeilen_domaenen where domaene = $1", [D]))
      .toEqual([{ muster: "^state:azkeinstellungen$", spec: [{ teil: "", pfad: [], form: "liste" }], los: "ZEILE-A" }]);
    for (const f of [`kvs_${D}(text, text, bigint, text)`, `kvs_${D}_paritaet()`]) {
      for (const r of ["anon", "authenticated"])
        expect((await eins("select has_function_privilege($1, $2, 'execute') r", [r, "public." + f])).r, `${f} ${r}`).toBe(false);
    }
  });
});
