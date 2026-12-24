// ============================================================
//  M10-A1 (04.12, intégration 4) — 20261204200010 : LE VERLAUF DU JUMEAU, LOTS G2 ET T0 ENSEMBLE (aucune clé neuve).
//  20261204100050 (G2) et 20261204200000 (T0) reposent tous deux public.netz_zwilling_verlauf(int) depuis le corps du lot
//  S-2 (20261204100000) : la seconde efface les lignes de la première. 20261204200010 repose le corps de G2 à l'octet + la
//  ligne « -- lot T0 » (retour final, à l'octet) + la même expression dans la branche « clé G2 AN ».
//  Monde : toutes les migrations + _netz-volumen.js réduit. DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
//   ① les fichiers (md5) : sans « -- lot T0 » = corps G2 ; sans « -- lot G2 » = corps T0 ; sans les deux = corps S-2 ;
//      l'inverse = corps T0 ; 0 DELETE / DROP / écriture dans la migration
//   ② le corps posé = celui de 20261204200010 ; definer, search_path '', volatile ; droits d'hier
//   ③ les réponses (sel neutralisé, transaction annulée), clés G2 × T0 : AUS/AUS = S-2 = G2 = T0 à l'octet ; G2 seule = la
//      réponse du corps G2 ; T0 seule = celle du corps T0 ; les deux = `eskalation` ET `geld_stufe1`
//      — et le ROUGE D'AVANT : le corps T0 seul (200000 posée en dernier) ne rend PAS `eskalation` sous la clé G2 AN
//   ④ rien n'est écrit (transaction en lecture seule) ; Mitarbeiter 42501 ; anon sans EXECUTE
//   ⑤ inverse : 55000 sous zwilling:eskalation_1204 = an ; sinon le corps T0 à l'octet ; re-aller = le corps de 200010
//   ⑥ garde de prérequis : sans 200000 (ou sans 100050), la migration refuse (55000)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzVolumen } from "./_netz-volumen.js";

const J = (x) => JSON.stringify(x);
const lies = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const korpus = (s, name) => { const i = s.indexOf(`create or replace function public.${name}(`); const a = s.indexOf("as $$", i) + 5; return s.slice(a, s.indexOf("$$;", a)); };
const ohne = (s, ...marken) => s.split("\n").filter((l) => !marken.some((m) => l.includes(m))).join("\n");
const A1 = lies("supabase/migrations/20261204200010_netz_zwilling_verlauf_g2_t0.sql");
const INV = lies("supabase/rollback/20261204200010_netz_zwilling_verlauf_g2_t0_inverse.sql");
const G2 = lies("supabase/migrations/20261204100050_netz_eskalation.sql");
const T0 = lies("supabase/migrations/20261204200000_netz_geld_stufe1.sql");
const S2 = lies("supabase/migrations/20261204100000_netz_signal_schwelle.sql");
const K = { a1: korpus(A1, "netz_zwilling_verlauf"), g2: korpus(G2, "netz_zwilling_verlauf"), t0: korpus(T0, "netz_zwilling_verlauf"), s2: korpus(S2, "netz_zwilling_verlauf") };
// 20261223149100 (Leitwerk, alles lesen) change UNE ligne du corps posé, nommée ici mot pour mot ; son propre banc la juge
const WER = "v_wer uuid := public.netz_motor_leitung();";
const WER_149100 = "v_wer uuid := case when public.netz_motor_an() and public.planspiel_alles_lesen() /* 149100 */ then auth.uid() else public.netz_motor_leitung() end;";
const POSE = K.a1.replace(WER, () => WER_149100);
const CLE_G2 = "zwilling:eskalation_1204";
const CLE_T0 = "netz:geld_stufe1_1204";
const KEYS = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an",
  "netz:stufen_1201": "an", "netz:zwilling_verlauf_1201": "an", "netz:schutz_erweitert_1202": "an" };
const SIG = "public.netz_zwilling_verlauf(integer)";

let db; let ablauf;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const weg = (k) => q("update public.app_config set value = value - $1 where key = 'read_from'", [k]);
const setze = async (g2, t0) => {
  for (const [k, w] of [[CLE_G2, g2], [CLE_T0, t0]]) { if (w === undefined) await weg(k); else await schalter({ [k]: w }); }
};
const prosrc = async () => (await eins(`select prosrc s from pg_proc where oid = '${SIG}'::regprocedure`)).s;

/** dans une transaction annulée : le sel au hasard neutralisé, les trois corps de référence posés À CÔTÉ (S-2, G2, T0) */
async function vergleich(fn) {
  await db.exec("begin");
  try {
    const p = korpus(lies("supabase/migrations/20261201003300_netz_zwilling_verlauf_2.sql"), "netz_zwilling_pseudo").replace("md5(p_salz ||", "md5('fest' ||");
    expect(p).toContain("md5('fest' ||");
    await db.exec(`create or replace function public.netz_zwilling_pseudo(p_text text, p_salz text) returns text language plpgsql immutable security definer set search_path = '' as $$${p}$$;`);
    for (const n of ["s2", "g2", "t0"]) {
      await db.exec(`create function public.netz_zwilling_verlauf_${n}(p_tage int default 28) returns jsonb language plpgsql volatile security definer set search_path = '' as $$${K[n]}$$;
        grant execute on function public.netz_zwilling_verlauf_${n}(int) to authenticated;`);
    }
    const lesen = async (f) => {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await q("set local role authenticated");
      try { return (await eins(`select public.${f}(7)::text r`)).r; } finally { await q("reset role"); }
    };
    return await fn(lesen);
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  db = await weltAufbauen();
  await netzVolumen(db, { dossiers: 40, erledigt: 80, tage: 30, ablaeufe: 6, notifications: 300 });
  await schalter(KEYS);
  ablauf = (await eins(`select a.id from public.tagesbericht_ablaeufe a where a.archiviert_am is null and a.id ~ '^[a-z0-9_]{2,40}$'
    and jsonb_typeof(a.schritte) = 'array' and exists (select 1 from jsonb_array_elements(a.schritte) s where s ->> 'nr' = '1') order by a.id limit 1`)).id;
  // une chaîne en vigueur (erinnerung / leitung seulement : aucun juge appelé), posée par la clé de service
  await q(`insert into public.netz_eskalation_ketten (ablauf_id, nr, kette, version) values ($1, 1, $2::jsonb, 1)`,
    [ablauf, J([{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "leitung", nach_werktagen: 3 }])]);
}, 900_000);
afterAll(async () => { await db?.close(); });

describe("20261204200010 — netz_zwilling_verlauf = corps G2 + lignes « -- lot T0 »", () => {
  it("① fichiers : sans « -- lot T0 » = corps de 20261204100050 (md5) ; sans « -- lot G2 » = corps de 20261204200000 ; sans les deux = corps de 20261204100000 ; inverse = corps T0 ; 0 DELETE / DROP / écriture", () => {
    expect(md5(ohne(K.a1, "-- lot T0"))).toBe(md5(K.g2));
    expect(ohne(K.a1, "-- lot T0")).toBe(K.g2);
    expect(md5(ohne(K.a1, "-- lot G2"))).toBe(md5(K.t0));
    expect(ohne(K.a1, "-- lot G2")).toBe(K.t0);
    expect(ohne(K.a1, "-- lot G2", "-- lot T0")).toBe(K.s2);
    expect(ohne(K.g2, "-- lot G2")).toBe(K.s2);
    expect(ohne(K.t0, "-- lot T0")).toBe(K.s2);
    const t0Zeilen = K.a1.split("\n").filter((l) => l.includes("-- lot T0"));
    expect(t0Zeilen.length).toBe(2);   // le retour final (la ligne de 200000, à l'octet) et la branche « clé G2 AN »
    expect(t0Zeilen.every((l) => l.includes("public.netz_geld_stufe1_verlauf(v_salz)"))).toBe(true);
    expect(K.t0.split("\n")).toContain(t0Zeilen[1]);
    expect(korpus(INV, "netz_zwilling_verlauf")).toBe(K.t0);
    const code = A1.split("\n").filter((l) => !l.trimStart().startsWith("--")).join("\n").toLowerCase();
    for (const mot of ["delete ", "drop ", "truncate ", "insert ", "update ", "alter ", "create table"]) expect(code.includes(mot), mot).toBe(false);
    expect((A1.match(/create or replace function public\./g) || []).length).toBe(1);
    expect(INV).toContain("errcode = '55000'");
  });

  it("② posé : le corps en vigueur est celui de 20261204200010, avec la seule ligne de 20261223149100 ; definer, search_path '', volatile ; authenticated + service_role, jamais anon ni public", async () => {
    expect(K.a1.split(WER).length - 1).toBe(1);
    expect(await prosrc()).toBe(POSE);
    const p = await eins(`select prosecdef d, provolatile v, proconfig c, proacl::text acl from pg_proc where oid = '${SIG}'::regprocedure`);
    expect(p.d).toBe(true);
    expect(p.v).toBe("v");
    expect(J(p.c)).toBe(J(['search_path=""']));
    const darf = async (rolle) => (await eins(`select has_function_privilege($1, '${SIG}', 'execute') r`, [rolle])).r;
    expect(await darf("authenticated")).toBe(true);
    expect(await darf("service_role")).toBe(true);
    expect(await darf("anon")).toBe(false);
    expect(/[{,]=X\//.test(p.acl)).toBe(false);   // aucun droit pour public (une entrée sans rôle)
  });

  it("③a les deux clés AUS (absente / « aus » / « AN ») : la réponse = celle des corps S-2, G2 et T0 à l'octet ; ni `eskalation` ni `geld_stufe1`", async () => {
    await vergleich(async (lesen) => {
      for (const w of [undefined, "aus", "AN"]) {
        await setze(w, w);
        const neu = await lesen("netz_zwilling_verlauf");
        expect(md5(neu), String(w)).toBe(md5(await lesen("netz_zwilling_verlauf_s2")));
        expect(md5(neu), String(w)).toBe(md5(await lesen("netz_zwilling_verlauf_g2")));
        expect(md5(neu), String(w)).toBe(md5(await lesen("netz_zwilling_verlauf_t0")));
        const o = JSON.parse(neu);
        expect(o.eskalation).toBeUndefined();
        expect(o.geld_stufe1).toBeUndefined();
        expect(Array.isArray(o.vorgaenge) || Array.isArray(o.vorschlaege)).toBe(true);
      }
    });
  });

  it("③b clé G2 AN seule : la réponse du corps G2 à l'octet (`eskalation` là, pas de `geld_stufe1`) ; clé T0 AN seule : celle du corps T0 à l'octet", async () => {
    await vergleich(async (lesen) => {
      await setze("an", undefined);
      let neu = await lesen("netz_zwilling_verlauf");
      expect(md5(neu)).toBe(md5(await lesen("netz_zwilling_verlauf_g2")));
      expect(JSON.parse(neu).eskalation).toEqual({ [`${ablauf}#1`]: [{ palier: "erinnerung", nach_werktagen: 1 }, { palier: "leitung", nach_werktagen: 3 }] });
      expect(JSON.parse(neu).geld_stufe1).toBeUndefined();
      await setze(undefined, "an");
      neu = await lesen("netz_zwilling_verlauf");
      expect(md5(neu)).toBe(md5(await lesen("netz_zwilling_verlauf_t0")));
      expect(JSON.parse(neu).geld_stufe1.an).toBe(true);
      expect(JSON.parse(neu).geld_stufe1.geld.length).toBeGreaterThan(0);
      expect(JSON.parse(neu).eskalation).toBeUndefined();
    });
  });

  it("③c les deux clés AN : `eskalation` ET `geld_stufe1` ; moins `geld_stufe1` = la réponse G2, moins `eskalation` = la réponse T0 — ROUGE D'AVANT : le corps T0 seul (200000 en dernier) perd `eskalation`, le corps G2 seul perd `geld_stufe1`", async () => {
    await vergleich(async (lesen) => {
      await setze("an", "an");
      const neu = JSON.parse(await lesen("netz_zwilling_verlauf"));
      const g2 = JSON.parse(await lesen("netz_zwilling_verlauf_g2"));
      const t0 = JSON.parse(await lesen("netz_zwilling_verlauf_t0"));
      expect(neu.eskalation).toEqual(g2.eskalation);
      expect(Object.keys(neu.eskalation)).toEqual([`${ablauf}#1`]);
      expect(neu.geld_stufe1).toEqual(t0.geld_stufe1);
      expect(neu.geld_stufe1.an).toBe(true);
      const { geld_stufe1: _g, ...ohneGeld } = neu;
      const { eskalation: _e, ...ohneEsk } = neu;
      expect(md5(J(ohneGeld))).toBe(md5(J(g2)));
      expect(md5(J(ohneEsk))).toBe(md5(J(t0)));
      // le défaut que 200010 corrige : chaque lot posé seul en dernier efface la clé de l'autre
      expect(t0.eskalation).toBeUndefined();
      expect(g2.geld_stufe1).toBeUndefined();
    });
  });

  it("④ rien n'est écrit (transaction en lecture seule, les deux clés AN) ; Mitarbeiter : 42501 ; clé du verlauf AUS : 55000", async () => {
    await setze("an", "an");
    await db.exec("begin");
    try {
      await db.exec("set transaction read only");
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await q("set local role authenticated");
      const r = (await eins("select public.netz_zwilling_verlauf(7) r")).r;
      expect(r.eskalation && r.geld_stufe1 && typeof r.stand === "string").toBeTruthy();
    } finally { await db.exec("rollback"); }
    const als = async (k) => {
      await db.exec("begin");
      try {
        await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
        await q("set local role authenticated");
        await eins("select public.netz_zwilling_verlauf(7) r");
        return "ok";
      } catch (e) { return e.code; } finally { await db.exec("rollback"); }
    };
    expect(await als("ma")).toBe("42501");
    expect(await als("chefin")).toBe("ok");
    await weg("netz:zwilling_verlauf_1201");
    expect(await als("chefin")).toBe("55000");
    await schalter({ "netz:zwilling_verlauf_1201": "an" });
    await setze(undefined, undefined);
  });

  it("⑤ inverse : 55000 sous zwilling:eskalation_1204 = an (rien ne change) ; clé AUS : le corps de 20261204200000 à l'octet ; re-aller : le corps de 20261204200010", async () => {
    await db.exec("begin");
    try {
      await setze("an", undefined);
      let code = null;
      await db.exec("savepoint s1");
      try { await db.exec(INV); } catch (e) { code = e.code; await db.exec("rollback to savepoint s1"); }
      expect(code).toBe("55000");
      expect(await prosrc()).toBe(POSE);
      await setze(undefined, "an");   // la clé T0 AN n'empêche pas : le corps rendu garde la ligne T0
      await db.exec(INV);
      expect(await prosrc()).toBe(K.t0);
      const darf = async (rolle) => (await eins(`select has_function_privilege($1, '${SIG}', 'execute') r`, [rolle])).r;
      expect([await darf("authenticated"), await darf("service_role"), await darf("anon")]).toEqual([true, true, false]);
      await db.exec(A1);
      expect(await prosrc()).toBe(K.a1);
    } finally { await db.exec("rollback"); }
    expect(await prosrc()).toBe(POSE);
  });

  it("⑥ prérequis : sans netz_geld_stufe1_verlauf (200000 non posée) ou sans netz_eskalation_an (100050 non posée), la migration refuse 55000", async () => {
    for (const weg1 of ["drop function public.netz_geld_stufe1_verlauf(text)", "drop function public.netz_eskalation_an() cascade"]) {
      await db.exec("begin");
      try {
        await db.exec(weg1);
        let code = null;
        try { await db.exec(A1); } catch (e) { code = e.code; }
        expect(code, weg1).toBe("55000");
      } finally { await db.exec("rollback"); }
    }
    expect(await prosrc()).toBe(POSE);
  });
});
