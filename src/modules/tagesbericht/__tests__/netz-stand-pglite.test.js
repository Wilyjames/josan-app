// ============================================================
//  NETZ — « Netz-Stand » (20261129900700, M3 axma / t28p) : le moteur tourne-t-il ? Par le dépôt CLIENT, contre la vraie base.
//  Monde de la matrice RLS (droits de PRODUCTION, toutes les migrations), chaque appel dans la session REST du compte.
//   ① clé tagesbericht:netz absente : 42501 pour tous ;
//   ② allumée : la Leitung lit { letzter_lauf, letzter_aufruf, letzter_grund, zaehler, offen } — et RIEN d'autre (ni
//      edge_url, ni glocken_bis) ; le Büro, un Mitarbeiter, un compte inactif : 42501 ;
//   ③ compteurs : nombres seulement (texte, booléen, objet, clé illisible : écartés) ;
//   ④ l'écran : le bloc pour la Leitung seule ; un refus ou une erreur ne montre rien ;
//   ⑤ definer + search_path ; rejouable ; l'inverse retire la fonction, rien d'autre ; ni DELETE ni droit sur une table.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { netzRepository, _bancNetzClientSetzen, standText } from "../netzVorschlaege.js";
import NetzVorschlaege from "../components/NetzVorschlaege.jsx";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261129900700_netz_stand.sql"), "utf8");
const INV = fs.readFileSync(path.join(process.cwd(), "supabase/rollback/20261129900700_netz_stand_inverse.sql"), "utf8");
const URL = "https://abcdefghijklmnopqrst.supabase.co/functions/v1/netz-vorschlaege";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const client = (k) => ({
  async rpc(name, args) {
    const keys = Object.keys(args || {});
    const sql = `select public.${name}(${keys.map((a, i) => `${a} => $${i + 1}`).join(", ")}) r`;
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, keys.map((a) => args[a])))[0].r;
      await db.exec("commit");
      return { data: r, error: null };
    } catch (e) { await db.exec("rollback"); return { data: null, error: { code: e.code, message: e.message } }; }
  },
});
const als = (k) => { _bancNetzClientSetzen(client(k)); return netzRepository; };
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`,
[JSON.stringify({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": an ? "an" : "aus" })]);

beforeAll(async () => {
  db = await weltAufbauen();
  await schalter(false);
  await q(`update public.tagesbericht_netz_uhr set edge_url = $1, glocken_bis = '2026-11-29T01:00:00Z', letzter_aufruf = '2026-11-29T01:20:40Z',
    letzter_lauf = '2026-11-29T01:20:58Z', letzter_grund = 'gelaufen',
    letzte_zaehler = '{"neu":1,"schon_da":13,"ungueltig":0,"abgewiesen":0,"links":161,"gekappt":false,"version":"x","tief":{"a":1},"Böse":3}'::jsonb
    where id = 1`, [URL]);
  await q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, draht_id, stufe, stand) values
    ('starten', 'fahrzeug', null, 'fuhrpark:tuev_faellig:fz1.20261215', 'ereignis:fuhrpark:tuev_faellig', 'S96', 1, 'offen'),
    ('starten', 'arbeitsunfall', null, 'arbeitsunfall:u1', 'glocke:arbeitsunfall', 'S07', 1, 'offen'),
    ('starten', 'arbeitsunfall', null, 'arbeitsunfall:u9', 'glocke:arbeitsunfall', 'S07', 1, 'verworfen')`);
}, 900_000);
afterAll(async () => { _bancNetzClientSetzen(null); await db?.close(); });

describe("NETZ · Netz-Stand (Leitung seule)", () => {
  it("① clé éteinte : 42501 pour tous", async () => {
    for (const k of ["chefin", "lnb", "ma"]) expect((await als(k).stand()).code, k).toBe("42501");
  });

  it("② allumée : la Leitung lit le stand, rien d'autre ; Büro, Mitarbeiter, inactif : 42501", async () => {
    await schalter(true);
    const st = await als("chefin").stand();
    expect(Object.keys(st).sort()).toEqual(["letzter_aufruf", "letzter_grund", "letzter_lauf", "offen", "zaehler"]);
    expect(st).toMatchObject({ letzter_grund: "gelaufen", offen: 2 });
    expect(new Date(st.letzter_lauf).toISOString()).toBe("2026-11-29T01:20:58.000Z");
    const roh = JSON.stringify(st);
    expect(roh).not.toContain("supabase.co");
    expect(roh).not.toMatch(/glocken_bis|edge_url|fz1|arbeitsunfall|S96/);
    for (const k of ["lnb", "ma", "inaktiv"]) expect((await als(k).stand()).code, k).toBe("42501");
  });

  it("③ compteurs : des nombres seulement", async () => {
    const { zaehler } = await als("chefin").stand();
    expect(zaehler).toEqual({ abgewiesen: 0, links: 161, neu: 1, schon_da: 13, ungueltig: 0 });
  });

  it("④ l'écran : « Netz-Stand » pour la Leitung, jamais pour le Büro ; un refus ne montre rien", async () => {
    const st = await als("chefin").stand();
    const p = { modelle: [], funktionen: [], start: [], repo: {} };
    const leitung = renderToStaticMarkup(createElement(NetzVorschlaege, { ...p, darfEntscheiden: true, startStand: st }));
    expect(leitung).toContain('data-anker="tagesbericht.netz.stand"');
    expect(leitung).toContain("Netz-Stand: letzter Lauf 29.11.2026, 02:20 · Lauf geschrieben · offen 2 · neu 1 · schon da 13 · ungültig 0 · abgewiesen 0 · Verknüpfungen 161");
    const buero = renderToStaticMarkup(createElement(NetzVorschlaege, { ...p, start: [{ id: "x", tun: "starten", ablauf_id: "a", anlass: "a:b", quelle: "glocke:a" }], startStand: st }));
    expect(buero).not.toContain("Netz-Stand");
    expect(standText(await als("lnb").stand())).toBeNull();
    expect(standText(null)).toBeNull();
    expect(standText({ zaehler: {}, offen: 0 })).toEqual({ lauf: "noch keiner", grund: "", zahlen: "offen 0" });
  });

  it("⑤ definer + search_path ; rejouable ; inverse ; ni DELETE ni droit sur une table", async () => {
    const d = (await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.proname = 'tagesbericht_netz_stand'"))[0];
    expect(d).toEqual({ d: true, c: ["search_path=\"\""] });
    const ex = (r) => q("select has_function_privilege($1, 'public.tagesbericht_netz_stand()', 'execute') x", [r]).then((x) => x[0].x);
    expect(await ex("anon")).toBe(false);
    for (const r of ["authenticated", "anon"]) {
      expect((await q("select has_table_privilege($1, 'public.tagesbericht_netz_uhr', 'select') x", [r]))[0].x, r).toBe(false);
    }
    await db.exec(INV);
    expect((await q("select to_regprocedure('public.tagesbericht_netz_stand()') f"))[0].f).toBeNull();
    expect((await als("chefin").stand()).fehler).toBeTruthy();
    await db.exec(MIG); await db.exec(MIG);
    expect((await als("chefin").stand()).offen).toBe(2);
    const code = MIG.replace(/--.*$/gm, "");
    expect(code).not.toMatch(/\bdelete\s+from\b|\bdrop\s+|\bupdate\s+public\.|\binsert\s+into\b|\bgrant\s+[a-z, ]+\s+on\s+(table\s+)?public\./i);
    expect(code).not.toMatch(/edge_url|glocken_bis|lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
  });
});
