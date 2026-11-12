// ============================================================
//  M2.chef-serveur-2 · 12.11.2026 — 57014 de rpc/dokumente_ketten_der_ids SOUS 431340 « ein »
//  (prod 22:33:56Z → 500 à 22:34:04.978Z). Migration 20261112431345 (numéro 431420 par A.mig, …jwlm ; le fichier garde le libellé provisoire 431345 dans son en-tête) :
//  sous read_from["dokumente:ketten_filter_vorher"] = "ein", dokumente_ma_wurzeln(têtes filtrées)
//  est calculé UNE fois au lieu d'une fois par racine. Même interrupteur, aucune clé neuve.
//  ① ÉGALITÉ octet pour octet avec le corps de 431340 (rejoué sous *_alt), interrupteur EIN ET AUS,
//    MA restreintes et non (Anna, Bert), Dispo/bureau, 9 jeux d'ids, e16_01 EIN et AUS, chemin des
//    têtes ET du blob.
//  ② COMPTE D'APPELS de dokumente_ma_wurzeln sous EIN : N racines → 1 (0 sans racine). Sans la
//    migration : ② ROUGE.
//  ③ COÛT à la taille de la prod (638 fiches riches, ~6 Mo), EIN, 8 racines : chemin des têtes, le
//    nouveau corps coûte moins de la moitié de 431340 (mesuré 149 → 27 et 111 → 26 ms) ; chemin du
//    blob (secours) : seulement « moins cher » (mesuré 199 → 104 et 178 → 130 ms, plancher du parse 52).
//    Sans la migration : ② et ③ (têtes) ROUGES.
//  Repris de m2/ketten-einmal-1112 @83c1d65613 (même banc, écrit contre 171000).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, MA2, BUERO, median } from "../lot-f-lesen-1111/_welt.js";
import { altFunktion } from "../perf-0311/_dok-schreiben.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
const SCHALTER = "dokumente:ketten_filter_vorher";
const schalter = (w) => W.q(w == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  w == null ? [SCHALTER] : [SCHALTER, w]);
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
  await db.exec(altFunktion("20261112431340_m2_dokumente_ketten_filter_vorher.sql", "dokumente_ketten_der_ids", "dokumente_ketten_der_ids_alt"));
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

describe("dokumente_ketten_der_ids · sous ketten_filter_vorher EIN, dokumente_ma_wurzeln UNE fois (431420)", () => {
  it("① ÉGALITÉ octet pour octet avec l'ancien corps, sur toute la matrice, chemin des têtes et du blob", async () => {
    const [st] = await W.q(`select public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
        (select count(*)::int from public.dokumente_kopf_zeile k where k.key = $1) nk,
        exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) zst
      from public.app_state a where a.key = $1`, [K]);
    expect([st.kopf != null, st.nk, st.zst]).toEqual([true, 638, true]);   // le chemin des TÊTES, comme en prod
    const vu = {};
    for (const weg of ["koepfe", "blob"]) {
      if (weg === "blob") await stand.zeilen(true);
      for (const sch of ["ein", null])
      for (const e16 of [true, false]) {
        await schalter(sch);
        await W.schalte(e16);
        for (const [wer, sub] of [["anna", MA], ["bert", MA2], ["buero", BUERO]])
          for (const [n, ids] of Object.entries(IDSETS)) {
            const alt = await roh(sub, "dokumente_ketten_der_ids_alt", ids);
            const neu = await roh(sub, "dokumente_ketten_der_ids", ids);
            expect(neu, `${weg}/${sch || "aus"}/e16_01=${e16}/${wer}/${n}`).toBe(alt);
            const j = JSON.parse(alt); vu[`${weg}/${sch || "aus"}/${e16}/${wer}/${n}`] = j && j.liste ? j.liste.length : String(alt).slice(0, 16);
          }
      }
      if (weg === "blob") await stand.zeilen(true);
    }
    await W.schalte(false); await schalter(null);
    notiz("EGALITE " + JSON.stringify(vu));
    for (const sch of ["ein", "aus"]) {
      expect(vu[`koepfe/${sch}/true/anna/anna`]).toBeGreaterThan(0);
      expect(vu[`koepfe/${sch}/true/bert/bert`]).toBeGreaterThan(0);
      expect(vu[`koepfe/${sch}/true/anna/fremd`]).toBe(0);
      expect(vu[`koepfe/${sch}/true/buero/fremd`]).toBeGreaterThan(0);
      expect(vu[`blob/${sch}/true/anna/anna`]).toBe(vu[`koepfe/${sch}/true/anna/anna`]);
    }
  }, 900000);

  it("② compte d'appels de dokumente_ma_wurzeln sous EIN : N racines → 1 (0 sans racine), chemin des têtes et du blob", async () => {
    await W.schalte(true); await schalter("ein");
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
    await W.schalte(false); await schalter(null);
    notiz("APPELS " + JSON.stringify(out));
    expect(out.koepfe.alt8).toBeGreaterThan(1);   // 431340 : une fois par racine
    expect(out.blob.alt8).toBeGreaterThan(1);
    expect(out.koepfe.neu8).toBe(1);
    expect(out.koepfe.neu0).toBe(0);
    expect(out.blob.neu8).toBe(1);
    expect(out.blob.neu0).toBe(0);
  }, 600000);

  it("③ COÛT à la taille de la prod, EIN : 8 racines : têtes < moitié de 431340, blob < 431340", async () => {
    await W.schalte(true); await schalter("ein");
    const ids = IDSETS.anna.concat(IDSETS.bert);
    const m = {};
    for (const weg of ["koepfe", "blob"]) {
      if (weg === "blob") await stand.zeilen(true);
      m[weg] = { alt: await median(() => roh(MA, "dokumente_ketten_der_ids_alt", ids), 3),
                 neu: await median(() => roh(MA, "dokumente_ketten_der_ids", ids), 3),
                 // plancher : aucune racine → ni l'ancien ni le nouveau n'appellent dokumente_ma_wurzeln (lecture + parse seuls)
                 sol: await median(() => roh(MA, "dokumente_ketten_der_ids_alt", ["zz"]), 3) };
      if (weg === "blob") await stand.zeilen(true);
    }
    await W.schalte(false); await schalter(null);
    const [lg] = await W.q("select octet_length(value) l from public.app_state where key = $1", [K]);
    notiz("COUT " + JSON.stringify({ ko: Math.round(lg.l / 1024), m }));
    expect(m.koepfe.neu).toBeLessThan(m.koepfe.alt / 2);
    // chemin du blob (secours, pas celui de la prod) : le parse des ~6 Mo et l'agrégat final sont communs
    // aux deux corps. Mesuré 199 → 104 et 178 → 130 ms (sol 52) : le gain ne tient PAS « moins de la
    // moitié » de façon stable ; on n'exige que la baisse. Le « une fois » y est prouvé par ② (6 → 1).
    expect(m.blob.neu).toBeLessThan(m.blob.alt);
  }, 600000);
});
