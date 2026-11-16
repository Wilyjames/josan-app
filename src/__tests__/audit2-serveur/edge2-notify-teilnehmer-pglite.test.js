// ============================================================
//  AUDIT2 SERVEUR · EDGE-2 (10.11.2026) — notify : « les Seinen » d'un
//  Mitarbeiter ne sont plus un échantillon de 1 000 lignes.
//
//  La fonction edge lisait chat_kv_nachrichten avec `.limit(1000)` sans ordre
//  (et PostgREST plafonne de toute façon à 1 000) : au-delà, un fil manquait et
//  l'avis légitime à un collègue recevait 403. 20261110110400 pose
//  notify_ma_teilnehmer (la base rend les interlocuteurs DISTINCTS) et un index
//  sur von_id ; la fonction edge l'appelle et garde l'ancien chemin en repli.
//
//  ① ② ③ : la fonction SQL sous un vrai Postgres (PGlite, toutes migrations).
//  ④ ⑤   : le câblage de la fonction edge (texte : elle ne se monte pas hors Deno).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";

const TS = readFileSync(path.join(process.cwd(), "supabase", "functions", "notify", "index.ts"), "utf8");
const KONTO = "00000000-0000-4000-8000-0000000e2001";   // le compte de l'expéditeur (inventé)
const KOLLEGE_ALT = "ma-e2-alt";
const KOLLEGE_NEU = "ma-e2-neu";
const FREMD = "ma-e2-fremd";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const partner = async (ids) => (await q("select public.notify_ma_teilnehmer($1::text[]) r", [ids]))[0].r.slice().sort();

beforeAll(async () => {
  db = await r32Base();
  // konv_id et von_id sont des colonnes CALCULÉES (quelle « chat:konv:<id> », daten.vonId) : on écrit la source.
  // fil A : 1 200 messages de l'expéditeur (sous son Mitarbeiter-id), 1 de l'ancien collègue
  await q(`insert into public.chat_kv_nachrichten (quelle, teil, eintrag_id, daten)
           select 'chat:konv:e2-A', 'a', 'a-' || g, jsonb_build_object('vonId', 'ma-e2-ich', 'ts', g::text) from generate_series(1, 1200) g`);
  await q(`insert into public.chat_kv_nachrichten (quelle, teil, eintrag_id, daten)
           values ('chat:konv:e2-A', 'a', 'a-k', jsonb_build_object('vonId', $1::text, 'ts', '0'))`, [KOLLEGE_ALT]);
  // fil B, récent : le nouveau collègue écrit, l'expéditeur répond UNE fois (sous son compte)
  await q(`insert into public.chat_kv_nachrichten (quelle, teil, eintrag_id, daten) values
           ('chat:konv:e2-B', 'b', 'b-1', jsonb_build_object('vonId', $1::text, 'ts', '1')),
           ('chat:konv:e2-B', 'b', 'b-2', jsonb_build_object('vonId', $2::text, 'ts', '2'))`, [KOLLEGE_NEU, KONTO]);
  // fil C : un étranger, sans l'expéditeur ; et deux lignes hors fil (konv_id nul)
  await q(`insert into public.chat_kv_nachrichten (quelle, teil, eintrag_id, daten) values
           ('chat:konv:e2-C', 'c', 'c-1', jsonb_build_object('vonId', $1::text, 'ts', '1')),
           ('state:e2-ohne-faden', 'c', 'c-2', jsonb_build_object('vonId', 'ma-e2-ich', 'ts', '1')),
           ('state:e2-ohne-faden', 'c', 'c-3', jsonb_build_object('vonId', 'ma-e2-niemand', 'ts', '1'))`, [FREMD]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("audit2 EDGE-2 · notify_ma_teilnehmer", () => {
  it("① 1 200 messages dans un fil n'effacent pas le fil récent : les deux collègues sont rendus", async () => {
    expect(await partner([KONTO, "ma-e2-ich"])).toEqual([KONTO, KOLLEGE_ALT, "ma-e2-ich", KOLLEGE_NEU].sort());
  });

  it("② rien de plus : ni l'étranger d'un autre fil, ni les lignes sans fil ; liste vide sans identifiant", async () => {
    const r = await partner([KONTO, "ma-e2-ich"]);
    expect(r).not.toContain(FREMD);
    expect(r).not.toContain("ma-e2-niemand");
    expect(await partner([])).toEqual([]);
    expect(await partner(null)).toEqual([]);
    expect(await partner(["ma-e2-inconnu"])).toEqual([]);
  });

  it("③ service_role seul ; l'index sur von_id existe", async () => {
    const p = await q(`select has_function_privilege('authenticated', p.oid, 'EXECUTE') a, has_function_privilege('anon', p.oid, 'EXECUTE') n,
                              has_function_privilege('service_role', p.oid, 'EXECUTE') s, p.prosecdef d, p.proconfig c
                         from pg_proc p where p.proname = 'notify_ma_teilnehmer'`);
    expect(p).toEqual([{ a: false, n: false, s: true, d: true, c: ['search_path=""'] }]);
    const i = await q("select indexdef from pg_indexes where schemaname = 'public' and indexname = 'chat_kv_nachrichten_von_idx'");
    expect(i.length).toBe(1);
    expect(i[0].indexdef).toMatch(/\(von_id\) WHERE \(von_id IS NOT NULL\)/);
  });
});

describe("audit2 EDGE-2 · le câblage de la fonction edge", () => {
  const a = TS.indexOf("if (maBrauchtTeilnehmer(an, ich)) {");
  const b = TS.indexOf("if (!maDarf(an, ich, teilnehmer, zielMa))");
  const block = TS.slice(a, b);

  it("④ la base est demandée d'abord, avec les identifiants de l'expéditeur", () => {
    expect(a).toBeGreaterThan(-1);
    expect(b).toBeGreaterThan(a);
    expect(block).toContain('admin.rpc("notify_ma_teilnehmer", { p_ids: meine })');
    expect(block.indexOf("notify_ma_teilnehmer")).toBeLessThan(block.indexOf('.from("chat_kv_nachrichten")'));
  });

  it("⑤ l'ancien chemin n'est plus que le repli d'un appel qui échoue (migration pas encore posée)", () => {
    const sonst = block.indexOf("} else {");
    expect(sonst).toBeGreaterThan(-1);
    expect(block.indexOf("if (!partnerFehler && Array.isArray(partner))")).toBeLessThan(sonst);
    expect(block.indexOf('.from("chat_kv_nachrichten")'), "les lectures tronquées vivent dans le repli").toBeGreaterThan(sonst);
  });
});
