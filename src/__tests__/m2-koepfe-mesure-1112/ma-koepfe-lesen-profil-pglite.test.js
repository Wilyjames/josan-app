// ============================================================
//  M2.fautes-serveur · 12.11.2026 — MESURE de rpc/dokumente_ma_koepfe_lesen (prod : 1267 appels,
//  moyenne 339 ms, max 1937 ms). Aucun correctif : un PROFIL du coût, à la taille de la prod
//  (638 têtes, ~6 Mo, 19 semaines), par session (MA restreinte, MA non restreinte, bureau), et
//  sa sensibilité (éléments umlauf + unterschriften par tête ; nombre de semaines). Les chiffres
//  vont dans M2_NOTIZ ; le banc n'épingle que des faits de structure. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, MA2, BUERO, median } from "../lot-f-lesen-1111/_welt.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
let W;
const umlauf = (i, n) => Array.from({ length: n }, (_, j) => ({ art: "app_gesendet", am: "2026-10-31T10:00:00.000Z",
  von: "Person " + ((i + j) % 300), version: 1, an: ["x-" + ((i * 3 + j) % 300)] }));
const unterschriften = (i, n) => Array.from({ length: n }, (_, j) => ({ maId: "x-" + ((i + j * 7) % 300), name: "Person " + ((i + j * 7) % 300), am: "2026-10-02T10:00:00Z" }));
const liste = (u, s) => Array.from({ length: 638 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), version: 1 + (i % 3),
  baustelle: `KW${30 + (i % 19)}|${7 + (i % 24)}`, zeitraum: { tage: [i % 7] },
  umlauf: umlauf(i, u), unterschriften: unterschriften(i, s), felder: { notiz: "Inhalt ".repeat(1100) } }));
async function dokumente(u, s) {
  await W.setzen(K, liste(u, s));
  await W.q("select public.kv_spiegel_angleichen('dokumente', true)");
  await W.q("select public.kv_zeilen_rueckfuellen('dokumente', true)");
}
async function wochen(n) {
  await W.q("delete from public.app_state where key like 'plan:week:%'");
  for (let i = 0; i < n; i++) {
    const namen = [...(i === 1 ? [["Anna Muster", "m-1"]] : []), ...Array.from({ length: 30 }, (_, j) => ["Person " + ((i * 7 + j) % 300), "x-" + ((i * 7 + j) % 300)])];
    await W.setzen("plan:week:KW" + (30 + i), woche(30 + i, "2026-07-" + String(20 + (i % 9)).padStart(2, "0"), namen));
  }
}
/** Une requête dans le contexte d'une session (claims), sous le rôle propriétaire (les fonctions internes ne sont pas à authenticated). */
async function inSitzung(sub, fn) {
  await W.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  try { return await fn(); } finally { await W.db.query("select set_config('request.jwt.claims', '', false)"); }
}
const ms = async (sql, p, n = 3) => Math.round(await median(() => W.q(sql, p), n));
const KOEPFE = "(select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) from public.dokumente_kopf_zeile k where k.key = 'state:dokumente')";

beforeAll(async () => {
  W = await welt();
  await W.q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await W.q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await W.setzen("stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] });
  await wochen(19);
  await dokumente(6, 4);
  await W.schalte(true);
}, 600000);
afterAll(async () => { if (W) await W.db.close(); });

describe("dokumente_ma_koepfe_lesen · profil du coût (mesure, sans correctif)", () => {
  it("① par session, et la décomposition pour la MA restreinte (638 têtes, 19 semaines, 10 éléments par tête)", async () => {
    const [st] = await W.q(`select public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
        (select count(*)::int from public.dokumente_kopf_zeile k where k.key = $1) nk,
        (select sum(octet_length(k.kopf::text))::int from public.dokumente_kopf_zeile k where k.key = $1) kopf_octets,
        octet_length(a.value) l from public.app_state a where a.key = $1`, [K]);
    expect([st.kopf != null, st.nk]).toEqual([true, 638]);   // le chemin des têtes, comme en prod
    const out = { ko: Math.round(st.l / 1024), koepfe_ko: Math.round(st.kopf_octets / 1024) };
    for (const [wer, sub] of [["ma_restreinte", MA], ["ma_autre", MA2], ["buero", BUERO]])
      out[wer + "_ms"] = Math.round(await median(() => W.rpc(sub, "dokumente_ma_koepfe_lesen"), 5));
    await W.schalte(false);
    out.ma_e16_aus_ms = Math.round(await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 5));
    await W.schalte(true);
    const r = await W.rpc(MA, "dokumente_ma_koepfe_lesen");
    out.ma_n = r && r.j ? r.j.liste.length : String(r && r.fehler);
    await inSitzung(MA, async () => {
      out.t_eingeschraenkt = await ms("select public.dokumente_ma_eingeschraenkt()");
      out.t_akte = await ms("select * from public.app_state_ma_akte()");
      out.t_koepfe_agg = await ms(`select jsonb_array_length(${KOEPFE})`);
      out.t_kaesten = await ms("select count(*) from public.dokumente_ma_kaesten(false)");
      out.t_wurzeln = await ms(`select public.dokumente_ma_wurzeln(${KOEPFE}, false)`);
      out.t_beteiligt = await ms("select count(*) from public.dokumente_kopf_zeile k, public.app_state_ma_akte() a where k.key = $1 and public.dokumente_ma_beteiligt(k.kopf, a.ma_id, a.ma_name)", [K]);
      out.t_namensschluessel_seuls = await ms(`select count(*) from public.dokumente_kopf_zeile k,
          lateral jsonb_array_elements(coalesce(k.kopf -> 'umlauf', '[]') || coalesce(k.kopf -> 'unterschriften', '[]')) e
         where k.key = $1 and public.app_state_ma_namensschluessel(coalesce(e ->> 'von', e ->> 'name')) = 'anna muster'`, [K]);
      out.n_elements = (await W.q(`select count(*)::int n from public.dokumente_kopf_zeile k,
          lateral jsonb_array_elements(coalesce(k.kopf -> 'umlauf', '[]') || coalesce(k.kopf -> 'unterschriften', '[]')) e where k.key = $1`, [K]))[0].n;
      out.t_wahl_agg = await ms("select jsonb_agg(k.wahl order by k.pos) from public.dokumente_kopf_zeile k where k.key = $1", [K]);
      out.t_seit_marke = await ms("select public.dokumente_ma_koepfe_seit(null)");
    });
    notiz("PROFIL " + JSON.stringify(out));
    expect(out.buero_ms).toBeLessThan(out.ma_restreinte_ms);   // le bureau n'entre pas (null)
  }, 600000);

  it("② sensibilité : éléments par tête (0, 10, 30) et semaines (19, 50)", async () => {
    const out = {};
    for (const [u, s] of [[0, 0], [6, 4], [20, 10]]) {
      await dokumente(u, s);
      out[`elements_${u + s}_ms`] = Math.round(await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 3));
    }
    for (const n of [19, 50]) {
      await wochen(n);
      out[`wochen_${n}_ms`] = Math.round(await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 3));
    }
    notiz("SENSIBILITE " + JSON.stringify(out));
    expect(out.elements_30_ms).toBeGreaterThan(out.elements_0_ms);
  }, 900000);
});
