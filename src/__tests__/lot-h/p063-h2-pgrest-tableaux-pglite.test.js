// ============================================================
//  P063-H2 (parcours 063, 11.11.2026) — LA PORTE REST DU MONDE DE BANC ET LES TABLEAUX.
//  scripts/r33/boot-bank/pgrest.mjs passait en JSON tout tableau qui n'était pas fait de chaînes : chaque lecture par
//  rpc/kv_tabellen_lesen_versioniert (p_versionen bigint[]) rendait 400 « malformed array literal "[1]" », et l'app
//  se repliait sur le KV — le monde de banc ne jouait jamais la lecture versionnée. Corrigé au LOT H : un tableau part
//  en tableau quand le PARAMÈTRE déclaré en est un, en JSON sinon (comme PostgREST).
//  Rouge avant (① 400), vert après. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";

let db, rest;
const master = KONTEN.find((k) => k.drole === "master");
const rpc = async (name, args) => { const r = await rest.rpc(name, master.id, JSON.stringify(args), {}); return { status: r.status, body: r.body ? JSON.parse(r.body) : null }; };

beforeAll(async () => {
  ({ db } = await weltBauen());
  rest = new PgRest(db, new Map());
  await db.exec(`
    create function public.lot_h_echo(p_json jsonb, p_zahlen int[], p_worte text[], p_wert jsonb default null) returns jsonb language sql as
      $$ select jsonb_build_object('json', p_json, 'zahlen', to_jsonb(p_zahlen), 'worte', to_jsonb(p_worte), 'wert', p_wert) $$;
    grant execute on function public.lot_h_echo(jsonb, int[], text[], jsonb) to authenticated;
  `);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("P063-H2 · la porte REST du monde de banc passe les tableaux selon le type du paramètre", () => {
  it("① kv_tabellen_lesen_versioniert (text[], bigint[]) répond 200, plus 400 « malformed array literal »", async () => {
    const r = await rpc("kv_tabellen_lesen_versioniert", { p_keys: ["plan:index"], p_versionen: [1] });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    const sans = await rpc("kv_tabellen_lesen_versioniert", { p_keys: ["plan:index"], p_versionen: [0] });
    expect(sans.status).toBe(200);
  });
  it("② un tableau de nombres vers int[], de chaînes vers text[] ; vers jsonb, tout tableau reste du JSON", async () => {
    const r = await rpc("lot_h_echo", { p_json: [1, 2, 3], p_zahlen: [4, 5], p_worte: ["a", "b"], p_wert: ["x", "y"] });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body).toEqual({ json: [1, 2, 3], zahlen: [4, 5], worte: ["a", "b"], wert: ["x", "y"] });
  });
  it("③ objets et tableaux d'objets vers jsonb : inchangé", async () => {
    const r = await rpc("lot_h_echo", { p_json: { a: [1, { b: 2 }] }, p_zahlen: [], p_worte: [], p_wert: [{ id: 1 }] });
    expect(r.status, JSON.stringify(r.body)).toBe(200);
    expect(r.body).toEqual({ json: { a: [1, { b: 2 }] }, zahlen: [], worte: [], wert: [{ id: 1 }] });
  });
});
