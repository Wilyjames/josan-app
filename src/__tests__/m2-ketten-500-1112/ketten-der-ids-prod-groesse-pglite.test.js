// ============================================================
//  M2.fautes-serveur · 12.11.2026 — 57014 de rpc/dokumente_ketten_der_ids À LA TAILLE DE LA PROD.
//  Prod (lecture M2 16:40Z) : state:dokumente 6,4 Mo, 638 têtes, tous les « stands » à la version ;
//  pg_stat_statements : moyenne 2570 ms, max 7954 ms (le timeout est à 8 s).
//  Ce banc MESURE le chemin et le coût d'un appel MA (e16_01 EIN et AUS), et DÉCOMPOSE le temps.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, BUERO, median } from "../lot-f-lesen-1111/_welt.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
let W;

beforeAll(async () => {
  W = await welt();
  const { q, setzen } = W;
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await setzen("stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] });
  for (let i = 0; i < 19; i++) {
    const namen = [["Anna Muster", "m-1"], ...Array.from({ length: 30 }, (_, j) => ["Person " + ((i * 7 + j) % 300), "x-" + ((i * 7 + j) % 300)])];
    await setzen("plan:week:KW" + (30 + i), woche(30 + i, "2026-07-20", namen));
  }
  const liste = Array.from({ length: 638 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), baustelle: `KW${30 + (i % 19)}|${i % 31}`,
    zeitraum: { tage: [i % 7] }, felder: { notiz: "Inhalt ".repeat(1200) } }));
  await setzen(K, liste);
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("select public.kv_zeilen_rueckfuellen('dokumente', true)");
}, 600000);
afterAll(async () => { if (W) await W.db.close(); });

describe("ketten_der_ids à la taille de la prod : le chemin et le coût d'un appel MA", () => {
  it("mesure (e16_01 AUS puis EIN) et décompose", async () => {
    const { q, rpc, schalte, als } = W;
    const [st] = await q(`select octet_length(a.value) l, a.version,
        (select n from public.dokumente_kopf_stand s where s.key = $1 and s.version = a.version and s.je_fiche and s.gueltig and s.eindeutig is true) kopf_n,
        exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) zeilen
      from public.app_state a where a.key = $1`, [K]);
    const ids = ["f-3", "f-4", "f-100"];
    const out = { ko: Math.round(st.l / 1024), kopf_n: st.kopf_n, zeilen: st.zeilen };
    for (const an of [false, true]) {
      await schalte(an);
      const tag = an ? "EIN" : "AUS";
      out[tag + "_ma_ms"] = Math.round(await median(() => rpc(MA, "dokumente_ketten_der_ids", [ids], ["text[]"]), 5));
      out[tag + "_buero_ms"] = Math.round(await median(() => rpc(BUERO, "dokumente_ketten_der_ids", [ids], ["text[]"]), 5));
      out[tag + "_ma_koepfe_ms"] = Math.round(await median(() => rpc(MA, "dokumente_ma_koepfe_lesen"), 5));
      const r = await rpc(MA, "dokumente_ketten_der_ids", [ids], ["text[]"]);
      out[tag + "_ma_n"] = r && r.j ? (r.j.liste || []).length : String(r && (r.fehler || r));
      // décomposition, dans la session MA
      await W.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA, role: "authenticated" })]);
      try {
        const t = async (k, sql, p) => { try { out[tag + "_" + k] = Math.round(await median(() => q(sql, p), 3)); } catch (e) { out[tag + "_" + k] = "ERR " + e.code; } };
        await t("lesbar", "select public.app_state_lesbar($1)", [K]);
        await t("eingeschraenkt", "select public.dokumente_ma_eingeschraenkt()");
        await t("kaesten", "select count(*) from public.dokumente_ma_kaesten(false)");
        await t("wurzeln_koepfe", "select public.dokumente_ma_wurzeln((select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) from public.dokumente_kopf_zeile k where k.key = $1), false)", [K]);
        await t("zeilen_intern", "select public.dokumente_ketten_zeilen_intern(array['f-3','f-99'])");
        await t("blob_parse", "select jsonb_array_length(value::jsonb) from public.app_state where key = $1", [K]);
        await t("beteiligt_alle", "select count(*) from public.dokumente_kopf_zeile k, public.app_state_ma_akte() a where k.key = $1 and public.dokumente_ma_beteiligt(k.kopf, a.ma_id, a.ma_name)", [K]);
        await t("akte", "select * from public.app_state_ma_akte()");
      } finally { await W.db.query("select set_config('request.jwt.claims', '', false)"); }
    }
    notiz("PROD-GROESSE " + JSON.stringify(out));
    expect(out.kopf_n).not.toBeNull();
  }, 600000);
});
