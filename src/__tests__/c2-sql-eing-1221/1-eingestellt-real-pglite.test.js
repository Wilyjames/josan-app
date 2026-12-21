// ============================================================
//  C2-SQL-EING P1 (21.12.2026) — 20261221900000_planspiel_eingestellt_real sur l'arbre ENTIER (PGlite).
//  DONNÉES INVENTÉES (Ablauf « banc », comptes de banc _welt.js). Aucune base réelle.
//   ① le fichier : aucune table, aucun DELETE ; l'inverse n'efface aucune ligne ;
//   ② clé AUS : niveaux (global, domaines, chaque ligne du catalogue) et Frist d'une étape = monde SANS le fichier ;
//      corps de netz_motor_vorgang_oeffnen = celui d'hier, la seule greffe eing:1 en plus ;
//   ③ clé AN : rien de réglé → global 4 (plafonds gardés), étape sans frist_werktage → 2 Werktage ; un global réglé reste ;
//   ④ gestes f2b : f2b:1 se pose et se retire sur le corps greffé (avant ou après la pose du fichier) ;
//   ⑤ l'inverse rend les corps d'hier à l'octet ; le fichier est rejouable.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const DATEI = "20261221900000_planspiel_eingestellt_real.sql";
const MIG = fs.readFileSync(`supabase/migrations/${DATEI}`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${DATEI.replace(".sql", "_inverse.sql")}`, "utf8");
const CLE = "planspiel:eingestellt_real_1221";
const NETZ = "public.netz_motor_vorgang_oeffnen(text,integer,text,text,text,uuid)";
const LISTE = "public.zwilling_f2b_greffen_liste()";
const WERT = "public.zwilling_selbst_wert(text)";
const DOM = ["netz", "plan", "terrain", "ln", "geld", "res", "verw", "komm", "lohn"];
const ABLAUF = "banc_eing_1221";
let W; let B;
const q = (db, sql, p) => db.query(sql, p).then((r) => r.rows);
const def = async (db, fn) => (await q(db, "select pg_get_functiondef(to_regprocedure($1)) d", [fn]))[0].d;
const schalter = (db, o) => q(db, `insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
const ohne = (db, k) => q(db, "update public.app_config set value = value - $1 where key = 'read_from'", [k]);
async function service(db, sql) {
  await db.exec("begin");
  try {
    await q(db, "select set_config('request.jwt.claims', $1, true)", [J({ role: "service_role" })]);
    await db.exec("set local role service_role");
    const r = (await q(db, sql))[0].r;
    await db.exec("commit");
    return r;
  } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
}

/** Les niveaux et la Frist d'une étape, mesurés dans une transaction annulée (rien ne reste). */
async function messen(db, { leer = false } = {}) {
  await db.exec("begin");
  try {
    const r = {};
    if (leer) {   // « rien de réglé » : les réglages (le seed en pose deux) ôtés dans la transaction annulée
      await db.exec("set local session_replication_role = replica");
      await db.exec("delete from public.zwilling_selbststaendigkeit; delete from public.zwilling_autonomie");
      await db.exec("set local session_replication_role = origin");
    }
    r.global = (await q(db, "select public.zwilling_selbst_wert('global') v"))[0].v;
    r.ablaeufe = (await q(db, "select public.zwilling_selbst_wert('ablaeufe') v"))[0].v;
    r.dom = (await q(db, "select d, public.autopilot_stufe(d) s from unnest($1::text[]) d order by d", [DOM])).map((x) => [x.d, x.s]);
    r.zeilen = (await q(db, `select k.id, public.zwilling_selbst_stufe_mit(k.id, null) s, public.zwilling_autonomie_grenze(k.id) g
      from public.zwilling_katalog k order by k.id`)).map((x) => [x.id, x.s, x.g]);
    await q(db, "insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, 'Banc EING', 1, $2::jsonb) on conflict do nothing",
      [ABLAUF, J([{ nr: 1, titel: "ohne Frist", funktion_id: "banc-f" }, { nr: 2, titel: "mit Frist", funktion_id: "banc-f", frist_werktage: 3 }])]);
    const heute = (await q(db, "select public.netz_perf_heute()::text h"))[0].h;
    const frist = async (nr) => {
      const id = (await q(db, "select public.netz_motor_vorgang_oeffnen($1, $2, $3, null, 'dossier', null) r", [ABLAUF, nr, `banc-${nr}`]))[0].r;
      if (!id) return null;
      const f = (await q(db, "select frist::text f from public.netz_motor_vorgaenge where id = $1", [id]))[0].f;
      const wt = (await q(db, "select n from generate_series(0, 10) n where public.netz_motor_werktage_plus($1::date, n)::text = $2 order by n limit 1", [heute, f]))[0];
      return wt ? wt.n : `? ${f}`;
    };
    r.frist1 = await frist(1);
    r.frist2 = await frist(2);
    return r;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  [W, B] = await Promise.all([weltAufbauen(), weltAufbauen({ ohne: [DATEI] })]);
}, 1800000);
afterAll(async () => { await W?.close(); await B?.close(); });

describe("① le fichier", () => {
  it("aucune table, aucun DELETE, aucune paie ; l'inverse n'efface aucune ligne", () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete\s+from|truncate|insert\s+into|update\s+public)\b/i);
    expect(code).not.toMatch(/\b(drop|alter|create)\s+table\b/i);
    expect(code).not.toMatch(/public\.lohn/i);
    expect(INV).not.toMatch(/\b(delete\s+from|truncate|drop\s+table)\b/i);
  });
});

describe(CLE, () => {
  it("② clé AUS : mêmes niveaux, même Frist que le monde sans le fichier ; corps d'hier + eing:1", async () => {
    await ohne(W, CLE); await ohne(B, CLE);
    for (const leer of [true, false]) expect(await messen(W, { leer }), `leer=${leer}`).toEqual(await messen(B, { leer }));
    const a = await messen(W, { leer: true }); const b = await messen(B, { leer: true });
    expect(a.zeilen.length).toBeGreaterThan(0);
    expect(a.global).toBeNull();
    expect(a.frist1).toBe(0);
    expect(a.frist2).toBe(3);
    expect(a).toEqual(b);
    const neu = await def(W, NETZ); const alt = await def(B, NETZ);
    expect(neu).not.toBe(alt);
    expect(neu.split("/* eing:1 */")).toHaveLength(2);
    expect(neu.replace("else public.zwilling_schritt_frist_standard() end/* eing:1 */", "else 0 end")).toBe(alt);
    const l = await def(W, LISTE);
    expect(l.split("/* eing:1 */")).toHaveLength(3);
    expect(l.replaceAll("else public.zwilling_schritt_frist_standard() end/* eing:1 */", "else 0 end")).toBe(await def(B, LISTE));
    console.log(`[EING P1] AUS : global ${a.global}, Frist ${a.frist1}/${a.frist2}, ${a.zeilen.length} lignes = monde sans le fichier`);
  });

  it("③ clé AN : global 4 (plafonds gardés), Frist 2 ; un global réglé reste prioritaire", async () => {
    await schalter(W, { [CLE]: "an" });
    const aus = await messen(B, { leer: true });
    const a = await messen(W, { leer: true });
    expect(aus.global).toBeNull();
    expect(a.global).toBe(4);
    expect(a.ablaeufe).toBeNull();
    for (const [d, s] of a.dom) expect([d, s]).toEqual([d, d === "lohn" ? null : 4]);
    let n = 0;
    for (const [i, s, g] of a.zeilen) {
      const alt = aus.zeilen.find((z) => z[0] === i)[1];
      if (alt !== 2) expect(s, i).toBe(alt);                    // seul un 2 d'hier peut bouger (le 2 littéral)
      else expect([2, Math.min(4, g ?? 5)], i).toContain(s);    // 2 fixe (art) ou 4 sous le plafond
      if (s !== alt) n += 1;
    }
    expect(n).toBeGreaterThan(0);
    for (const [i, s, g] of a.zeilen) if (g != null) expect(s, i).toBeLessThanOrEqual(g);   // plafonds gardés
    // un global réglé (le seed du banc : 4 ; ici 1) reste prioritaire
    expect({ ...(await messen(W)), frist1: "-" }).toEqual({ ...(await messen(B)), frist1: "-" });   // niveaux du seed = hier
    await W.exec("begin");
    try {
      await q(W, "insert into public.zwilling_selbststaendigkeit (bereich, stufe, version) values ('global', 1, 99)");
      expect((await q(W, "select public.zwilling_selbst_wert('global') v"))[0].v).toBe(1);
    } finally { await W.exec("rollback"); }
    expect(a.frist1).toBe(2);
    expect(a.frist2).toBe(3);
    expect(await service(W, "select public.zwilling_eingestellt_real_an() r")).toBe(true);
    const n4 = a.zeilen.filter((z) => z[1] === 4).length;
    console.log(`[EING P1] AN : global ${a.global}, Frist ${a.frist1}/${a.frist2}, ${n4}/${a.zeilen.length} lignes au niveau 4`);
    await ohne(W, CLE);
  });

  it("④ gestes f2b : f2b:1 posée et retirée sur le corps greffé, avant ou après le fichier", async () => {
    const F = { "zwilling:fristen_wirken_1213": "an", "zwilling:leitstand_voll_1213": "an" };
    // a) fichier posé, puis le geste
    await schalter(W, F);
    const vor = await def(W, NETZ);
    const g = await service(W, "select public.zwilling_f2b_anwenden() r");
    expect(g.gesetzt).toContain("/* f2b:1 */");
    const mit = await def(W, NETZ);
    expect(mit).toContain("/* eing:1 */, 'werktage'), 0))/* f2b:1 */");
    expect((await service(W, "select public.zwilling_f2b_zurueck() r")).entfernt).toContain("/* f2b:1 */");
    expect(await def(W, NETZ)).toBe(vor);
    // b) le geste d'abord (monde sans le fichier), puis le fichier, puis le retour, puis l'inverse
    await schalter(B, F);
    const hier = await def(B, NETZ);
    const hierL = await def(B, LISTE);
    expect((await service(B, "select public.zwilling_f2b_anwenden() r")).gesetzt).toContain("/* f2b:1 */");
    await B.exec(MIG);
    expect(await def(B, NETZ)).toBe(mit);
    expect((await service(B, "select public.zwilling_f2b_zurueck() r")).entfernt).toContain("/* f2b:1 */");
    expect(await def(B, NETZ)).toBe(vor);
    await B.exec(INV);
    expect(await def(B, NETZ)).toBe(hier);
    expect(await def(B, LISTE)).toBe(hierL);
    await ohne(W, "zwilling:fristen_wirken_1213"); await ohne(W, "zwilling:leitstand_voll_1213");
    await ohne(B, "zwilling:fristen_wirken_1213"); await ohne(B, "zwilling:leitstand_voll_1213");
  });

  it("⑤ rejouable ; l'inverse rend les corps d'hier à l'octet et retire les aides", async () => {
    const vor = await def(W, NETZ);
    await W.exec(MIG);
    expect(await def(W, NETZ)).toBe(vor);
    await W.exec(INV);
    for (const fn of [NETZ, LISTE, WERT]) expect(await def(W, fn), fn).toBe(await def(B, fn));
    const weg = await q(W, "select to_regprocedure('public.zwilling_schritt_frist_standard()') a, to_regprocedure('public.zwilling_eingestellt_real_an()') b");
    expect(weg[0]).toEqual({ a: null, b: null });
    await W.exec(INV);   // rejouable
    await schalter(W, { [CLE]: "an" });
    expect(await messen(W)).toEqual(await messen(B));   // inverse posé : la clé n'a plus d'effet
    await ohne(W, CLE);
    await W.exec(MIG);
    expect(await def(W, NETZ)).toBe(vor);
  });
});
