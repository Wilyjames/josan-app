// ============================================================
//  M2.fautes-serveur · 12.11.2026 — 57014 de rpc/dokumente_ketten_der_ids : LE CORRECTIF.
//  Migration 20261112431340 (numéro à confirmer par A.mig), interrupteur
//  read_from["dokumente:ketten_filter_vorher"] = "ein" (AUS par défaut).
//  ① ÉGALITÉ : la réponse sous EIN est, octet pour octet, celle sous AUS — matrice : MA restreinte
//    (e16_01 EIN) et non restreinte, bureau ; ids connus (chaînes à elle par cellule, période,
//    umlauf, unterschrift, sammelverantwortlicher ; chaînes à d'autres ; versions), inconnus, vides,
//    null ; chemin rapide (têtes) ET chemin du blob (stand des lignes en retard).
//  ② COÛT, à la taille de la prod (638 fiches riches, ~6 Mo) : un appel MA sous EIN coûte moins de
//    la moitié de AUS, chemin des têtes (mesuré 267 → 57 ms) ET chemin du blob (376 → 130 ms).
//    Sans la migration, ② ③ sont ROUGES ; 5 mutants tués.
//  ③ AUS (absent, « an », « true », « EIN ») = le corps de 20261103171000 : même réponse, même coût.
//  ④ TÉMOIN (12.11) : le nom de la MA est vraiment lu (clé « app:stammdaten » ; l'ancienne clé de banc
//    « stammdaten » le perdait) : f-60, atteinte seulement par le nom, arrive à Anna restreinte.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, MA2, BUERO, median } from "../lot-f-lesen-1111/_welt.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
const SCHALTER = "dokumente:ketten_filter_vorher";
let W;
const umlauf = (i) => Array.from({ length: 6 }, (_, j) => ({ art: "app_gesendet", am: "2026-10-31T10:00:00.000Z",
  von: "Person " + ((i + j) % 300), version: 1, an: ["x-" + ((i * 3 + j) % 300)] }));
const unterschriften = (i) => Array.from({ length: 4 }, (_, j) => ({ maId: "x-" + ((i + j * 7) % 300), name: "Person " + ((i + j * 7) % 300), am: "2026-10-02T10:00:00Z" }));
function liste() {
  const l = Array.from({ length: 638 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), version: 1 + (i % 3),
    baustelle: `KW${30 + (i % 19)}|${7 + (i % 24)}`, zeitraum: { tage: [i % 7] },
    umlauf: umlauf(i), unterschriften: unterschriften(i), felder: { notiz: "Inhalt ".repeat(1100) } }));
  // les chaînes d'Anna, par chacune des cinq voies
  l[10] = { ...l[10], baustelle: "KW31|0" };                                                       // cellule de planning
  l[20] = { ...l[20], baustelle: "", zeitraum: { von: "2026-07-27", bis: "2026-08-02" } };          // période
  l[30] = { ...l[30], umlauf: [...l[30].umlauf, { art: "app_gesendet", von: "Frida", an: ["m-1"] }] }; // umlauf
  l[40] = { ...l[40], unterschriften: [{ maId: "m-1", name: "Anna Muster" }] };                    // unterschrift
  l[50] = { ...l[50], sammelverantwortlicher: { name: "anna  MUSTER" } };                          // sammelverantwortlicher (par le nom)
  // TÉMOIN (12.11, banc corrigé) : f-60 n'atteint Anna QUE par son nom — aucune cellule, aucune période, signature sans maId
  l[60] = { ...l[60], baustelle: "KW99|1", zeitraum: { tage: [1] }, umlauf: [], unterschriften: [{ name: " ANNA\tmuster" }] };
  return l;
}
const STAMM = { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] };
const IDSETS = { leer: [], null: null, unbekannt: ["zz", "f-9999"], anna: ["f-10", "f-20", "f-30", "f-40", "f-50"],
  versionen: ["f-11", "f-31", "f-41", "f-52"], fremd: ["f-3", "f-4", "f-100", "f-637"], gemischt: ["f-10", "f-3", "zz", "f-51", "f-50"],
  viele: Array.from({ length: 80 }, (_, i) => "f-" + (i * 7)) };
const schalter = (w) => W.q(w == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  w == null ? [SCHALTER] : [SCHALTER, w]);
const antwort = async (wer, ids) => { const r = await W.rpc(wer, "dokumente_ketten_der_ids", [ids], ["text[]"]); return r && r.t != null ? r.t : JSON.stringify(r); };

beforeAll(async () => {
  W = await welt();
  const { q, setzen } = W;
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await setzen("app:stammdaten", STAMM);   // 12.11 : la clé lue par app_state_ma_akte (le banc posait « stammdaten » : le nom de la MA n'était pas lu)
  for (let i = 0; i < 19; i++) {
    const namen = [...(i === 1 ? [["Anna Muster", "m-1"]] : []), ...Array.from({ length: 30 }, (_, j) => ["Person " + ((i * 7 + j) % 300), "x-" + ((i * 7 + j) % 300)])];
    await setzen("plan:week:KW" + (30 + i), woche(30 + i, "2026-07-" + String(20 + (i % 9)).padStart(2, "0"), namen));
  }
  await setzen(K, liste());
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  await q("select public.kv_zeilen_rueckfuellen('dokumente', true)");
}, 600000);
afterAll(async () => { if (W) await W.db.close(); });

describe("dokumente_ketten_der_ids · filtrer par les chaînes demandées AVANT dokumente_ma_wurzeln (interrupteur dokumente:ketten_filter_vorher)", () => {
  it("① ÉGALITÉ : EIN = AUS, octet pour octet, sur toute la matrice, chemin rapide et chemin du blob", async () => {
    const vu = {};
    // le monde porte vraiment le chemin des TÊTES (comme la prod : 638 têtes, je_fiche, stands à la version)
    const [st] = await W.q(`select public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
        (select count(*)::int from public.dokumente_kopf_zeile k where k.key = $1) nk,
        exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) zst
      from public.app_state a where a.key = $1`, [K]);
    expect([st.kopf != null, st.nk, st.zst]).toEqual([true, 638, true]);
    for (const weg of ["koepfe", "blob"]) {
      if (weg === "blob") await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);   // le stand des lignes en retard (rendu après)
      for (const e16 of [true, false]) {
        await W.schalte(e16);
        for (const [wer, sub] of [["ma", MA], ["ma2", MA2], ["buero", BUERO]])
          for (const [n, ids] of Object.entries(IDSETS)) {
            await schalter(null); const aus = await antwort(sub, ids);
            await schalter("ein"); const ein = await antwort(sub, ids);
            expect(ein, `${weg}/e16_01=${e16}/${wer}/${n}`).toBe(aus);
            vu[`${weg}/${e16}/${wer}/${n}`] = (JSON.parse(aus) || {}).liste ? JSON.parse(aus).liste.length : aus.slice(0, 20);
          }
      }
    }
    await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);   // le stand rendu : chemin des têtes à nouveau
    await schalter(null); await W.schalte(false);
    notiz("EGALITE " + JSON.stringify({ cas: Object.keys(vu).length, vu }));
    expect(Object.keys(vu).length).toBe(96);
    // la matrice voit vraiment quelque chose : Anna restreinte reçoit des chaînes à elle, rien des autres
    expect(vu["koepfe/true/ma/anna"]).toBeGreaterThan(0);
    expect(vu["koepfe/true/ma/fremd"]).toBe(0);
    expect(vu["blob/true/ma/anna"]).toBe(vu["koepfe/true/ma/anna"]);
  }, 600000);

  it("② COÛT : un appel MA restreinte sous EIN coûte moins de la moitié de AUS (638 fiches riches)", async () => {
    await W.schalte(true);
    const [st] = await W.q(`select exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) zst
      from public.app_state a where a.key = $1`, [K]);
    expect(st.zst).toBe(true);   // ② mesure le chemin des TÊTES, celui de la prod
    const ids = ["f-10", "f-3", "f-100"];
    await schalter(null); const aus = await median(() => antwort(MA, ids), 5);
    await schalter("ein"); const ein = await median(() => antwort(MA, ids), 5);
    // le chemin du blob (stand des lignes en retard) : la même règle
    await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);
    await schalter(null); const blobAus = await median(() => antwort(MA, ids), 5);
    await schalter("ein"); const blobEin = await median(() => antwort(MA, ids), 5);
    await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);
    await schalter(null); await W.schalte(false);
    const [lg] = await W.q("select octet_length(value) l from public.app_state where key = $1", [K]);
    notiz("COUT " + JSON.stringify({ ko: Math.round(lg.l / 1024), aus_ms: Math.round(aus), ein_ms: Math.round(ein), blob_aus_ms: Math.round(blobAus), blob_ein_ms: Math.round(blobEin) }));
    expect(ein).toBeLessThan(aus / 2);
    expect(blobEin).toBeLessThan(blobAus / 2);
  }, 600000);

  it("④ TÉMOIN : le nom de la MA est lu — f-60 (nom seul) arrive à Anna restreinte, AUS et EIN ; avec l'ancienne clé, non", async () => {
    const hatF60 = async () => { const j = JSON.parse(await antwort(MA, ["f-60"])); return !!(j && j.liste && j.liste.some((d) => d.id === "f-60")); };
    await W.schalte(true);
    for (const w of [null, "ein"]) { await schalter(w); expect(await hatF60(), "bonne clé / " + w).toBe(true); }
    await W.q("delete from public.app_state where key = 'app:stammdaten'"); await W.setzen("stammdaten", STAMM);   // l'ancienne clé du banc
    for (const w of [null, "ein"]) { await schalter(w); expect(await hatF60(), "ancienne clé / " + w).toBe(false); }
    await W.q("delete from public.app_state where key = 'stammdaten'"); await W.setzen("app:stammdaten", STAMM);
    expect(await hatF60()).toBe(true);
    await schalter(null); await W.schalte(false);
  });

  it("③ AUS (absent, « an », « true », « EIN ») : la même réponse que sans interrupteur", async () => {
    await W.schalte(true);
    await schalter(null); const ref = await antwort(MA, IDSETS.gemischt);
    for (const w of ["an", "true", "EIN"]) {
      await schalter(w);
      expect(await antwort(MA, IDSETS.gemischt), w).toBe(ref);
      expect((await W.q("select public.dokumente_ketten_filter_vorher_an() an"))[0].an, w).toBe(false);
    }
    await schalter(null); await W.schalte(false);
    const [r] = await W.q("select public.dokumente_ketten_filter_vorher_an() an");
    expect(r.an).toBe(false);
  });
});
