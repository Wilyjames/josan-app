// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-028 — la limite d'appels de assistent-ki /
//  kartenlink vit dans la base, par compte (migration 20261104031000).
//   ① edge_drossel_zaehlen : 3 sur 3 oui, le 4e non ; un autre compte, un
//     autre domaine : comptés à part ; hors fenêtre : de nouveau oui ;
//     authenticated n'appelle pas la fonction ; valeurs fausses : 22023 ;
//   ② le bloc g6:drossel des deux fonctions (identique) : la réponse de la
//     base fait foi ; base muette → la Map de l'instance, comme avant ;
//     deux « instances » (deux Map) partagent la limite par la base.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { transformWithOxc } from "vite";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const A = "00000000-0000-4000-8000-00000000a628", B = "00000000-0000-4000-8000-00000000b628";
const zaehlen = async (uid, bereich, max = 3, fenster = 600) =>
  (await q(`select public.edge_drossel_zaehlen($1, $2, $3, $4) r`, [uid, bereich, max, fenster]))[0].r;
const lies = (f) => fs.readFileSync(new URL(`../../../supabase/functions/${f}/index.ts`, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const block = (src) => src.slice(src.indexOf("// ---- g6:drossel"), src.indexOf("// ---- /g6:drossel"));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-028 · edge_drossel_zaehlen", () => {
  it("① 3 oui puis non ; autre compte / domaine à part ; hors fenêtre : oui", async () => {
    expect([await zaehlen(A, "kartenlink"), await zaehlen(A, "kartenlink"), await zaehlen(A, "kartenlink"), await zaehlen(A, "kartenlink")])
      .toEqual([true, true, true, false]);
    expect(await zaehlen(B, "kartenlink")).toBe(true);
    expect(await zaehlen(A, "assistent_ki")).toBe(true);
    await q(`update public.edge_drossel set am = now() - interval '11 minutes' where konto = $1 and bereich = 'kartenlink'`, [A]);
    expect(await zaehlen(A, "kartenlink")).toBe(true);
  });
  it("① authenticated ne l'appelle pas ; valeurs fausses : refus", async () => {
    expect((await q(`select has_function_privilege('authenticated', 'public.edge_drossel_zaehlen(uuid,text,int,int)', 'EXECUTE') x`))[0].x).toBe(false);
    await expect(zaehlen(A, "fremd")).rejects.toThrow(/ungültige/);
    await expect(zaehlen(A, "kartenlink", 0)).rejects.toThrow(/ungültige/);
    await expect(zaehlen(null, "kartenlink")).rejects.toThrow(/ungültige/);
  });
});

describe("AUD-BACK-G6-028 · le bloc g6:drossel des fonctions", async () => {
  const KI = lies("konfig"), KL = lies("kartenlink");
  const js = (await transformWithOxc(block(KI), "d.ts", { lang: "ts" })).code;
  const { drosselErlaubt } = new Function(js + "\nreturn { drosselErlaubt };")();
  const basis = (uid) => ({ rpc: async (_n, a) => {
    try { return { data: await zaehlen(uid ?? a.p_uid, a.p_bereich, a.p_max, a.p_fenster_s), error: null }; }
    catch (e) { return { data: null, error: { message: e.message } }; } } });

  it("② bloc identique dans les deux, l'ancienne Map n'est plus le juge", () => {
    expect(block(KI)).toBe(block(KL));
    expect(KI).not.toMatch(/zaehler\.get\(u\.user\.id\)/);
    expect(KL).not.toMatch(/zaehler\.get\(u\.user\.id\)/);
    expect(lies("assistent-ki")).not.toMatch(/drosselErlaubt|edge_drossel_zaehlen/);   // 24.12.2026, ordre du Chef : plus de plafond par personne pour Wily ; 25.12. : seulement une borne du jour sur la base de TEST
    expect(KL).toContain('drosselErlaubt(admin, u.user.id, "kartenlink", PLAFOND, zaehler, jetzt, FENSTER_MS)');
  });
  it("② deux instances (deux Map) partagent la limite par la base", async () => {
    const C = "00000000-0000-4000-8000-00000000c628";
    const m1 = new Map(), m2 = new Map();
    const r = [];
    for (let i = 0; i < 4; i++) r.push(await drosselErlaubt(basis(), C, "kartenlink", 3, i % 2 ? m2 : m1, Date.now(), 600000));
    expect(r).toEqual([true, true, true, false]);
  });
  it("② base muette (erreur, exception, pas de client) → la Map de l'instance", async () => {
    const m = new Map();
    const stumm = { rpc: async () => ({ data: null, error: { message: "timeout" } }) };
    const wirft = { rpc: async () => { throw new Error("netz"); } };
    const r = [];
    for (const c of [stumm, wirft, null, stumm]) r.push(await drosselErlaubt(c, "u", "kartenlink", 3, m, Date.now(), 600000));
    expect(r).toEqual([true, true, true, false]);
  });
});
