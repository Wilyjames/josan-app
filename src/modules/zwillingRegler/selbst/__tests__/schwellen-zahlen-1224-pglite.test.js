// ============================================================
//  Z4 (24.12.2026) — 20261224003800_schwellen_vom_administrator_1224, sur l'arbre ENTIER des migrations (PGlite).
//   ① clé AUS : 10, 30 et 5 comme hier, même avec des valeurs gardées ; portes 55000
//   ② droits : l'Administrator seul (planspiel:rechte_1223 AN) ; bornes ; Stufe 4 jamais sous Stufe 3
//   ③ AN : la valeur réglée décide, le journal dit avant et après ; revenir aux valeurs d'aujourd'hui rend la réponse d'hier
//   ④ inverse : les deux corps d'hier à l'octet, portes fermées, rien d'effacé
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const NAME = "20261224003800_schwellen_vom_administrator_1224", MIG = lies(`supabase/migrations/${NAME}.sql`), INV = lies(`supabase/rollback/${NAME}_inverse.sql`);
const CLE = "zwilling:schwellen_admin_1224", AUFGABE = "d7cfba763f";   // « Aufgabe überfällig » : une ligne avec Schwelle
let W, H, gestern;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      if (k === "service") await db.exec("set local role service_role");
      else {
        await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: "anon" } : { sub: KONTEN[k].sub, role: "authenticated" })]);
        await db.exec(`set local role ${k === "anon" ? "anon" : "authenticated"}`);
      }
      const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(o)]);
  const verlauf = async (n) => { await q("delete from public.zwilling_autonomie_messung where katalog_id = $1", [AUFGABE]);
    await q("insert into public.zwilling_autonomie_messung (katalog_id, ergebnis) select $1, 'ausgefuehrt' from generate_series(1, $2::int)", [AUFGABE, n]);
    return (await q("select public.zwilling_autonomie_verlauf($1) r", [AUFGABE]))[0].r; };
  const messwert = async () => (await q("select public.zwilling_stufe5_messwert($1) r", [AUFGABE]))[0].r;
  const setzen = (k, s, w) => als(k, "select public.zwilling_schwelle_setzen($1, $2, 'Banc') r", [s, w]);
  const lesen = (k) => als(k, "select public.zwilling_schwellen_lesen() r");
  const text = async () => (await q("select p.proname, pg_get_functiondef(p.oid) t, p.proacl::text a from pg_proc p where p.oid in ('public.zwilling_autonomie_verlauf(text)'::regprocedure, 'public.zwilling_stufe5_messwert(text)'::regprocedure) order by 1"));
  return { q, als, schalter, verlauf, messwert, setzen, lesen, text };
};

beforeAll(async () => {
  W = await weltAufbauen(); H = helfer(W);
  await H.schalter({ "zwilling:regler_1213": "an", "zwilling:stufe5_1213": "an", "planspiel:rechte_1223": "an" });
  for (let i = 1; i <= 3; i += 1) await H.q(`insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, offen, erste_am, letzte_am, geschlossen_am)
    values ($1, 'kompass', 'banc_z4', 'aufgabe_ueberfaellig', 'Banc', false, now() - interval '3 days', now() - interval '2 days', now() - interval '2 days')`, [`banc_z4:${i}`]);
  await W.exec(INV); gestern = await H.text();
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("les trois nombres de l'Administrator", () => {
  it("l'inverse rend hier (nombres en dur), la migration se rejoue sans rien changer de plus, droits des deux corps inchangés", async () => {
    expect(gestern[0].t).toContain("a >= 30"); expect(gestern[1].t).toContain("'mindestens', 5"); for (const x of gestern) expect(x.t).not.toContain("zwilling_schwelle_zahl");
    await W.exec(MIG); const neu = await H.text(); for (const x of neu) expect(x.t).toContain("zwilling_schwelle_zahl"); expect(neu.map((x) => x.a)).toEqual(gestern.map((x) => x.a));
    await W.exec(MIG); expect(await H.text()).toEqual(neu); await W.exec(INV); expect(await H.text()).toEqual(gestern); await W.exec(MIG);
    expect((await H.q("select count(*)::int n from public.tabellen_klassen where tabelle = 'zwilling_schwelle_zahl'"))[0].n).toBe(1);
  });
  it("clé AUS : 10, 30 et 5, même avec d'autres valeurs gardées ; les portes répondent 55000", async () => {
    await H.q("insert into public.zwilling_schwelle_zahl (schluessel, wert) values ('stufe3_faelle', 2), ('stufe5_faelle', 1)");
    expect(await H.verlauf(9)).toEqual({ ausgefuehrt: 9, korrigiert: 0, fehler: 0, erlaubt: 2 }); expect((await H.verlauf(10)).erlaubt).toBe(3); expect((await H.verlauf(29)).erlaubt).toBe(3); expect(await H.verlauf(30)).toEqual({ ausgefuehrt: 30, korrigiert: 0, fehler: 0, erlaubt: 4 });
    expect(await H.messwert()).toMatchObject({ anzahl: 3, vorschlag: null, mindestens: 5 });
    expect(await H.lesen("master")).toBe("55000"); expect(await H.setzen("master", "stufe3_faelle", 12)).toBe("55000");
    await H.q("delete from public.zwilling_schwelle_zahl");
  });
  it("AN, rien de réglé : la même réponse qu'hier ; l'Administrator seul règle ; hors bornes refusé", async () => {
    await H.schalter({ [CLE]: "an" });
    expect(await H.verlauf(30)).toEqual({ ausgefuehrt: 30, korrigiert: 0, fehler: 0, erlaubt: 4 });
    const l = await H.lesen("master"); expect(l.darf).toBe(true); expect(l.zahlen.map((z) => [z.schluessel, z.wert, z.standard])).toEqual([["stufe3_faelle", 10, 10], ["stufe4_faelle", 30, 30], ["stufe5_faelle", 5, 5]]);
    expect((await H.lesen("chefin")).darf).toBe(false);
    for (const k of ["chefin", "einsatzleiter", "ma", "ohne", "anon"]) expect(await H.setzen(k, "stufe3_faelle", 12), k).toBe("42501");
    for (const k of ["ma", "ohne", "anon"]) expect(await H.lesen(k), k).toBe("42501");
    for (const [s, w] of [["stufe3_faelle", 0], ["stufe5_faelle", 501], ["stufe3_faelle", null], ["fremd", 5]]) expect(await H.setzen("master", s, w), `${s} ${w}`).toBe("22023");
    expect(await H.setzen("master", "stufe3_faelle", 31)).toBe("23514"); expect(await H.setzen("master", "stufe4_faelle", 9)).toBe("23514");
    expect(await H.als("master", "select count(*) r from public.zwilling_schwelle_zahl")).toBe("42501"); expect(await H.als("master", "select public.zwilling_schwelle_zahl('stufe3_faelle') r")).toBe("42501");
  });
  it("la valeur réglée décide ; le journal dit avant et après ; revenir à 10, 30 et 5 rend la réponse d'hier", async () => {
    expect(await H.setzen("master", "stufe3_faelle", 12)).toMatchObject({ wert: 12, vorher: 10, geaendert: true }); expect(await H.setzen("master", "stufe3_faelle", 12)).toMatchObject({ geaendert: false });
    expect(await H.verlauf(11)).toEqual({ ausgefuehrt: 11, korrigiert: 0, fehler: 0, erlaubt: 2, faelle_3: 12, faelle_4: 30 }); expect((await H.verlauf(12)).erlaubt).toBe(3);
    await H.setzen("master", "stufe5_faelle", 3); expect(await H.messwert()).toMatchObject({ anzahl: 3, vorschlag: 24, mindestens: 3 });
    const j = await H.q("select art, ziel, vorher, nachher, grund, von_profil from public.zwilling_regler_verlauf where ziel like 'zahl:%' order by id"); expect(j).toHaveLength(2);
    expect(j[0]).toMatchObject({ art: "autonomie", ziel: "zahl:stufe3_faelle", vorher: { titel: "10 Fälle" }, nachher: { titel: "12 Fälle" }, grund: "Banc" });
    await H.setzen("master", "stufe3_faelle", 10); await H.setzen("master", "stufe5_faelle", 5); expect(await H.verlauf(10)).toEqual({ ausgefuehrt: 10, korrigiert: 0, fehler: 0, erlaubt: 3 });
  });
  it("l'inverse : portes fermées, valeurs et journal gardés", async () => {
    const vor = (await H.q("select (select count(*) from public.zwilling_schwelle_zahl)::int a, (select count(*) from public.zwilling_regler_verlauf)::int b"))[0];
    await W.exec(INV); expect(await H.lesen("master")).toBe("42501"); expect(await H.setzen("master", "stufe3_faelle", 12)).toBe("42501"); expect((await H.verlauf(10)).erlaubt).toBe(3);
    expect((await H.q("select (select count(*) from public.zwilling_schwelle_zahl)::int a, (select count(*) from public.zwilling_regler_verlauf)::int b"))[0]).toEqual(vor);
  });
});
