// ============================================================
//  LENTEUR 06.11 · POINT 5a — LA CLÉ D'ARCHIVE `state:msgs_archiv` DEVANT LES
//  GARDES DU SERVEUR (PGlite, toutes les migrations, données inventées).
//  Ordre du coordinateur (06.11) : la clé doit être ACCEPTÉE pour les rôles
//  Dispo qui écrivent `state:msgs` (Plan senden) et REFUSÉE aux MA, en
//  lecture comme en écriture ; une vraie écriture passe tous les
//  déclencheurs d'app_state (schreibrechte, feldprojektion, kv_spiegel,
//  signal…) sans erreur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const ARCHIV = "state:msgs_archiv";
// La migration (BROUILLON, numéro à venir du coordinateur). Quand elle sera numérotée, elle est
// jouée par migrationsListe() et ce fichier disparaît : le banc garde alors son étape « avant » vide.
const BROUILLON = "docs/AUTOPILOT/VT2609/LAUF-4/TABLEAU/lenteur-brouillons/5a-msgs-archiv-ergaenzung.sql";
const U = (n) => `00000000-0000-4000-8000-0000005a${String(n).padStart(4, "0")}`;
const DISPO_ROLLEN = ["master", "chefin", "einsatzleiter", "teamleiter"];
const MA = U(99);
let db;

const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const urteil = (sub, key) => als(sub, async () => (await q("select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s", [key]))[0]);
async function schreiben(sub, key, wert) {
  return als(sub, async () => {
    try {
      await q(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
        on conflict (key) do update set value = excluded.value, updated_at = excluded.updated_at`, [key, JSON.stringify(wert)]);
      const n = (await q("select count(*)::int n from public.app_state where key = $1", [key]))[0].n;
      return { ok: true, n };
    } catch (e) { return { ok: false, code: e.code || null }; }
  });
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const m = (await q("insert into public.mitarbeiter (id, source_key, name) values (gen_random_uuid(), 'MA-5A', 'Archiv Probe') returning id"))[0].id;
  for (const [i, r] of DISPO_ROLLEN.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [U(i), `d${i}@l5a.test`]);
    await q("insert into public.profiles (id, email, role, drole, droles, aktiv) values ($1, $2, 'disposition', $3, '{}', true)", [U(i), `d${i}@l5a.test`, r]);
  }
  await q("insert into auth.users (id, email) values ($1, 'ma@l5a.test')", [MA]);
  await q("insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id, mitarbeiter_uuid) values ($1, 'ma@l5a.test', 'mitarbeiter', null, '{}', true, 'MA-5A', $2)", [MA, m]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("lenteur · 5a · state:msgs_archiv devant les gardes serveur", () => {
  it("SANS la migration : le verrou S1 refuse l'archive même au master (constat du 06.11)", async () => {
    if (!fs.existsSync(BROUILLON)) return;   // migration numérotée : déjà jouée
    expect(await urteil(U(0), ARCHIV)).toEqual({ l: true, s: false });
    expect((await schreiben(U(0), ARCHIV, [{ id: "vorher" }])).ok).toBe(false);
    await db.exec(fs.readFileSync(BROUILLON, "utf8"));
  });
  it("chaque rôle Dispo a sur l'archive EXACTEMENT les droits qu'il a sur state:msgs", async () => {
    for (const [i, r] of DISPO_ROLLEN.entries()) {
      const msgs = await urteil(U(i), "state:msgs"); const archiv = await urteil(U(i), ARCHIV);
      expect({ r, ...archiv }).toEqual({ r, ...msgs });
    }
  });
  it("les rôles Dispo qui écrivent state:msgs écrivent l'archive pour de vrai (tous les déclencheurs passent)", async () => {
    let schreiber = 0;
    for (const [i, r] of DISPO_ROLLEN.entries()) {
      if (!(await urteil(U(i), "state:msgs")).s) continue;
      schreiber++;
      const e = await schreiben(U(i), ARCHIV, [{ id: "x" + i, maId: "MA-5A", from: "dispo", planTag: "2026-11-02", text: "alt", rm: false }]);
      expect({ r, ...e }).toEqual({ r, ok: true, n: 1 });
    }
    expect(schreiber).toBeGreaterThan(0);
  });
  it("le MA ne lit NI n'écrit l'archive (les messages des autres y vivent)", async () => {
    expect(await urteil(MA, ARCHIV)).toEqual({ l: false, s: false });
    const e = await schreiben(MA, ARCHIV, [{ id: "ma", text: "x" }]);
    expect(e.ok).toBe(false);
    const sicht = await als(MA, async () => (await q("select count(*)::int n from public.app_state where key = $1", [ARCHIV]))[0].n);
    expect(sicht).toBe(0);
  });
});
