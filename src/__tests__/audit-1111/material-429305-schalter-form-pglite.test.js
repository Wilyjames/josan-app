// ============================================================
//  AUDIT 1111 · MATERIAL — 20261111429305 (express 33a, décision d'A 12.11 01:28Z, voie (a)).
//  La SEULE forme « schalter » de app_state_ma_pruefen (partie ① de 429300), pour que
//  429310 (A7) se pose sans 429300 complète. Toutes les migrations, PGlite. DATEN ERFUNDEN.
//  ① sans 429305, 429310 s'arrête (P0001) — la preuve d'A.mig §11.41 rejouée ;
//  ② 429305 est INERTE : règles MA, droits, triggers et données identiques au monde sans elle ;
//  ③ 429305 puis 429310, rejoués deux fois : aucune erreur, aucun double effet ;
//  ④ le texte greffé et la marque sont MOT POUR MOT ceux de 429300 ① (429300 la sautera au 34).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const F305 = "20261111429305_m2_material_schalter_form.sql";
const F310 = "20261111429310_m2_material_ma_nicht_erhalten.sql";
const PRUEF = "public.app_state_ma_pruefen(jsonb, jsonb, jsonb, text, text, jsonb)";
// Sur la branche du train 34, 429300 (dont ① porte la même greffe) est aussi dans le dossier : ①② la retirent du monde.
// 12.11 (M3.ln-ordre) : les fichiers postérieurs qui POSENT la forme « schalter » sortent aussi du
// constat « 429305 est inerte » (sans 429305 ils se taisent, avec elle ils posent leurs règles).
const SCHALTER_NUTZER = ["20261112432100_ln_ordre_umlauf_natur.sql", "20261112432110_ln_ordre_w6_porte_ln.sql"].filter((f) => fs.existsSync(path.join(MIG, f)));
const OHNE_C1 = fs.existsSync(path.join(MIG, "20261111429300_m2_material_ma_bewegungen_eng.sql")) ? ["20261111429300_m2_material_ma_bewegungen_eng.sql"] : [];
// T04 (M1.ba-12, 12.11) : la migration T04 range aussi une partie sous « schalter » (state:fuelreq.anfragen) et s'arrête (P0001) sans la forme — même retrait que 429300.
// HOTFIX TANK (M4.hotfix-tank, 13.11) : 432670 range state:fuelreq.anfragen sous « schalter » et s'arrête (P0001) sans la forme — même retrait que T04.
const OHNE_T04 = fs.readdirSync(MIG).filter((f) => /_t04_ma_nachtraeglich\.sql$|_hotfix_tank_anfrage_korrektur\.sql$/.test(f));

async function welt(ohne) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await spielen(db, f);
  return db;
}
const q1 = async (db, sql) => (await db.query(sql)).rows;
const def = async (db) => (await q1(db, `select pg_get_functiondef('${PRUEF}'::regprocedure) d`))[0].d;
const regeln = async (db) => q1(db, "select muster, regel::text r from public.app_state_ma_schreibregel order by 1");
const abdruck = async (db) => ({
  regeln: await regeln(db),
  trigger: await q1(db, "select tgrelid::regclass::text t, tgname from pg_trigger where not tgisinternal order by 1, 2"),
  policies: await q1(db, "select tablename, policyname, cmd, qual, with_check from pg_policies order by 1, 2"),
  funktionen: await q1(db, "select p.oid::regprocedure::text f from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' order by 1"),
  config: await q1(db, "select key, value::text v from public.app_config order by 1"),
});

describe("429305 · forme « schalter » seule (express 33a)", () => {
  it("① sans 429305, 429310 s'arrête en P0001 (preuve d'A.mig rejouée)", async () => {
    const db = await welt([F305, F310, ...OHNE_C1, ...OHNE_T04]);
    await expect(db.exec(__anwenden(() => fs.readFileSync(path.join(MIG, F310), "utf8")))).rejects.toThrow(/forme « schalter » \(20261111429300\) manque/);
    await db.close();
  }, 600000);

  it("② 429305 est inerte : règles, triggers, policies, fonctions et config identiques ; seule ma_pruefen gagne le bloc marqué", async () => {
    const ohne = await welt([F305, F310, ...OHNE_C1, ...OHNE_T04, ...SCHALTER_NUTZER]);
    const mit = await welt([F310, ...OHNE_C1, ...OHNE_T04, ...SCHALTER_NUTZER]);
    expect(await abdruck(mit)).toEqual(await abdruck(ohne));
    const [a, b] = [await def(ohne), await def(mit)];
    expect(a.includes("20261111429300 C1")).toBe(false);
    expect(b.split("20261111429300 C1").length - 1).toBe(1);
    expect(b.split("elsif v_form = 'schalter' then").length - 1).toBe(1);
    // le corps d'avant est intact : retirer le bloc marqué rend la définition d'origine
    const block = b.slice(b.indexOf("  /* 20261111429300 C1"), b.indexOf("  elsif v_form = 'objekt' then"));
    expect(b.replace(block, "")).toBe(a);
    expect((await regeln(mit)).some((r) => r.r.includes('"schalter"'))).toBe(false);
    await ohne.close(); await mit.close();
  }, 600000);

  it("③ 429305 puis 429310, rejoués deux fois : aucune erreur, aucun double effet", async () => {
    const db = await welt([]);
    const [d0, r0] = [await def(db), await regeln(db)];
    for (let i = 0; i < 2; i++) { await spielen(db, F305); await spielen(db, F310); }
    expect(await def(db)).toBe(d0);
    expect(await regeln(db)).toEqual(r0);
    expect(r0.find((r) => r.muster === "state:material").r).toMatch(/"nichtErhalten": \{"aus": .*"form": "schalter"/);
    await db.close();
  }, 600000);

  it("④ le texte greffé et la marque sont ceux de 429300 ① (mot pour mot, hors en-tête et messages)", () => {
    const sql = fs.readFileSync(path.join(MIG, F305), "utf8");
    const neu = sql.slice(sql.indexOf("  v_neu text :="), sql.indexOf("begin\n"));
    expect(neu).toContain("/* 20261111429300 C1 : forme « schalter »");
    expect(sql).toContain("if position('20261111429300 C1' in v_def) > 0 then return; end if;");
    expect(sql).not.toMatch(/update public\.|insert into|delete from|create trigger|grant |revoke /i);
  });
});

// ⑤ train 34 : 429300 complète passe PAR-DESSUS 429305 déjà posée (branche m2/zero-material-ma-1111 seulement).
const F300 = "20261111429300_m2_material_ma_bewegungen_eng.sql";
describe.runIf(fs.existsSync(path.join(MIG, F300)))("429305 → 429300 → 429310, rejoués deux fois (train 34)", () => {
  it("⑤ aucune erreur, ① de 429300 sautée (un seul bloc marqué), aucun double effet au second tour", async () => {
    const db = await welt([F300, F305, F310, ...OHNE_T04]);
    await spielen(db, F305); await spielen(db, F300); await spielen(db, F310);
    const [d1, r1] = [await def(db), await regeln(db)];
    expect(d1.split("elsif v_form = 'schalter' then").length - 1).toBe(1);
    await spielen(db, F305); await spielen(db, F300); await spielen(db, F310);
    expect(await def(db)).toBe(d1);
    expect(await regeln(db)).toEqual(r1);
    const mat = r1.find((r) => r.muster === "state:material").r;
    expect(mat).toContain('"material.ma_bewegungen_eng"');
    expect(mat).toContain('"material.ma_nicht_erhalten"');
    await db.close();
  }, 900000);
});
