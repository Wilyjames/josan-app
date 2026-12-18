// ============================================================
//  ROUGES 1218 (pose l) — 20261218460000 : la ligne tagesbericht_vertretungrpc#1 du catalogue posé, retirée (D2 relu la couvre
//  par d2_tagesbericht_vertretung_absagen#1), après le renvoi du plan des signaux. PGlite, arbre entier sans ce delta.
//   ① l'état posé : la ligne est là, le plan (vertretung_meldet) la cite ;
//   ② le delta : le plan suit le pas du code, la ligne part ; rien d'autre ne bouge ; = une base neuve = le code ;
//   ③ encore citée (un niveau du moteur posé sur ce pas) → elle RESTE ; rejouée : rien ;
//   ④ l'inverse rend l'état posé ; re-aller = après.
//  DONNÉES INVENTÉES (aucune donnée de personne).
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";
import { zeilen } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";
import { DELTAS_1218 } from "../../../../scripts/adapt-jumeau-1216/deltas-1218.mjs";

const NAME = "20261218460000_jumeau_katalog_vertretungrpc";
const MIG = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8");
const INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const ALT = "tagesbericht_vertretungrpc", NEU = "d2_tagesbericht_vertretung_absagen#1";
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const KAT = "select ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage from public.jumeau_katalog_1216 order by 1, 3";
const PLAN = "select typ, ablauf from public.signale_v2_plan order by 1";
const bild = async (db = W) => ({ katalog: (await db.query(KAT)).rows, plan: (await db.query(PLAN)).rows });
const hat = async () => (await q("select count(*)::int n from public.jumeau_katalog_1216 where ablauf_id = $1 and nr = 1", [ALT]))[0].n;
const sortiert = (xs) => xs.map(({ ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage }) => ({ ablauf_id, ablauf_name, nr, titel, profil, auch, frist_werktage }))
  .sort((a, b) => (a.ablauf_id < b.ablauf_id ? -1 : a.ablauf_id > b.ablauf_id ? 1 : a.nr - b.nr));

beforeAll(async () => { W = await weltAufbauen({ ohne: [`${NAME}.sql`] }); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261218460000 : tagesbericht_vertretungrpc#1 hors du catalogue posé", () => {
  let vorher, nach;
  it("① l'état posé : la ligne est là, le plan la cite (tagesbericht_weitergabe, _entschieden)", async () => {
    expect(DELTAS_1218.map((d) => d.migration)).toContain(NAME);
    expect(await hat()).toBe(1);
    expect((await q("select typ from public.signale_v2_plan where ablauf = $1 order by 1", [`${ALT}#1`])).map((r) => r.typ))
      .toEqual(["tagesbericht_weitergabe", "tagesbericht_weitergabe_entschieden"]);
    expect(zeilen().some((r) => r.ablauf_id === ALT)).toBe(false);
    expect(zeilen().some((r) => `${r.ablauf_id}#${r.nr}` === NEU)).toBe(true);
    vorher = await bild();
  });
  it("② le delta : le plan suit le pas du code, la ligne part ; rien d'autre ; = une base neuve = le code", async () => {
    await W.exec(MIG);
    nach = await bild();
    expect(await hat()).toBe(0);
    const p = (b) => Object.fromEntries(b.plan.map((r) => [r.typ, r.ablauf]));
    const geaendert = Object.keys(p(nach)).filter((t) => p(nach)[t] !== p(vorher)[t]).sort();
    expect(geaendert).toEqual(["tagesbericht_weitergabe", "tagesbericht_weitergabe_entschieden"]);
    for (const t of geaendert) expect(p(nach)[t]).toBe(NEU);
    expect(nach.katalog).toEqual(vorher.katalog.filter((r) => !(r.ablauf_id === ALT && r.nr === 1)));
    const neu = await weltAufbauen();
    try {
      const b = await bild(neu);
      expect(b).toEqual(nach);
      expect(sortiert(b.katalog)).toEqual(sortiert(zeilen()));
    } finally { await neu.close(); }
  }, 900000);
  it("③ rejouée : rien ; encore citée par un niveau du moteur → la ligne reste", async () => {
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
    await W.exec(INV);
    await q("insert into public.netz_motor_stufen (art, element, aktion, stufe, grund) values ('schritt', $1, 'alle', 1, 'Banc ROUGES 1218')", [`${ALT}#1`]);
    await W.exec(MIG);
    expect(await hat()).toBe(1);
    await W.exec("delete from public.netz_motor_stufen where grund = 'Banc ROUGES 1218'");   // banc seulement
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
  });
  it("④ l'inverse rend l'état posé ; re-aller = après ; le texte : une table où l'on retire, une où l'on rattache", async () => {
    await W.exec(INV);
    expect(await bild()).toEqual(vorher);
    await W.exec(MIG);
    expect(await bild()).toEqual(nach);
    const sql = MIG.replace(/^\s*--.*$/gm, "");
    expect([...sql.matchAll(/\bdelete\s+from\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["jumeau_katalog_1216"]);
    expect([...sql.matchAll(/\bupdate\s+public\.(\w+)/gi)].map((m) => m[1])).toEqual(["signale_v2_plan"]);
    expect(sql).not.toMatch(/\btruncate\b|\bdrop\b|\bcreate\b|\balter\b/i);
  });
});
