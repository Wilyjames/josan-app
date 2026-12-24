// ============================================================
//  n°105 · LOT 15 · fix:v2_ja_veraltet_1220 (compte 3, 20.12.2026) — LA MIGRATION ÉCRITE (jamais posée par le lot), jouée sous un
//  vrai Postgres (PGlite, toutes les migrations du dépôt, puis le fichier du besoin) :
//   ① clé AUS : le Ja d'hier (wartet_ja → faellig) ; les RPC neuves → 55000 ; ② clé AN : même brouillon → Ja accepté ; brouillon
//   changé → ja_ungueltig_am posé une fois, statut et brouillon intacts ; Ja tombé ou version différente → PT409 (les deux portes) ;
//   ③ Mitarbeiter → 42501 ; ④ inverse : le Ja d'hier au caractère près, colonne retirée ; re-aller.
//  Données INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code } from "../../../__tests__/m2-s-droits/_welt.js";

const B = path.join(process.cwd(), "docs/plan-1217/compte3/besoins");
const ALLER = fs.readFileSync(path.join(B, "fix-v2-ja-veraltet-1220.sql"), "utf8");
const INVERSE = fs.readFileSync(path.join(B, "fix-v2-ja-veraltet-1220_inverse.sql"), "utf8");
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(o)]);
const auftrag = async (schluessel, entwurf) => (await q(`insert into public.zwilling_auftraege (schluessel, geste, ablauf, schritt, entwurf, stufe, status)
  values ($1, 'b.bett', 'B.plan', null, $2::jsonb, 3, 'wartet_ja') returning id`, [schluessel, JSON.stringify(entwurf)]))[0].id;
const rpc = (wer, sql, p) => als(W, wer, () => W.query(sql, p));
const status = async (id) => (await q("select status, entwurf, ja_ungueltig_am from public.zwilling_auftraege where id = $1", [id]))[0];
const E = { baustelle: "B-7", naechte: 3 };

beforeAll(async () => {
  W = await weltAufbauen();
  // le bureau agit sous la clé du Regler (zwilling:regler_1213), allumée en production : sans elle, ses portes refusent 55000 avant tout le reste
  await schalter({ "zwilling:regler_1213": "an", "concept:vernetzung_1217": "an", "vernetzung:ausfuehrer_1217": "an" });
  await W.exec(ALLER);
}, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("① clé AUS", () => {
  it("le Ja d'hier passe ; les RPC neuves → 55000", async () => {
    const id = await auftrag("banc:ja:1", E);
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja_entwerten($1, $2::jsonb)", [id, JSON.stringify({ naechte: 9 })]))).toBe("55000");
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja_version($1, $2::jsonb)", [id, JSON.stringify(E)]))).toBe("55000");
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja($1)", [id]))).toBe("ok");
    expect((await status(id)).status).toBe("faellig");
  });
});

describe("② clé AN", () => {
  it("même brouillon : Ja de la version vue accepté", async () => {
    await schalter({ "fix:v2_ja_veraltet_1220": "an" });
    const id = await auftrag("banc:ja:2", E);
    const r = await rpc("chefin", "select public.zwilling_auftrag_ja_entwerten($1, $2::jsonb) r", [id, JSON.stringify({ naechte: 3, baustelle: "B-7" })]);
    expect(r.rows[0].r.ja_ungueltig).toBe(false);
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja_version($1, $2::jsonb)", [id, JSON.stringify(E)]))).toBe("ok");
    expect((await status(id)).status).toBe("faellig");
  });
  it("brouillon changé : le Ja tombe (une fois), statut et brouillon intacts ; les deux portes du Ja → PT409", async () => {
    const id = await auftrag("banc:ja:3", E);
    const r = await rpc("chefin", "select public.zwilling_auftrag_ja_entwerten($1, $2::jsonb) r", [id, JSON.stringify({ ...E, naechte: 4 })]);
    expect(r.rows[0].r.ja_ungueltig).toBe(true);
    const s = await status(id);
    expect(s.status).toBe("wartet_ja"); expect(s.entwurf).toEqual(E); expect(s.ja_ungueltig_am).not.toBe(null);
    await rpc("chefin", "select public.zwilling_auftrag_ja_entwerten($1, $2::jsonb)", [id, JSON.stringify({ ...E, naechte: 5 })]);
    expect((await status(id)).ja_ungueltig_am).toEqual(s.ja_ungueltig_am);
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja_version($1, $2::jsonb)", [id, JSON.stringify(E)]))).toBe("PT409");
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja($1)", [id]))).toBe("PT409");
    expect((await status(id)).status).toBe("wartet_ja");
  });
  it("version différente de celle stockée : PT409", async () => {
    const id = await auftrag("banc:ja:4", E);
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja_version($1, $2::jsonb)", [id, JSON.stringify({ ...E, naechte: 9 })]))).toBe("PT409");
  });
  it("Mitarbeiter et anon : 42501", async () => {
    const id = await auftrag("banc:ja:5", E);
    expect(await code(rpc("ma", "select public.zwilling_auftrag_ja_version($1, $2::jsonb)", [id, JSON.stringify(E)]))).toBe("42501");
    expect(await code(rpc("anon", "select public.zwilling_auftrag_ja_entwerten($1, $2::jsonb)", [id, JSON.stringify(E)]))).toBe("42501");
  });
});

describe("④ inverse, re-aller", () => {
  it("inverse : le Ja d'hier ; colonne et RPC retirées ; re-aller passe", async () => {
    await W.exec(INVERSE);
    const id = await auftrag("banc:ja:6", E);
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja($1)", [id]))).toBe("ok");
    expect(await q("select column_name from information_schema.columns where table_name = 'zwilling_auftraege' and column_name = 'ja_ungueltig_am'")).toEqual([]);
    expect(await code(rpc("chefin", "select public.zwilling_auftrag_ja_version($1, $2::jsonb)", [id, JSON.stringify(E)]))).toBe("42883");
    await W.exec(ALLER);
    expect((await status(id)).ja_ungueltig_am).toBe(null);
  });
});
