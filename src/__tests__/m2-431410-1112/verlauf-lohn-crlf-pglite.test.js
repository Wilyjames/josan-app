// =============================================================================
// M2 · 12.11.2026 — banc de 20261112431410 (v2 de verlauf_lohn_maske_anwenden, proposition A.mig md5 dde45bb1).
// CONSTAT A.mig (prod 23:13Z) : event_log_partition_anlegen porte des fins de ligne \r\n en prod et au staging ;
// l'anwenden de 431350 y cherche « end if; \n end $function$ », ne le trouve pas : P0001 à l'allumage.
// Preuves, sous fins de ligne LF ET CRLF, dans les DEUX ordres avec 418650 (SICHT-02) :
//  ⓪ rouge sans 431410 : sous CRLF, l'anwenden de 431350 lève P0001 à l'allumage ;
//  ① pose : rien ne change sous AUS (empreinte = avant) ;
//  ② paie AN : greffée (policy + partition + 4 RPC) ; une partition neuve reçoit select + lohn (+ antraege) ;
//  ③ retrait de l'un = état « l'autre seul », exact ; retour des deux = empreinte de départ, exacte ;
//  ④ la fin de ligne du corps en place est gardée (aucun \n isolé ajouté sous CRLF).
// 418650 n'est pas dans cette branche (express) : elle est jouée depuis sa copie figée
// fixture-20261112418650.sql (md5 vérifié = cbd8cf38, la v3 du train 37 relue par A.mig ; v1 = ef8ff1e6) ; si l'arbre
// la porte déjà, c'est la même (md5 vérifié). Train 37 : le masque SICHT-02 agit derrière SA porte C15 e21_02 ; ce banc
// prouve les DEUX masques actifs, il ouvre donc la porte e21_02 dans sa mise en place (comme le banc SICHT-02).
// Le cas « porte e21_02 fermée » reste prouvé ailleurs : src/__tests__/m2-sicht02-1112/verlauf-antraege-wie-bildschirm-pglite.test.js,
// describe « 418650 ⑦ (train 37) interrupteur AN, porte C15 e21_02 fermée : masque inactif » (avis A.mig h64a).
// DONNÉES : aucune. Aucun réseau.
// =============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import crypto from "node:crypto";
import { r32Base } from "../w4/_r32.js";

const DIR = path.dirname(new URL(import.meta.url).pathname);
const MIG = "supabase/migrations";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const F418650 = fs.readFileSync(path.join(DIR, "fixture-20261112418650.sql"), "utf8");
const IM_BAUM = fs.readdirSync(MIG).find((f) => f.startsWith("20261112418650_"));
const F431350 = fs.readFileSync(path.join(MIG, "20261112431350_m2_verlauf_lohn_verdeckt.sql"), "utf8");
const F431410 = fs.readFileSync(path.join(MIG, "20261112431410_verlauf_lohn_maske_anwenden_crlf.sql"), "utf8");
const FN = ["event_log_partition_anlegen", "verlauf_seite", "verlauf_zu_refs", "verlauf_richtigstellungen", "verlauf_nutzung"];

async function welt(crlf) {
  const db = await r32Base();
  const q = async (s, p) => (await db.query(s, p)).rows;
  await q(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  if (!IM_BAUM) await db.exec(F418650);
  await q(`update public.app_state_c15_schalter set scharf = true where tuer = 'e21_02'`);   // train 37 : porte de SICHT-02
  if (crlf) {
    const def = (await q("select pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure) d"))[0].d;
    await db.exec(def.replace(/\r?\n/g, "\r\n"));
  }
  const bild = async () => JSON.stringify({
    fn: await q(`select p.proname n, md5(pg_get_functiondef(p.oid)) m from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname = any($1) order by 1, 2`, [FN]),
    pol: await q(`select tablename t, policyname n, md5(coalesce(qual, '')) m from pg_policies
      where schemaname = 'public' and tablename like 'event_log%' order by 1, 2`),
  });
  const schalter = (k, an) => q(an
    ? `update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'`
    : `update public.app_config set value = value - $1::text where key = 'read_from'`, [k]);
  const lohn = async () => (await q("select public.verlauf_lohn_maske_anwenden() r"))[0].r;
  const antr = async () => (await q("select public.verlauf_antraege_anwenden() r"))[0].r;
  const partDef = async () => (await q("select pg_get_functiondef('public.event_log_partition_anlegen(date)'::regprocedure) d"))[0].d;
  return { db, q, bild, schalter, lohn, antr, partDef };
}

describe("431410 · la fixture 418650 est celle du train", () => {
  it("md5 cbd8cf38 (et identique au fichier de l'arbre s'il y est)", () => {
    expect(md5(F418650).slice(0, 8)).toBe("cbd8cf38");
    if (IM_BAUM) expect(md5(fs.readFileSync(path.join(MIG, IM_BAUM), "utf8"))).toBe(md5(F418650));
  });
  it("le fichier 431410 est la proposition d'A.mig (md5 dde45bb1)", () => {
    expect(md5(F431410).slice(0, 8)).toBe("dde45bb1");
  });
});

describe("431410 ⓪ rouge sans 431410 : sous CRLF, l'anwenden de 431350 lève P0001", () => {
  let w;
  beforeAll(async () => { w = await welt(true); }, 300000);
  afterAll(async () => { if (w) await w.db.close(); });
  it("431350 rejouée (son anwenden d'origine) : allumage → P0001 ; 431410 rejouée : allumage OK", async () => {
    await w.db.exec(F431350);
    await w.schalter("verlauf:lohn_verdeckt", true);
    let code = null;
    try { await w.lohn(); } catch (e) { code = e.code; }
    expect(code).toBe("P0001");
    await w.db.exec(F431410);
    expect(await w.lohn()).toMatch(/^an : .*\+event_log_partition_anlegen/);
  });
});

for (const crlf of [false, true]) {
  for (const ordre of ["paie d'abord", "antraege d'abord"]) {
    describe(`431410 · ${crlf ? "CRLF" : "LF"} · ${ordre}`, () => {
      let w, start, nurLohn, nurAntr;
      beforeAll(async () => {
        w = await welt(crlf);
        start = await w.bild();
        // les deux états « un seul », mesurés à part
        await w.schalter("verlauf:lohn_verdeckt", true); await w.lohn(); nurLohn = await w.bild();
        await w.schalter("verlauf:lohn_verdeckt", false); await w.lohn();
        await w.schalter("verlauf:antraege_wie_bildschirm", true); await w.antr(); nurAntr = await w.bild();
        await w.schalter("verlauf:antraege_wie_bildschirm", false); await w.antr();
      }, 300000);
      afterAll(async () => { if (w) await w.db.close(); });

      it("① sous AUS : rien n'a bougé (empreinte de départ) ; anwenden rend « aus : »", async () => {
        expect(await w.bild()).toBe(start);
        expect(await w.lohn()).toBe("aus : ");
        expect(await w.antr()).toBe("aus : ");
      });
      it("② ③ ④ les deux AN puis les deux AUS, chaque étape exacte", async () => {
        const [k1, f1, k2, f2] = ordre === "paie d'abord"
          ? ["verlauf:lohn_verdeckt", w.lohn, "verlauf:antraege_wie_bildschirm", w.antr]
          : ["verlauf:antraege_wie_bildschirm", w.antr, "verlauf:lohn_verdeckt", w.lohn];
        await w.schalter(k1, true); expect(await f1()).toMatch(/^an : .*\+event_log_partition_anlegen/);
        await w.schalter(k2, true); expect(await f2()).toMatch(/^an : .*\+event_log_partition_anlegen/);
        const def = await w.partDef();
        expect(def).toContain("verlauf_lohn_partition(v_name)");
        expect(def).toContain("verlauf_antraege_partition(v_name)");
        if (crlf) expect(def.replace(/\r\n/g, "").includes("verlauf_lohn_partition(v_name); -- verlauf:lohn_verdeckt\n")).toBe(false);
        await w.q("select public.event_log_partition_anlegen('2028-05-01'::date)");
        expect((await w.q("select string_agg(policyname, ',' order by policyname) p from pg_policies where tablename = 'event_log_2028_05'"))[0].p)
          .toBe("event_log_antraege,event_log_lohn,event_log_select");
        await w.q("drop table public.event_log_2028_05");
        // second appel sous AN : 418650 ne bouge rien. L'anwenden de la paie (431350/431410) peut, lui,
        // remettre sa clause juste après l'ancre (même effet, texte réordonné) : les retraits ci-dessous
        // restent exacts dans tous les cas.
        const beide = await w.bild();
        expect(await w.antr()).toBe("an : ");
        expect(await w.bild()).toBe(beide);
        await w.lohn();
        // retrait de k1 → l'autre seul ; retrait de k2 → départ
        await w.schalter(k1, false); await f1();
        expect(await w.bild()).toBe(k1 === "verlauf:lohn_verdeckt" ? nurAntr : nurLohn);
        await w.schalter(k2, false); await f2();
        expect(await w.bild()).toBe(start);
      });
    });
  }
}
