// ============================================================
//  M2.fautes-serveur · 12.11.2026 — P2 de la mesure koepfe : dokumente_ma_koepfe_lesen lit les têtes
//  dans dokumente_kopf_zeile au lieu de l'agrégat jsonb. Migration 20261112431370 (numéro à confirmer
//  par A.mig), interrupteur read_from["dokumente:ma_koepfe_direkt"] = "ein" (AUS par défaut).
//  ① ÉGALITÉ octet pour octet EIN = AUS : dokumente_ma_koepfe_lesen ET dokumente_ma_koepfe_seit(null),
//    MA (Anna, avec des chaînes par cellule, période, umlauf, unterschrift, sammelverantwortlicher),
//    MA2 (Bert), bureau ; e16_01 EIN et AUS ; et la variante seule contre dokumente_ma_wurzeln(agrégat)
//    sur la session de chacun.
//  ② COÛT (638 têtes riches) : MESURÉ SEULEMENT (M2_NOTIZ) — 3 courses : 98→95, 97→95, 126→94 ms.
//    Le gain est de 3 à 6 % : trop petit pour un seuil stable ; aucun seuil n'est posé.
//    → P2 N'EST PAS PROPOSÉ au montage (voir RENDU) ; cette branche reste pour la trace.
//  ③ AUS (absent, « an », « true », « EIN ») : l'interrupteur est lu faux, la réponse est celle d'AUS.
//  Sans la migration : ① ③ ROUGES (fonctions absentes). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, MA2, BUERO, median } from "../lot-f-lesen-1111/_welt.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
const SCHALTER = "dokumente:ma_koepfe_direkt";
let W;
const umlauf = (i) => Array.from({ length: 6 }, (_, j) => ({ art: "app_gesendet", am: "2026-10-31T10:00:00.000Z",
  von: "Person " + ((i + j) % 300), version: 1, an: ["x-" + ((i * 3 + j) % 300)] }));
const unterschriften = (i) => Array.from({ length: 4 }, (_, j) => ({ maId: "x-" + ((i + j * 7) % 300), name: "Person " + ((i + j * 7) % 300), am: "2026-10-02T10:00:00Z" }));
function liste() {
  const l = Array.from({ length: 638 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), version: 1 + (i % 3),
    baustelle: `KW${30 + (i % 19)}|${1 + (i % 24)}`, zeitraum: { tage: [i % 7] },
    umlauf: umlauf(i), unterschriften: unterschriften(i), felder: { notiz: "Inhalt ".repeat(1100) } }));
  l[10] = { ...l[10], baustelle: "KW31|0" };                                                         // Anna : cellule
  l[20] = { ...l[20], baustelle: "", zeitraum: { von: "2026-07-27", bis: "2026-08-02" } };            // période
  l[30] = { ...l[30], umlauf: [...l[30].umlauf, { art: "app_gesendet", von: "Frida", an: ["m-1"] }] }; // umlauf
  l[40] = { ...l[40], unterschriften: [{ maId: "m-1", name: "Anna Muster" }] };                      // unterschrift
  l[50] = { ...l[50], sammelverantwortlicher: { name: "anna  MUSTER" } };                            // sammelverantwortlicher (nom)
  l[60] = { ...l[60], unterschriften: [{ maId: "m-2", name: "Bert Beispiel" }] };                    // Bert
  return l;
}
const schalter = (w) => W.q(w == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  w == null ? [SCHALTER] : [SCHALTER, w]);
const roh = async (sub, fn, args = [], typen = []) => { const r = await W.rpc(sub, fn, args, typen); return r && r.t != null ? r.t : JSON.stringify(r); };
async function inSitzung(sub, fn) {
  await W.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  try { return await fn(); } finally { await W.db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  W = await welt();
  await W.q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await W.q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await W.setzen("stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] });
  for (let i = 0; i < 19; i++) {
    const namen = [...(i === 1 ? [["Anna Muster", "m-1"]] : []), ...(i === 5 ? [["Bert Beispiel", "m-2"]] : []),
      ...Array.from({ length: 30 }, (_, j) => ["Person " + ((i * 7 + j) % 300), "x-" + ((i * 7 + j) % 300)])];
    await W.setzen("plan:week:KW" + (30 + i), woche(30 + i, "2026-07-" + String(20 + (i % 9)).padStart(2, "0"), namen));
  }
  await W.setzen(K, liste());
  await W.q("select public.kv_spiegel_angleichen('dokumente', true)");
  await W.q("select public.kv_zeilen_rueckfuellen('dokumente', true)");
}, 600000);
afterAll(async () => { if (W) await W.db.close(); });

describe("dokumente_ma_koepfe_lesen · les têtes lues dans la table (interrupteur dokumente:ma_koepfe_direkt)", () => {
  it("① ÉGALITÉ octet pour octet EIN = AUS (koepfe_lesen, koepfe_seit, et la variante seule)", async () => {
    const [st] = await W.q(`select public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
        (select count(*)::int from public.dokumente_kopf_zeile k where k.key = $1) nk from public.app_state a where a.key = $1`, [K]);
    expect([st.kopf != null, st.nk]).toEqual([true, 638]);   // le chemin des têtes, comme en prod
    const vu = {};
    for (const e16 of [true, false]) {
      await W.schalte(e16);
      for (const [wer, sub] of [["anna", MA], ["bert", MA2], ["buero", BUERO]]) {
        await schalter(null);
        const aus = [await roh(sub, "dokumente_ma_koepfe_lesen"), JSON.stringify(JSON.parse(await roh(sub, "dokumente_ma_koepfe_seit", [null], ["text"])))];
        await schalter("ein");
        const ein = [await roh(sub, "dokumente_ma_koepfe_lesen"), JSON.stringify(JSON.parse(await roh(sub, "dokumente_ma_koepfe_seit", [null], ["text"])))];
        expect(ein, `e16_01=${e16}/${wer}`).toEqual(aus);
        const j = JSON.parse(aus[0]); vu[`${e16}/${wer}`] = j && j.liste ? j.liste.length : String(aus[0]);
        // la variante seule, dans la session de chacun : la même liste de racines que dokumente_ma_wurzeln(agrégat)
        await inSitzung(sub, async () => {
          const [r] = await W.q(`select public.dokumente_ma_wurzeln((select coalesce(jsonb_agg(k.kopf order by k.pos), '[]'::jsonb) from public.dokumente_kopf_zeile k where k.key = $1), false)::text a,
              public.dokumente_ma_wurzeln_kopfzeilen($1, false)::text b`, [K]);
          expect(r.b, `wurzeln e16_01=${e16}/${wer}`).toBe(r.a);
        });
      }
    }
    await schalter(null); await W.schalte(false);
    notiz("EGALITE " + JSON.stringify(vu));
    expect(vu["true/anna"]).toBeGreaterThan(0);
    expect(vu["true/bert"]).toBeGreaterThan(0);
  }, 600000);

  it("② COÛT (638 têtes riches) : mesuré, sans seuil (gain de 3 à 6 %)", async () => {
    await W.schalte(true);
    await schalter(null); const aus = await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 9);
    await schalter("ein"); const ein = await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 9);
    await schalter(null); await W.schalte(false);
    notiz("COUT " + JSON.stringify({ aus_ms: Math.round(aus), ein_ms: Math.round(ein) }));
    expect(ein).toBeGreaterThan(0);   // mesure seulement : voir l'en-tête
  }, 600000);

  it("③ AUS (absent, « an », « true », « EIN ») : l'interrupteur est lu faux, la réponse est celle d'AUS", async () => {
    await W.schalte(true);
    await schalter(null); const ref = await roh(MA, "dokumente_ma_koepfe_lesen");
    for (const w of ["an", "true", "EIN"]) {
      await schalter(w);
      expect(await roh(MA, "dokumente_ma_koepfe_lesen"), w).toBe(ref);
      expect((await W.q("select public.dokumente_ma_koepfe_direkt_an() an"))[0].an, w).toBe(false);
    }
    await schalter("ein");
    expect((await W.q("select public.dokumente_ma_koepfe_direkt_an() an"))[0].an).toBe(true);
    await schalter(null); await W.schalte(false);
  });
});
