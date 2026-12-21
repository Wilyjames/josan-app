// ============================================================
//  M3 vague 4 · G4 point 1 (30.11.2026) — les trois derniers meneurs serveur sans garde 1064 (20261130198000) :
//  e6_glocke_setzen (porte de dix tickers), uk_fristen_glocken, ks_schaetz_glocken_fuehren. Sous
//  read_from["glocke:keine_auferstehung_1064"] = "an" ET read_from["glocke:meneurs_keine_auferstehung_1130"] = "an",
//  une cloche RETIRÉE au contenu identique reste retirée ; un contenu changé repart ; une des deux clés absente :
//  comportement d'avant. PGlite, toutes les migrations ; un seul monde : SANS 198000 (le rouge), puis AVEC.
//  G4_OHNE=1 : le monde AVEC n'est pas construit (le banc doit être rouge). Comptes, textes INVENTÉS.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130198000_g4_meneurs_garde_1064.sql";
const K1064 = "glocke:keine_auferstehung_1064", KNEU = "glocke:meneurs_keine_auferstehung_1130";
const P = "00000000-0000-4000-8000-0000001198a1";
const AN = "konto:" + P;
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = async (k, an) => q(`update public.app_config set value = ${an ? `value || jsonb_build_object($1::text, 'an')` : "value - $1::text"} where key = 'read_from'`, [k]);
const zurueckziehen = (quelle) => q("update public.notifications set zurueckgezogen_am = now(), gelesen_am = now() where quelle_id = $1", [quelle]);
const stand = (quelle) => eins("select zurueckgezogen_am is not null zurueck, gelesen_am is not null gelesen, text from public.notifications where quelle_id = $1", [quelle]);

// les trois portes ; chaque monde (SANS, AVEC) a ses propres ids (`lauf`), pour partir d'une ligne neuve
const PORTE = {
  e6: { quelle: (l) => "g4-e6:" + l, setzen: (l, text) => eins("select public.e6_glocke_setzen($1, $2, 'g4_test', 'wichtig', 'G4 Test', $3, '{\"view\":\"x\"}'::jsonb, '{}'::jsonb) r", [AN, "g4-e6:" + l, text]) },
  uk: { quelle: (l) => "uk-zahlung:g4-" + l, setzen: async (l, text) => {
    await q("select set_config('g4.uk_text', $1, false), set_config('g4.uk_quelle', $2, false)", [text, "uk-zahlung:g4-" + l]);
    return eins("select public.uk_fristen_glocken('2026-11-30'::date) r"); } },
  ks: { quelle: (l) => `ks-schaetzung:2026-W49-${l}:F1`, setzen: (l, text) => eins("select public.ks_schaetz_glocken_fuehren($1::jsonb) r", [JSON.stringify({
    lot: [{ id: `ks-schaetzung:2026-W49-${l}:F1`, an: AN, typ: "kraftstoff_ueber_schaetzung", prioritaet: "wichtig", titel: "Über Schätzung", text, ziel: { view: "kraftstoff" } }],
    jeWoche: [{ praefix: `ks-schaetzung:2026-W49-${l}:` }] })]) },
};
// uk_fristen_glocken lit son soll dans uk_fristen_soll : le banc le remplace par une ligne fixe (la règle de la
// porte, pas celle du soll, est jugée ici)
const ukSollStub = () => db.exec(`create or replace function public.uk_fristen_soll(p_heute date default null)
  returns table (familie text, quelle_id text, an text, typ text, prioritaet text, titel text, text text)
  language sql stable as $$ select 'zahlung'::text, current_setting('g4.uk_quelle', true), '${AN}'::text, 'unterkunft_zahlung'::text, 'wichtig'::text, 'Miete'::text, current_setting('g4.uk_text', true) $$;`);
const setzen = (k, l, text) => PORTE[k].setzen(l, text);

const szenario = async (k, l) => {
  const quelle = PORTE[k].quelle(l);
  await schalter(K1064, true); await schalter(KNEU, true);
  await setzen(k, l, "Text A");
  const erst = await stand(quelle);
  await zurueckziehen(quelle);
  await setzen(k, l, "Text A");                       // même contenu : la résurrection à juger
  const gleich = await stand(quelle);
  await zurueckziehen(quelle);
  await setzen(k, l, "Text B");                       // contenu changé : repart toujours
  const geaendert = await stand(quelle);
  await zurueckziehen(quelle);
  await schalter(KNEU, false);
  await setzen(k, l, "Text B");                       // clé neuve absente : comportement d'avant
  const ohneNeu = await stand(quelle);
  await zurueckziehen(quelle);
  await schalter(KNEU, true); await schalter(K1064, false);
  await setzen(k, l, "Text B");                       // 1064 absente : comportement d'avant
  const ohne1064 = await stand(quelle);
  await schalter(K1064, true);
  return { erst, gleich, geaendert, ohneNeu, ohne1064 };
};
const attribute = () => q(`select p.proname, p.prosecdef, p.proconfig::text cfg, p.proacl::text acl, p.provolatile
  from pg_proc p where p.oid in ('public.e6_glocke_setzen(text,text,text,text,text,text,jsonb,jsonb)'::regprocedure,
  'public.uk_fristen_glocken(date)'::regprocedure, 'public.ks_schaetz_glocken_fuehren(jsonb)'::regprocedure) order by 1`);
const md5 = () => q(`select p.proname, md5(p.prosrc) m from pg_proc p where p.proname in ('e6_glocke_setzen', 'uk_fristen_glocken', 'ks_schaetz_glocken_fuehren') order by 1`);

const rot = {}, gruen = {};
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  for (const f of alle) if (f !== MIG && f !== "20261130198600_g4fix_glocke_neues_senden.sql") await spielen(db, f);   // G4-fix : 198600 repart de ce corps (banc v4-g4-fix) — hors de ce monde
  await db.exec(__anwenden(() => fs.readFileSync(SEED, "utf8")));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'g4@g4.test')", [P]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'g4@g4.test', 'disposition', 'unterkunft', 'Ge Vier', true)", [P]);
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q(`update public.app_config set value = value || '{"kraftstoff:alarm_server": "an"}'::jsonb where key = 'read_from'`);
  await ukSollStub();
  rot.attr = await attribute(); rot.md5 = await md5();
  for (const k of Object.keys(PORTE)) rot[k] = await szenario(k, "rot");
  rot.mitMig = alle.includes(MIG) && process.env.G4_OHNE !== "1";
  if (rot.mitMig) { await spielen(db, MIG); await spielen(db, MIG); }   // rejouable
  gruen.attr = await attribute(); gruen.md5 = await md5();
  for (const k of Object.keys(PORTE)) gruen[k] = await szenario(k, "gruen");
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("G4 · 1 — les meneurs serveur ne ressuscitent plus une cloche retirée à l'identique (198000)", () => {
  for (const k of Object.keys(PORTE)) {
    it(`${k} : le monde sonne (première pose)`, () => {
      expect(rot[k].erst).toMatchObject({ zurueck: false, text: "Text A" });
    });
    it(`${k} ① SANS 198000 : la cloche retirée revient à l'identique, « lu » effacé (rouge mesuré)`, () => {
      expect(rot[k].gleich).toMatchObject({ zurueck: false, gelesen: false });
    });
    it(`${k} ② AVEC, les deux clés AN : elle reste retirée, « lu » gardé`, () => {
      expect(rot.mitMig).toBe(true);
      expect(gruen[k].gleich).toMatchObject({ zurueck: true, gelesen: true, text: "Text A" });
    });
    it(`${k} ③ un contenu changé repart, comme avant`, () => {
      expect(gruen[k].geaendert).toMatchObject({ zurueck: false, gelesen: false, text: "Text B" });
    });
    it(`${k} ④ clé neuve absente, ou 1064 absente : comportement d'avant (la cloche revient)`, () => {
      expect(gruen[k].ohneNeu).toMatchObject({ zurueck: false, gelesen: false });
      expect(gruen[k].ohne1064).toMatchObject({ zurueck: false, gelesen: false });
      expect(gruen[k].ohneNeu).toEqual(rot[k].ohneNeu);
    });
  }
  it("⑤ droits et attributs identiques (SECURITY DEFINER, search_path, ACL, volatilité) ; md5 du fichier", () => {
    expect(gruen.attr).toEqual(rot.attr);
    expect(rot.md5.map((x) => x.m)).toEqual(["f7227874bc54c59371d901ba16900aa6", "3f92c59b5b47104b659b51fb62dca54f", "c768e71639fb795938f983f2dfd1a5e1"]);
    const kopf = fs.readFileSync(new URL("../../../supabase/migrations/" + MIG, import.meta.url), "utf8");
    for (const { m } of gruen.md5) expect(kopf).toContain(m);
  });
  it("⑥ l'inverse rend les corps de production d'avant", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(new URL("../../../supabase/rollback/20261130198000_g4_meneurs_garde_1064_inverse.sql", import.meta.url), "utf8")));
    expect(await md5()).toEqual(rot.md5);
    expect(await attribute()).toEqual(rot.attr);
  });
});
