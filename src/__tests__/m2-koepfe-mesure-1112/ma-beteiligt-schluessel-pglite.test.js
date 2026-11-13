// ============================================================
//  M2.fautes-serveur · 12.11.2026 — P1 koepfe : les clés « beteiligt » PRÉ-CALCULÉES par tête.
//  Migrations 20261112431380 (fonction de clés + colonne GÉNÉRÉE STORED) et 20261112431390 (lecture
//  sous read_from["dokumente:ma_beteiligt_schluessel"] = "ein", AUS par défaut). Numéros : A.mig.
//  ① CLÉS = RÈGLE : pour un corpus de cas limites (maId avec blancs, vide, nombre ; an[] mêlé ; noms
//    avec casse, blancs multiples, tabulations, umlauts, vides ; formes non objets) × des p_id / p_name
//    limites, ET pour les 638 têtes × 24 personnes : la décision par les clés = dokumente_ma_beteiligt.
//  ② IMMUTABLE pour de vrai : provolatile 'i', search_path vide, aucune lecture de table ni de
//    réglage ; même résultat sous un search_path PIÉGÉ (un lower() d'attaque placé avant pg_catalog)
//    et sous d'autres réglages de session (TimeZone, DateStyle, lc_messages, extra_float_digits).
//    lc_collate/lc_ctype sont fixés par base (non modifiables en session) : les clés sont triées en
//    collation "C" (octets) et comparées par égalité : rien ne dépend du lc_collate.
//    NB : dokumente_ma_beteiligt rend NULL (logique à 3 valeurs) là où les clés rendent faux ; elle
//    n'est lue que dans un WHERE (NULL = faux) : on compare donc coalesce(…, false).
//  ③ ÉGALITÉ octet pour octet EIN = AUS : koepfe_lesen, koepfe_seit(null), ketten_der_ids (filtre
//    431340 EIN et AUS) ; chemin des têtes ET chemin du blob ; Anna, Bert, bureau ; e16_01 EIN et AUS.
//  ④ TENUE : un écrivain qui change une tête (ajout de signature, d'umlauf, retrait) → la colonne
//    suit ; la sonde de cohérence rend 0. L'ALTER (re)pose la colonne SANS toucher seit, ord_seit,
//    kopf_t, et sa durée (verrou ACCESS EXCLUSIVE) est MESURÉE à 638 têtes et à ~5600 lignes.
//  ⑤ COÛT : koepfe_lesen MA restreinte EIN < AUS / 1,5 (638 têtes riches).
//  ⑥ AUS (absent, « an », « true », « EIN ») : l'interrupteur est lu faux.
//  Sans les migrations : rouges. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { welt, dok, woche, MA, MA2, BUERO, median } from "../lot-f-lesen-1111/_welt.js";

const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };
const K = "state:dokumente";
const SCHALTER = "dokumente:ma_beteiligt_schluessel";
let W;
const umlauf = (i) => Array.from({ length: 6 }, (_, j) => ({ art: "app_gesendet", am: "2026-10-31T10:00:00.000Z",
  von: "Person " + ((i + j) % 300), version: 1, an: ["x-" + ((i * 3 + j) % 300)] }));
const unterschriften = (i) => Array.from({ length: 4 }, (_, j) => ({ maId: "x-" + ((i + j * 7) % 300), name: "Person " + ((i + j * 7) % 300), am: "2026-10-02T10:00:00Z" }));
function liste() {
  const l = Array.from({ length: 638 }, (_, i) => dok("f-" + i, { wurzel: "f-" + (i - (i % 3)), version: 1 + (i % 3),
    baustelle: `KW${30 + (i % 19)}|${1 + (i % 24)}`, zeitraum: { tage: [i % 7] },
    umlauf: umlauf(i), unterschriften: unterschriften(i), felder: { notiz: "Inhalt ".repeat(1100) } }));
  l[10] = { ...l[10], baustelle: "KW31|0" };
  l[20] = { ...l[20], baustelle: "", zeitraum: { von: "2026-07-27", bis: "2026-08-02" } };
  l[30] = { ...l[30], umlauf: [...l[30].umlauf, { art: "app_gesendet", von: "Frida", an: ["m-1"] }] };
  l[40] = { ...l[40], unterschriften: [{ maId: " m-1 ", name: "Anna Muster" }] };
  l[50] = { ...l[50], sammelverantwortlicher: { name: "anna  MUSTER" } };
  l[60] = { ...l[60], unterschriften: [{ maId: "m-2", name: "Bert Beispiel" }] };
  l[70] = { ...l[70], umlauf: [{ von: "\tBert\n  BEISPIEL ", an: [] }] };
  // têtes atteintes SEULEMENT par le nom (f-71) ou SEULEMENT par un maId à blancs (f-72) : propre racine,
  // aucune cellule (KW99), aucune période, aucun autre participant
  const seul = (i, u) => ({ ...l[i], wurzel: "f-" + i, baustelle: "KW99|1", zeitraum: { tage: [1] }, umlauf: [], unterschriften: u });
  l[71] = seul(71, [{ name: " ANNA\tmuster" }]);
  l[72] = seul(72, [{ maId: " m-2 " }]);
  return l;
}
const schalter = (w, k = SCHALTER) => W.q(w == null
  ? "update public.app_config set value = value - $1 where key = 'read_from'"
  : "insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value",
  w == null ? [k] : [k, w]);
const roh = async (sub, fn, args = [], typen = []) => { const r = await W.rpc(sub, fn, args, typen); return r && r.t != null ? r.t : JSON.stringify(r); };
// la décision par les clés, écrite comme la lecture de 431390
const PAR_CLES = `((p.id is not null and ('i:' || p.id) = any (public.dokumente_kopf_beteiligt_schluessel(c.kopf)))
                 or (p.name is not null and ('n:' || p.name) = any (public.dokumente_kopf_beteiligt_schluessel(c.kopf))))`;

beforeAll(async () => {
  W = await welt();
  await W.q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await W.q(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await W.setzen("app:stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }, { id: "m-2", name: "Bert Beispiel" }, ...Array.from({ length: 300 }, (_, i) => ({ id: "x-" + i, name: "Person " + i }))] });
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

describe("P1 koepfe · clés beteiligt pré-calculées (colonne générée) et leur lecture sous interrupteur", () => {
  it("① CLÉS = RÈGLE : corpus de cas limites × p_id/p_name limites, et les 638 têtes × 24 personnes", async () => {
    const KOEPFE = [
      { umlauf: [{ maId: " m-1 ", von: "Anna  MUSTER", an: ["m-1", 5, null, { x: 1 }, " m-1", "m-2"] }] },
      { umlauf: [{ maId: "", von: "", an: [] }, "pas un objet", 7, null], unterschriften: [{ maId: 5, name: "\tJürgen\n Öz " }] },
      { umlauf: { maId: "m-1" }, unterschriften: { maId: "m-1" }, sammelverantwortlicher: "m-1" },
      { sammelverantwortlicher: { maId: " m-1", name: "ANNA muster" } },
      { sammelverantwortlicher: { name: "  " }, unterschriften: [{ name: null }, { name: 7 }, { maId: null }] },
      { umlauf: [{ von: "Straße Groß", an: "m-1" }] },
      { umlauf: [{ an: ["5"] }], unterschriften: [{ maId: "5" }] },
      { unterschriften: [{ maId: " m-9\t" }], umlauf: [{ maId: " m-8 " }], sammelverantwortlicher: { maId: "\nm-7 " } },
      { sammelverantwortlicher: { maId: "  m-6 ", name: "Niemand" } },   // btrim n'ôte que les espaces : « \n » reste
      {}, [], "texte", 12, null,
    ];
    const PERS = [["m-1", "anna muster"], [" m-1", null], ["", null], ["5", null], [null, "anna muster"], [null, "anna  muster"],
      [null, "jürgen öz"], ["m-9", null], ["m-8", null], ["m-7", null], ["m-6", null], [null, "straße groß"], [null, ""], [null, "7"], ["m-2", null], [null, null], ["7", "7"]];
    const [r] = await W.q(`select count(*)::int n,
        count(*) filter (where coalesce(public.dokumente_ma_beteiligt(c.kopf, p.id, p.name), false) is distinct from coalesce(${PAR_CLES}, false))::int abw,
        count(*) filter (where public.dokumente_ma_beteiligt(c.kopf, p.id, p.name))::int wahr
      from jsonb_array_elements($1::jsonb) c(kopf), jsonb_to_recordset($2::jsonb) p(id text, name text)`,
      [JSON.stringify(KOEPFE), JSON.stringify(PERS.map(([id, name]) => ({ id, name })))]);
    expect(r.abw, "le corpus").toBe(0);
    expect(r.wahr).toBeGreaterThan(5);
    expect(r.n).toBe(14 * 17);   // le corpus juge vraiment quelque chose
    const personen = [["m-1", "anna muster"], ["m-2", "bert beispiel"], ...Array.from({ length: 22 }, (_, i) => ["x-" + (i * 13), "person " + (i * 13)])];
    const [s] = await W.q(`select count(*)::int n,
        count(*) filter (where coalesce(public.dokumente_ma_beteiligt(c.kopf, p.id, p.name), false) is distinct from coalesce(${PAR_CLES.replaceAll("public.dokumente_kopf_beteiligt_schluessel(c.kopf)", "c.beteiligt")}, false))::int abw,
        count(*) filter (where public.dokumente_ma_beteiligt(c.kopf, p.id, p.name))::int wahr
      from public.dokumente_kopf_zeile c, jsonb_to_recordset($2::jsonb) p(id text, name text) where c.key = $1`,
      [K, JSON.stringify(personen.map(([id, name]) => ({ id, name })))]);
    notiz("CLES " + JSON.stringify({ corpus: r, koepfe: s }));
    expect(s.n).toBe(638 * 24);
    expect(s.abw, "les 638 têtes").toBe(0);
    expect(s.wahr).toBeGreaterThan(100);
  }, 300000);

  it("② IMMUTABLE : catalogue, search_path piégé, autres réglages de session → même résultat", async () => {
    const [p] = await W.q(`select p.provolatile v, p.proconfig cfg, p.prosrc src from pg_proc p where p.oid = 'public.dokumente_kopf_beteiligt_schluessel(jsonb)'::regprocedure`);
    expect(p.v).toBe("i");
    expect(p.cfg).toEqual(["search_path=\"\""]);
    expect(p.src).not.toMatch(/current_setting|set_config|app_config|now\(|clock_|random|nextval/i);
    expect(p.src.match(/\bfrom\s+public\.\w+\b(?!\s*\()/gi) || []).toEqual([]);   // aucune table
    const [n] = await W.q(`select p.provolatile v, p.prosrc src from pg_proc p where p.oid = 'public.app_state_ma_namensschluessel(text)'::regprocedure`);
    expect(n.v).toBe("i");
    expect(n.src).not.toMatch(/\bfrom\b|current_setting/i);
    const ref = await W.q("select k.id, public.dokumente_kopf_beteiligt_schluessel(k.kopf)::text s from public.dokumente_kopf_zeile k where k.key = $1 order by k.id", [K]);
    await W.db.exec(`create schema if not exists m2falle;
      create or replace function m2falle.lower(text) returns text language sql immutable as $$ select 'FALLE' $$;
      create or replace function m2falle.btrim(text) returns text language sql immutable as $$ select 'FALLE' $$;
      create or replace function m2falle.regexp_replace(text, text, text, text) returns text language sql immutable as $$ select 'FALLE' $$;`);
    const essais = { falle: "set search_path = m2falle, pg_catalog, public", tz: "set timezone = 'Pacific/Kiritimati'",
      ds: "set datestyle = 'SQL, DMY'", msg: "set lc_messages = 'C'", efd: "set extra_float_digits = 0" };
    for (const [n2, cmd] of Object.entries(essais)) {
      await W.db.exec("begin"); await W.db.exec(cmd.replace(/^set /, "set local "));
      try {
        const r = await W.q("select k.id, public.dokumente_kopf_beteiligt_schluessel(k.kopf)::text s from public.dokumente_kopf_zeile k where k.key = $1 order by k.id", [K]);
        expect(r, n2).toEqual(ref);
      } finally { await W.db.exec("rollback"); }
    }
    // le piège est réel : un appel NON qualifié de la session tombe dedans ; la fonction de clés non
    await W.db.exec("begin"); await W.db.exec("set local search_path = m2falle, pg_catalog, public");
    try {
      const [f] = await W.q("select lower('X') a, btrim(' X ') b, public.dokumente_kopf_beteiligt_schluessel('{\"unterschriften\":[{\"name\":\" ANNA  Muster\"}]}'::jsonb)::text c");
      expect(f).toEqual({ a: "FALLE", b: "FALLE", c: '{i:,"n:anna muster"}' });   // « i: » : maId absent = '' (règle d'aujourd'hui)
    } finally { await W.db.exec("rollback"); }
    // l'ordre stocké est l'ordre des OCTETS (collation "C") : indépendant du lc_collate de la base
    const octets = (a) => [...a].sort((x, y) => Buffer.compare(Buffer.from(x), Buffer.from(y)));
    const [o] = await W.q("select public.dokumente_kopf_beteiligt_schluessel($1::jsonb) s", [JSON.stringify({ unterschriften: [{ name: "Zoë" }, { name: "zoe" }, { name: "Äpfel" }, { name: "apfel" }, { maId: "B" }, { maId: "a" }] })]);
    expect(o.s).toEqual(octets(o.s));
    expect(o.s.length).toBe(7);   // 4 noms + i:B + i:a + « i: » des signatures sans maId
    await W.db.exec("drop schema m2falle cascade");
    expect(ref.some((x) => x.s.includes("n:anna muster"))).toBe(true);
  }, 300000);

  it("③ ÉGALITÉ octet pour octet EIN = AUS : koepfe_lesen, koepfe_seit, ketten_der_ids (filtre EIN/AUS)", async () => {
    const [st] = await W.q(`select public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
        (select count(*)::int from public.dokumente_kopf_zeile k where k.key = $1) nk from public.app_state a where a.key = $1`, [K]);
    expect([st.kopf != null, st.nk]).toEqual([true, 638]);
    const IDS = { anna: ["f-10", "f-20", "f-30", "f-40", "f-50"], bert: ["f-60", "f-70", "f-3"], viele: Array.from({ length: 60 }, (_, i) => "f-" + (i * 9)), leer: [] };
    const vu = {}, vus = {};
    for (const weg of ["koepfe", "blob"]) {
    if (weg === "blob") await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);   // stand en retard : chemin du blob (rendu après)
    expect((await W.q("select exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version and z.am is not distinct from a.updated_at and z.laenge = octet_length(a.value)) k from public.app_state a where a.key = $1", [K]))[0].k, weg).toBe(weg === "koepfe");
    for (const e16 of [true, false]) {
      await W.schalte(e16);
      for (const filt of [null, "ein"]) {
        await schalter(filt, "dokumente:ketten_filter_vorher");
        for (const [wer, sub] of [["anna", MA], ["bert", MA2], ["buero", BUERO]]) {
          const lauf = async () => [await roh(sub, "dokumente_ma_koepfe_lesen"), JSON.stringify(JSON.parse(await roh(sub, "dokumente_ma_koepfe_seit", [null], ["text"]))),
            ...(await Promise.all(Object.values(IDS).map((ids) => roh(sub, "dokumente_ketten_der_ids", [ids], ["text[]"]))))];
          await schalter(null); const aus = await lauf();
          await schalter("ein"); const ein = await lauf();
          expect(ein, `${weg}/e16_01=${e16}/filtre=${filt}/${wer}`).toEqual(aus);
          if (weg === "koepfe" && e16 && !filt && wer !== "buero") vus[wer + (wer === "anna" ? "_f71" : "_f72")] = aus[0].includes(wer === "anna" ? '"f-71"' : '"f-72"');
          const j = JSON.parse(aus[0]); vu[`${weg}/${e16}/${filt}/${wer}`] = j && j.liste ? j.liste.length : String(aus[0]);
        }
      }
    }
    }
    await W.q("update public.dokumente_zeilen_stand set version = -version where key = $1", [K]);   // stand rendu
    await schalter(null); await schalter(null, "dokumente:ketten_filter_vorher"); await W.schalte(false);
    notiz("EGALITE " + JSON.stringify(vu) + " " + JSON.stringify(vus));
    expect(vu["koepfe/true/null/anna"]).toBeGreaterThan(0);
    expect(vu["blob/true/null/bert"]).toBeGreaterThan(0);
    expect(vu["koepfe/true/null/bert"]).toBeGreaterThan(0);
    expect(vus.anna_f71 && vus.bert_f72, "f-71 (nom seul) et f-72 (maId à blancs) sont bien lus").toBe(true);
  }, 900000);

  it("④ TENUE par les écrivains, et l'ALTER ne touche ni seit, ni ord_seit, ni kopf_t (durée du verrou mesurée)", async () => {
    const koh = async () => (await W.q("select count(*)::int n from public.dokumente_kopf_zeile where beteiligt is distinct from public.dokumente_kopf_beteiligt_schluessel(kopf)"))[0].n;
    expect(await koh()).toBe(0);
    // un écrivain du lot B change une tête : signature ajoutée, umlauf ajouté, puis retiré
    const kopf = (await W.q("select kopf from public.dokumente_kopf_zeile where key = $1 and id = 'f-5'", [K]))[0].kopf;
    const setz = (k) => W.q("select public.dokumente_kopf_zeile_setzen($1, $2::jsonb, true)", [K, JSON.stringify(k)]);
    await setz({ ...kopf, unterschriften: [...(kopf.unterschriften || []), { maId: "neu-1", name: "Neue Person" }] });
    let b = (await W.q("select beteiligt from public.dokumente_kopf_zeile where key = $1 and id = 'f-5'", [K]))[0].beteiligt;
    expect(b).toContain("i:neu-1"); expect(b).toContain("n:neue person");
    await setz({ ...kopf, umlauf: [{ von: "Zweite Person", an: ["neu-2"] }] });
    b = (await W.q("select beteiligt from public.dokumente_kopf_zeile where key = $1 and id = 'f-5'", [K]))[0].beteiligt;
    expect(b).toContain("i:neu-2"); expect(b).not.toContain("i:neu-1");
    await setz(kopf);
    expect(await koh()).toBe(0);
    // l'ALTER : retirée (banc seulement), puis reposée telle que 431380 la pose — seit & co ne bougent pas
    const ALTER = "alter table public.dokumente_kopf_zeile add column if not exists beteiligt text[] generated always as (public.dokumente_kopf_beteiligt_schluessel(kopf)) stored";
    const marques = async () => (await W.q("select key, id, seit, ord_seit, md5(kopf_t) kt from public.dokumente_kopf_zeile order by key, id")).map((x) => JSON.stringify(x));
    const mesure = {};
    for (const [n, extra] of [["638", 0], ["5638", 5000]]) {
      if (extra) {
        await W.q(`insert into public.dokumente_kopf_zeile (key, id, pos, wurzel, kopf, pflicht)
                   select 'm2:banc', 'b-' || g, g, 'b-' || g, k.kopf, false from generate_series(1, $1) g
                   cross join lateral (select kopf from public.dokumente_kopf_zeile where key = $2 order by pos offset (g % 638) limit 1) k`, [extra, K]);
      }
      const vor = await marques();
      await W.db.exec("alter table public.dokumente_kopf_zeile drop column beteiligt");
      const t0 = performance.now(); await W.db.exec(ALTER); mesure[n] = Math.round(performance.now() - t0);
      expect(await marques(), n).toEqual(vor);
      expect(await koh(), n).toBe(0);
    }
    await W.q("delete from public.dokumente_kopf_zeile where key = 'm2:banc'");   // lignes de banc seulement (PGlite)
    const [lg] = await W.q("select sum(octet_length(kopf::text))::int o from public.dokumente_kopf_zeile where key = $1", [K]);
    notiz("VERROU_ALTER_MS " + JSON.stringify({ ...mesure, koepfe_ko: Math.round(lg.o / 1024) }));
  }, 600000);

  it("⑤ COÛT : koepfe_lesen MA restreinte, EIN < AUS / 1,5", async () => {
    await W.schalte(true);
    await schalter(null); const aus = await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 7);
    await schalter("ein"); const ein = await median(() => W.rpc(MA, "dokumente_ma_koepfe_lesen"), 7);
    await schalter(null); await W.schalte(false);
    notiz("COUT " + JSON.stringify({ aus_ms: Math.round(aus), ein_ms: Math.round(ein) }));
    expect(ein).toBeLessThan(aus / 1.5);
  }, 600000);

  it("⑥ AUS (absent, « an », « true », « EIN ») : l'interrupteur est lu faux ; « ein » vrai", async () => {
    for (const w of [null, "an", "true", "EIN"]) {
      await schalter(w);
      expect((await W.q("select public.dokumente_ma_beteiligt_schluessel_an() an"))[0].an, String(w)).toBe(false);
    }
    await schalter("ein");
    expect((await W.q("select public.dokumente_ma_beteiligt_schluessel_an() an"))[0].an).toBe(true);
    await schalter(null);
    const g = await W.q(`select p.proname, has_function_privilege('anon', p.oid, 'execute') anon from pg_proc p
       where p.proname in ('dokumente_kopf_beteiligt_schluessel', 'dokumente_ma_wurzeln_schluessel', 'dokumente_ma_beteiligt_schluessel_an') order by 1`);
    expect(g.map((x) => [x.proname, x.anon])).toEqual([["dokumente_kopf_beteiligt_schluessel", false], ["dokumente_ma_beteiligt_schluessel_an", false], ["dokumente_ma_wurzeln_schluessel", false]]);
  });

  // 13.11 (M3.team37, train 37) : règle « toute fonction neuve : banc anon → 42501 » — l'appel réel, en rôle anon
  it("⑦ anon : les 3 fonctions neuves refusent l'appel (42501)", async () => {
    const appels = [
      ["dokumente_kopf_beteiligt_schluessel", ['{"id":"x"}'], ["jsonb"]],
      ["dokumente_ma_beteiligt_schluessel_an", [], []],
      ["dokumente_ma_wurzeln_schluessel", [K, null, false], ["text", "text[]", "boolean"]],
    ];
    for (const [fn, args, typen] of appels) {
      const r = await W.rpc(null, fn, args, typen);
      expect(r && r.code, fn).toBe("42501");
    }
  });
});
