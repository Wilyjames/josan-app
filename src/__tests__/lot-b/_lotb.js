// ============================================================
//  LOT B 03.11.2026 « Dokumente tout en lignes » — gemeinsames Werkzeug der
//  Bänke lot-b (PGlite, alle Migrationen ; « vorher » = ohne die Dateien des
//  Loses). Baut auf perf-0311/_dok-schreiben.js auf. ERFUNDENE DATEN.
// ============================================================
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, spielenOhne, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { DISPO, q, altFunktion } from "../perf-0311/_dok-schreiben.js";

export const LOS_B = ["20261103171000_lotb_dokumente_kopf_je_fiche.sql", "20261103171100_lotb_dokumente_blob_nachzug.sql",
  "20261103171200_lotb_dokumente_lies_zeile_ein.sql", "20261103171300_lotb_dokumente_blob_nachzug_ein.sql"];
// LOT B2 03.11.2026 : die Köpfe seit einem Zug — baut auf 171000 auf (wird ohne die Lot-B-Dateien nicht gespielt)
export const LOS_B2 = "20261103171500_lotb_koepfe_delta.sql";
// 12.11.2026 (M2.fautes-serveur, 57014 ketten_der_ids) : 431340 redéfinit dokumente_ketten_der_ids sur le corps de 171000 (dokumente_kopf_je_fiche) : sans le lot B, elle n'est pas jouée non plus
// 12.11.2026 (M2.chef-serveur-2) : 431420 (ex-431345) redéfinit à son tour dokumente_ketten_der_ids sur le même corps : même règle
// 12.11.2026 (M2.fautes-serveur, P1 koepfe) : 431380 (→ 432390, A.mig 13.11) pose une colonne générée sur dokumente_kopf_zeile (lot B) ; 13.11 (M3.team37) : sa lecture, v2 432400, redéfinit dokumente_ma_koepfe_lesen / ketten_der_ids sur les corps du lot B
export const NACH_B = [LOS_B2, "20261112431340_m2_dokumente_ketten_filter_vorher.sql", "20261112431420_m2_dokumente_ketten_einmal_vorher.sql", "20261113432390_m2_dokumente_kopf_beteiligt_spalte.sql", "20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql"];
export const DISPO2 = "00000000-0000-4000-8000-0000000d0b02";
export const DISPO3 = "00000000-0000-4000-8000-0000000d0b03";

/** Eine Welt ; `ohne` = Dateien, die nicht gespielt werden. */
export async function weltB({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const ohneB2 = ohne.length > 0 && LOS_B.some((f) => ohne.includes(f));
  for (const f of migrationsListe()) if (!ohne.includes(f) && !(ohneB2 && NACH_B.includes(f))) await (ohne.length ? spielenOhne : spielen)(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [id, n] of [[DISPO, "dispo"], [DISPO2, "dispo2"], [DISPO3, "dispo3"]]) {
    await db.query(`insert into auth.users (id, email) values ($1, '${n}@d0311.test')`, [id]);
    await db.query(`insert into public.profiles (id, email, role, drole) values ($1, '${n}@d0311.test', 'disposition', 'master')`, [id]);
  }
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  return db;
}

export async function als(db, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** Die Leser so, wie die älteren Migrationen sie schrieben (unter *_alt). */
export async function alteLeser(db) {
  const L = [
    ["20261029160620_r34_dokumente_ma_lesen.sql", "dokumente_wahlkoepfe_lesen", "dokumente_wahlkoepfe_lesen_alt", "()"],
    ["20261029160620_r34_dokumente_ma_lesen.sql", "dokumente_ketten_lesen", "dokumente_ketten_lesen_alt", "(text[])"],
    ["20261101566000_r3638_dokumente_ma_lesen.sql", "dokumente_ketten_der_ids", "dokumente_ketten_der_ids_alt", "(text[])"],
    ["20261101566000_r3638_dokumente_ma_lesen.sql", "dokumente_ma_koepfe_lesen", "dokumente_ma_koepfe_lesen_alt", "()"],
  ];
  for (const [f, n, neu, sig] of L) {
    await db.exec(altFunktion(f, n, neu));
    await db.exec(`grant execute on function public.${neu}${sig} to authenticated`);
  }
}

export const wal = async (db) => (await q(db, "select pg_current_wal_insert_lsn() l"))[0].l;
export const walDiff = async (db, a) => Number((await q(db, "select pg_wal_lsn_diff(pg_current_wal_insert_lsn(), $1) d", [a]))[0].d);
export const ohneUhr = (r) => JSON.parse(JSON.stringify(r, (k, v) => (k === "am" ? undefined : v)));
