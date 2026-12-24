// ============================================================
//  n°105 · LOT 14 · concept:v2_dossier_mehrere_auftraege_1220 (compte 3, 20.12.2026) — LA MIGRATION ÉCRITE (jamais posée par le
//  lot), jouée sous un vrai Postgres (PGlite, toutes les migrations du dépôt, puis le fichier du besoin) :
//   ① clés absentes → 55000 ; ② notes : un ordre existant à la bonne clé → noté ; clé d'ordre étrangère → 22023 ; une opération
//   déjà notée n'est pas réécrite ; ③ lecture avec l'état de l'ordre par jointure ; ④ Mitarbeiter → 42501 ; table fermée ;
//   ⑤ inverse puis re-aller.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../../../../__tests__/m2-s-droits/_welt.js";

const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
const ALLER = fs.readFileSync(path.join(B, "concept-v2-dossier-mehrere-auftraege-1220.sql"), "utf8");
const INVERSE = fs.readFileSync(path.join(B, "concept-v2-dossier-mehrere-auftraege-1220_inverse.sql"), "utf8");
const ID = "ent-00000000000000c1";
let W, AUTO, FREMD, NOTIZ;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const melden = (wer, ops) => als(W, wer, () => W.query("select public.zwilling_entscheidung_operationen_melden($1, 'o1', $2::jsonb) r", [ID, JSON.stringify(ops)]));
const lesen = (wer) => als(W, wer, async () => (await W.query("select public.zwilling_entscheidung_operationen_lesen(array[$1]) r", [ID])).rows[0].r);
const auftrag = async (schluessel) => (await q(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, entwurf, stufe, status)
  values ($1, 'f.auto', 'B.plan', '{}'::jsonb, 3, 'wartet_ja') returning id`, [schluessel]))[0].id;

beforeAll(async () => {
  W = await weltAufbauen();
  // le bureau agit sous la clé du Regler (zwilling:regler_1213), allumée en production : sans elle, ses portes refusent 55000 avant tout le reste
  await schalter({ "zwilling:regler_1213": "an" });
  await q("insert into public.zwilling_entscheidungen (id, objekt, phase) values ($1, 'Baustelle B-7', 'gespeichert')", [ID]);
  AUTO = await auftrag(`v2dossier:${ID}:o1:auto`);
  NOTIZ = await auftrag(`v2dossier:${ID}:o1:notiz`);
  FREMD = await auftrag("v2dossier:ent-ffffffffffffffff:o1:auto");
  await W.exec(ALLER);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① clés", () => {
  it("sans les deux clés : 55000", async () => {
    expect(await code(melden("chefin", [{ op: "auto", status: "gesendet", auftrag_id: AUTO }]))).toBe("55000");
    await schalter({ "concept:v2_dossier_1218": "an", "concept:v2_dossier_mehrere_auftraege_1220": "an" });
  });
});

describe("② notes", () => {
  it("ordre à la bonne clé → noté ; clé étrangère ou statut inconnu → 22023 ; une opération déjà notée n'est pas réécrite", async () => {
    expect(await code(melden("chefin", [{ op: "auto", status: "gesendet", auftrag_id: FREMD }]))).toBe("22023");
    expect(await code(melden("chefin", [{ op: "auto", status: "fertig" }]))).toBe("22023");
    expect(await code(melden("chefin", Array.from({ length: 13 }, (_, i) => ({ op: `o${i}`, status: "ausgesetzt" }))))).toBe("22023");
    const r = await melden("chefin", [{ op: "auto", status: "gesendet", auftrag_id: AUTO }, { op: "bett", status: "abgelehnt" }, { op: "notiz", status: "ausgesetzt", auftrag_id: NOTIZ }]);   // l'ordre d'une autre opération (AUTO) serait refusé 22023 : la clé porte l'opération
    expect(r.rows[0].r.neu).toBe(3);
    const r2 = await melden("chefin", [{ op: "auto", status: "abgelehnt" }]);
    expect(r2.rows[0].r.neu).toBe(0);
    expect(await q("select op, status, auftrag_id from public.zwilling_entscheidung_operationen order by op")).toEqual([
      { op: "auto", status: "gesendet", auftrag_id: AUTO }, { op: "bett", status: "abgelehnt", auftrag_id: null }, { op: "notiz", status: "ausgesetzt", auftrag_id: null }]);
  });
});

describe("③ lecture", () => {
  it("l'état de l'ordre lu par jointure", async () => {
    const r = await lesen("chefin");
    expect(r[ID].find((x) => x.op === "auto")).toEqual({ op: "auto", option: "o1", status: "gesendet", auftrag_status: "wartet_ja" });
    expect(r[ID].find((x) => x.op === "bett").auftrag_status).toBe(null);
  });
});

describe("④ droits", () => {
  it("Mitarbeiter, anon : 42501 ; table fermée ; les tables des dossiers et des ordres non modifiées", async () => {
    expect(await code(melden("ma", [{ op: "x", status: "ausgesetzt" }]))).toBe("42501");
    expect(await code(als(W, "anon", () => W.query("select public.zwilling_entscheidung_operationen_lesen(array['x'])")))).toBe("42501");
    expect(await code(als(W, "chefin", () => W.query("select * from public.zwilling_entscheidung_operationen")))).toBe("42501");
    expect((await q("select phase from public.zwilling_entscheidungen where id = $1", [ID]))[0].phase).toBe("gespeichert");
    expect((await q("select status from public.zwilling_auftraege where id = $1", [AUTO]))[0].status).toBe("wartet_ja");
  });
});

describe("⑤ inverse, re-aller", () => {
  it("inverse : table et RPC retirées, ordres gardés ; re-aller : vide", async () => {
    await W.exec(INVERSE);
    expect(await q("select to_regclass('public.zwilling_entscheidung_operationen') t")).toEqual([{ t: null }]);
    expect((await q("select count(*)::int n from public.zwilling_auftraege where id = $1", [AUTO]))[0].n).toBe(1);
    await W.exec(ALLER);
    expect(await lesen("chefin")).toEqual({});
  });
});
