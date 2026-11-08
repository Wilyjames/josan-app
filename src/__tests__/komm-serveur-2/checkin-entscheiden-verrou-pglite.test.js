// ============================================================
//  08.11.2026 · LAUF 4 · B.ks2-r — lot komm-serveur-2, DELTA (C 9nou / C.rel-trig fnq1) —
//  20261108270600 (numéro PROVISOIRE, A donne le définitif) :
//  team_checkin_pruefung_entscheiden verrouille la ligne ma_checkin_status (for update)
//  AVANT team_checkin_zeile, comme team_checkin_korrigieren.
//  ① le corps (pg_proc) : le verrou précède le premier appel à team_checkin_zeile
//  ② le verrou est réellement pris : après la décision, la ligne porte la transaction (xmax)
//  ③ rien d'autre ne bouge : SECURITY DEFINER, search_path '', EXECUTE (anon non, authenticated oui)
//  Mutant à la fin (sans verrou → rouge). Rouge sans 270600 (KS2_ROT=1). Tout est INVENTÉ.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe } from "../bugs947/l15/_pglite-dekor.js";

export const VERROU = "20261108270600_team_checkin_entscheiden_verrou.sql";
const ROT = process.env.KS2_ROT === "1";
const FN = "public.team_checkin_pruefung_entscheiden(text, text, text)";
const VERA = { sub: "00000000-0000-4000-8000-000027060001", email: "vera.verwaltung@ks2r.test", name: "Vera Verwaltung" };
const REF = "2026-W45:4:6:anna-a";
const START = new Date(Date.now() - 3 * 3600e3);
const plus = (min) => new Date(START.getTime() + min * 60e3).toISOString();
const LOCK_RE = /from\s+public\.ma_checkin_status\b[^;]*\bfor\s+update/i;
let db;

const koerper = async () => (await eins(db, `select pg_get_functiondef('${FN}'::regprocedure) as d`)).d;
// le verrou précède-t-il le premier appel à team_checkin_zeile ?
function verrouAvantZeile(def) {
  const m = LOCK_RE.exec(def);
  const z = def.indexOf("public.team_checkin_zeile(");
  return Boolean(m) && z > 0 && m.index < z;
}
// décide korr comme Vera dans une transaction ouverte ; renvoie si la ligne de check-in porte la transaction
async function verrouPris(korr, def = null) {
  await db.exec("begin");
  try {
    if (def) await db.exec(def);
    await db.query("insert into public.team_checkin_korrekturen (id, profile_id, zuweisung_ref, feld, alt, neu, grund, akteur) values ($1, $2, $3, 'vor_ort', $4, $5, 'Grund', $6)",
      [korr, KONTEN.anna.sub, REF, plus(10), plus(12), KONTEN.tom.sub]);
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: VERA.sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const r = (await db.query(`select ${FN.replace("(text, text, text)", "")}($1, 'uebernommen', null) r`, [korr])).rows[0].r;
    await db.exec("reset role");
    expect(r.neu).toBe(true);
    const x = await eins(db, "select (s.xmax::text::bigint = txid_current() % 4294967296) as mein from public.ma_checkin_status s where s.profile_id = $1 and s.zuweisung_ref = $2",
      [KONTEN.anna.sub, REF]);
    return x.mein;
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  if (!ROT) expect(migrationsListe()).toContain(VERROU);
  db = await weltAufbauen({ ohne: ROT ? [VERROU] : [] });
  await db.query("insert into auth.users (id, email) values ($1, $2)", [VERA.sub, VERA.email]);
  await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', $3, true)", [VERA.sub, VERA.email, VERA.name]);
  await db.query("insert into public.ma_checkin_status (profile_id, zuweisung_ref, mitarbeiter_id, baustelle, start_am, unterwegs_am, vor_ort_am, feierabend_am, minuten) values ($1, $2, 'anna-a', 'Baustelle Nord', $3, $4, $5, null, 10)",
    [KONTEN.anna.sub, REF, plus(0), plus(-30), plus(10)]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("① le corps de la fonction (pg_proc)", () => {
  it("select … from ma_checkin_status … for update, sur la ligne de la correction, AVANT team_checkin_zeile", async () => {
    const def = await koerper();
    expect(def).toMatch(/from public\.ma_checkin_status s where s\.profile_id = k\.profile_id and s\.zuweisung_ref = k\.zuweisung_ref for update/);
    expect(verrouAvantZeile(def)).toBe(true);
  });
});

describe("② le verrou est pris", () => {
  it("après « übernommen », la ligne de check-in porte la transaction de la décision (xmax)", async () => {
    expect(await verrouPris("korr_v001")).toBe(true);
  });
});

describe("③ rien d'autre ne bouge", () => {
  it("SECURITY DEFINER, search_path vide, EXECUTE : authenticated et service_role oui, anon et public non", async () => {
    const p = await eins(db, `select p.prosecdef, p.proconfig, has_function_privilege('anon', p.oid, 'execute') anon,
      has_function_privilege('authenticated', p.oid, 'execute') au, has_function_privilege('service_role', p.oid, 'execute') sr,
      exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) pub from pg_proc p where p.oid = '${FN}'::regprocedure`);
    expect(p.prosecdef).toBe(true);
    expect(p.proconfig).toEqual(['search_path=""']);
    expect([p.anon, p.au, p.sr, p.pub]).toEqual([false, true, true, false]);
  });
});

describe("mutant", () => {
  it("sans le verrou : le corps ne le montre plus, et la ligne n'est pas verrouillée", async () => {
    const def = await koerper();
    const ohne = def.replace(LOCK_RE, "from public.ma_checkin_status s where false");
    expect(ohne).not.toBe(def);
    expect(verrouAvantZeile(ohne)).toBe(false);
    expect(await verrouPris("korr_v002", ohne)).toBe(false);
  });
});
