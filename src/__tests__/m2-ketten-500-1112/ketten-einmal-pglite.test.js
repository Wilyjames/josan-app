// ============================================================
//  M2.fautes-serveur · 12.11.2026 — 57014 de rpc/dokumente_ketten_der_ids : le correctif MINIMAL
//  (migration 20261112431340, numéro à confirmer par A.mig) : dokumente_ma_wurzeln calculé UNE fois
//  au lieu d'une fois par racine demandée. Pas d'interrupteur : rien ne change, sauf le coût.
//  ① ÉGALITÉ octet pour octet avec l'ancien corps (20261103171000, rejoué sous *_alt), sur plusieurs
//    MA (restreints et non), le bureau, 8 jeux d'ids, e16_01 EIN et AUS, chemin des têtes ET du blob.
//  ② COMPTE D'APPELS de dokumente_ma_wurzeln (pg_stat_xact_user_functions) : N racines → 1 (et 0
//    sans racine). Sans la migration : N → ② ROUGE.
//  ③ COÛT à la taille de la prod (638 fiches riches, ~6 Mo) : 8 racines demandées, le nouveau corps
//    coûte moins de la moitié de l'ancien. Sans la migration : ③ ROUGE.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, MA2, BUERO, median } from "../lot-f-lesen-1111/_welt.js";
import { altFunktion } from "../perf-0311/_dok-schreiben.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
let W;
const umlauf = (i) => Array.from({ length: 6 }, (_, j) => ({ art: "app_gesendet", am: "2026-10-31T10:00:00.000Z",
  von: "Person " + ((i + j) % 300), version: 1, an: ["x-" + ((i * 3 + j) % 300)] }));
const unterschriften = (i) => Array.from({ length: 4 }, (_, j) => ({ maId: "x-" + ((i + j * 7) % 300), name: "Person " + ((i + j * 7) % 300), am: "2026-10-02T10:00:00Z" }));
function liste() {
  const l = Array.from({ length: 638 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), version: 1 + (i % 3),
    baustelle: `KW${30 + (i % 19)}|${7 + (i % 24)}`, zeitraum: { tage: [i % 7] },
    umlauf: umlauf(i), unterschriften: unterschriften(i), felder: { notiz: "Inhalt ".repeat(1100) } }));
  l[10] = { ...l[10], baustelle: "KW31|0" };                                                         // Anna : cellule de planning
  l[20] = { ...l[20], baustelle: "", zeitraum: { von: "2026-07-27", bis: "2026-08-02" } };            // période
  l[30] = { ...l[30], umlauf: [...l[30].umlauf, { art: "app_gesendet", von: "Frida", an: ["m-1"] }] }; // umlauf
  l[40] = { ...l[40], unterschriften: [{ maId: "m-1", name: "Anna Muster" }] };                      // unterschrift
  l[50] = { ...l[50], sammelverantwortlicher: { name: "anna  MUSTER" } };                            // sammelverantwortlicher
  l[60] = { ...l[60], unterschriften: [{ maId: "m-2", name: "Bert Beispiel" }] };                    // Bert
  l[61] = { ...l[61], baustelle: "KW35|0" };                                                         // Bert : cellule
  return l;
}
const IDSETS = { leer: [], null: null, unbekannt: ["zz", "f-9999"], anna: ["f-10", "f-20", "f-30", "f-40", "f-50"],
  versionen: ["f-11", "f-31", "f-41", "f-52"], bert: ["f-60", "f-61", "f-62"], fremd: ["f-3", "f-4", "f-100", "f-637"],
  gemischt: ["f-10", "f-3", "zz", "f-51", "f-60"], viele: Array.from({ length: 80 }, (_, i) => "f-" + (i * 7)) };
const roh = async (sub, fn, ids) => { const r = await W.rpc(sub, fn, [ids], ["text[]"]); return r && r.t != null ? r.t : JSON.stringify(r); };
const stand = { zeilen: async (umkehren) => { if (umkehren) await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]); } };

beforeAll(async () => {
  W = await welt();
  const { q, setzen, db } = W;
  await db.exec(altFunktion("20261103171000_lotb_dokumente_kopf_je_fiche.sql", "dokumente_ketten_der_ids", "dokumente_ketten_der_ids_alt"));
  await db.exec("grant execute on function public.dokumente_ketten_der_ids_alt(text[]) to authenticated");
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await setzen("stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] });
  for (let i = 0; i < 19; i++) {
    const namen = [...(i === 1 ? [["Anna Muster", "m-1"]] : []), ...(i === 5 ? [["Bert Beispiel", "m-2"]] : []),
      ...Array.from({ length: 30 }, (_, j) => ["Person " + ((i * 7 + j) % 300), "x-" + ((i * 7 + j) % 300)])];
    await setzen("plan:week:KW" + (30 + i), woche(30 + i, "2026-07-" + String(20 + (i % 9)).padStart(2, "0"), namen));
  }
  await setzen(K, liste());
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("select public.kv_zeilen_rueckfuellen('dokumente', true)");
}, 600000);
afterAll(async () => { if (W) await W.db.close(); });

describe("dokumente_ketten_der_ids · dokumente_ma_wurzeln UNE fois (correctif minimal, sans interrupteur)", () => {
  it("① ÉGALITÉ octet pour octet avec l'ancien corps, sur toute la matrice, chemin des têtes et du blob", async () => {
    const [st] = await W.q(`select public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
        (select count(*)::int from public.dokumente_kopf_zeile k where k.key = $1) nk,
        exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) zst
      from public.app_state a where a.key = $1`, [K]);
    expect([st.kopf != null, st.nk, st.zst]).toEqual([true, 638, true]);   // le chemin des TÊTES, comme en prod
    const vu = {};
    for (const weg of ["koepfe", "blob"]) {
      if (weg === "blob") await stand.zeilen(true);
      for (const e16 of [true, false]) {
        await W.schalte(e16);
        for (const [wer, sub] of [["anna", MA], ["bert", MA2], ["buero", BUERO]])
          for (const [n, ids] of Object.entries(IDSETS)) {
            const alt = await roh(sub, "dokumente_ketten_der_ids_alt", ids);
            const neu = await roh(sub, "dokumente_ketten_der_ids", ids);
            expect(neu, `${weg}/e16_01=${e16}/${wer}/${n}`).toBe(alt);
            const j = JSON.parse(alt); vu[`${weg}/${e16}/${wer}/${n}`] = j && j.liste ? j.liste.length : String(alt).slice(0, 16);
          }
      }
      if (weg === "blob") await stand.zeilen(true);
    }
    await W.schalte(false);
    notiz("EGALITE " + JSON.stringify(vu));
    expect(vu["koepfe/true/anna/anna"]).toBeGreaterThan(0);
    expect(vu["koepfe/true/bert/bert"]).toBeGreaterThan(0);
    expect(vu["koepfe/true/anna/fremd"]).toBe(0);
    expect(vu["blob/true/anna/anna"]).toBe(vu["koepfe/true/anna/anna"]);
  }, 900000);

  it("② compte d'appels de dokumente_ma_wurzeln : N racines → 1 (0 sans racine), chemin des têtes et du blob", async () => {
    await W.schalte(true);
    // une enveloppe de banc compte les appels (compteur de session), puis l'original est rendu
    await W.db.exec(`alter function public.dokumente_ma_wurzeln(jsonb, boolean) rename to dokumente_ma_wurzeln_orig;
      create function public.dokumente_ma_wurzeln(p_liste jsonb, p_demo boolean) returns text[] language plpgsql stable security definer
        set search_path = public, pg_temp as $z$ begin
          perform set_config('m2.zaehler', (coalesce(nullif(current_setting('m2.zaehler', true), ''), '0')::int + 1)::text, false);
          return public.dokumente_ma_wurzeln_orig(p_liste, p_demo); end $z$;`);
    const zaehlen = async (fn, ids) => {
      await W.db.query("select set_config('m2.zaehler', '0', false)");
      await W.rpc(MA, fn, [ids], ["text[]"]);
      return Number((await W.q("select current_setting('m2.zaehler', true) n"))[0].n);
    };
    const out = {};
    for (const weg of ["koepfe", "blob"]) {
      if (weg === "blob") await stand.zeilen(true);
      out[weg] = { alt8: await zaehlen("dokumente_ketten_der_ids_alt", IDSETS.anna.concat(IDSETS.bert)), neu8: await zaehlen("dokumente_ketten_der_ids", IDSETS.anna.concat(IDSETS.bert)),
        neu0: await zaehlen("dokumente_ketten_der_ids", ["zz"]) };
      if (weg === "blob") await stand.zeilen(true);
    }
    await W.db.exec(`drop function public.dokumente_ma_wurzeln(jsonb, boolean);
      alter function public.dokumente_ma_wurzeln_orig(jsonb, boolean) rename to dokumente_ma_wurzeln;`);
    await W.schalte(false);
    notiz("APPELS " + JSON.stringify(out));
    expect(out.koepfe.alt8).toBeGreaterThan(1);   // l'ancien corps : une fois par racine
    expect(out.koepfe.neu8).toBe(1);
    expect(out.koepfe.neu0).toBe(0);
    expect(out.blob.neu8).toBe(1);
    expect(out.blob.neu0).toBe(0);
  }, 600000);

  it("③ COÛT à la taille de la prod : 8 racines demandées, le nouveau corps coûte moins de la moitié de l'ancien", async () => {
    await W.schalte(true);
    const ids = IDSETS.anna.concat(IDSETS.bert);
    const alt = await median(() => roh(MA, "dokumente_ketten_der_ids_alt", ids), 3);
    const neu = await median(() => roh(MA, "dokumente_ketten_der_ids", ids), 3);
    await W.schalte(false);
    const [lg] = await W.q("select octet_length(value) l from public.app_state where key = $1", [K]);
    notiz("COUT " + JSON.stringify({ ko: Math.round(lg.l / 1024), alt_ms: Math.round(alt), neu_ms: Math.round(neu) }));
    expect(neu).toBeLessThan(alt / 2);
  }, 600000);
});
