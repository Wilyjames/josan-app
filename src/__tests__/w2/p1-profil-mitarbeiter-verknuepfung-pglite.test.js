// ============================================================
//  P1 (audit Welle 2, 27.10.2026) — LE COMPTE TROUVE SA FICHE.
//
//  Production : profiles.mitarbeiter_uuid = 0/98, eigene_mitarbeiter_id()
//  null pour tous. Ce banc prouve, sur PGlite :
//   ① la règle (profil_mitarbeiter_ziel) : id KV → fiche par ma_von_source
//     (aussi « ma:<id> »), fiche vivante, cible UNIQUE — deux comptes sur une
//     fiche : aucun des deux ;
//   ② les déclencheurs : un compte neuf est lié ; une fiche qui naît après le
//     compte le rattrape ; une fiche supprimée détache ; un uuid posé
//     explicitement est gardé ; eigene_mitarbeiter_id() rend la fiche ;
//   ③ le script : trockenlauf compté par cas, --erwartet faux → rien,
//     écriture → liens + sauvegarde + journal ; second passage refusé ;
//     retour → null, sauvegarde retirée ;
//   ④ deux comptes sur une fiche, un seul connecté : le connecté est lié,
//     l'autre reste sans lien ; réenregistrer le profil lié garde le lien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import * as P from "../../../supabase/nur-produktion/20261027_profile_mitarbeiter_verknuepfen.mjs";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
const U = (n) => `00000000-0000-4000-8000-0000000p1${String(n).padStart(3, "0")}`.replace("p", "a");
const ma = async (sk) => (await eins("select id from public.mitarbeiter where source_key = $1", [sk]))?.id;
const link = async (n) => (await eins("select mitarbeiter_uuid from public.profiles where id = $1", [U(n)])).mitarbeiter_uuid;
async function konto(n, ref, rolle = "mitarbeiter") {
  await q("insert into auth.users (id, email) values ($1, $2)", [U(n), `p1-${n}@test`]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $3, $4)",
    [U(n), `p1-${n}@test`, rolle, ref]);
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  // la colonne de Supabase que le décor ne pose pas (le script la lit)
  await db.exec("alter table auth.users add column if not exists last_sign_in_at timestamptz");
  for (const [name, sk] of [["P1 Eins", "r1"], ["P1 Zwei", "ma:r2"], ["P1 Drei", "r3"], ["P1 Vier", "r4"]])
    await q("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [name, sk]);
  await q("update public.mitarbeiter set deleted_at = now() where source_key = 'r4'");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("P1 · la règle et les déclencheurs", () => {
  it("① cible unique, « ma:<id> », fiche supprimée, deux comptes sur une fiche", async () => {
    await konto(1, "r1");
    await konto(2, "r2");
    await konto(3, "r3");
    await konto(4, "r3");
    await konto(5, "r4");
    await konto(6, "nirgends");
    await konto(7, null, "dispo");
    expect(await link(1)).toBe(await ma("r1"));
    expect(await link(2)).toBe(await ma("ma:r2"));
    // le premier compte sur r3 a été lié à sa création ; le second ne l'est pas
    expect(await link(3)).toBe(await ma("r3"));
    expect(await link(4)).toBeNull();
    expect(await eins("select public.profil_mitarbeiter_ziel($1, 'r3') z", [U(3)])).toEqual({ z: null });
    expect(await link(5)).toBeNull();
    expect(await link(6)).toBeNull();
    expect(await link(7)).toBeNull();
  });

  it("② fiche née après le compte, fiche supprimée, uuid explicite, eigene_mitarbeiter_id", async () => {
    await konto(8, "r8");
    expect(await link(8)).toBeNull();
    await q("insert into public.mitarbeiter (name, source_key) values ('P1 Acht', 'r8')");
    expect(await link(8)).toBe(await ma("r8"));

    await q("update public.mitarbeiter set deleted_at = now() where source_key = 'r8'");
    expect(await link(8)).toBeNull();

    await q("update public.profiles set mitarbeiter_id = 'r1-neu', mitarbeiter_uuid = $2 where id = $1", [U(6), await ma("r1")]);
    expect(await link(6)).toBe(await ma("r1"));
    await q("update public.profiles set mitarbeiter_id = 'nirgends', mitarbeiter_uuid = null where id = $1", [U(6)]);

    const claims = JSON.stringify({ sub: U(1), role: "authenticated" });
    await q("select set_config('request.jwt.claims', $1, false)", [claims]);
    expect((await eins("select public.eigene_mitarbeiter_id() m")).m).toBe(await ma("r1"));
    await q("select set_config('request.jwt.claims', '', false)");
  });
});

describe("P1 · le script des comptes existants", () => {
  it("③ trockenlauf, garde --erwartet, écriture, second passage, retour", async () => {
    // l'état de la Production : aucun lien (une écriture de mitarbeiter_uuid seul ne déclenche pas trg_06)
    await db.exec("update public.profiles set mitarbeiter_uuid = null");
    const fall = async () => Object.fromEntries((await q(P.trockenSql())).map((z) => [z.fall, z.n]));
    const vor = await fall();
    expect(vor).toMatchObject({ verknuepfen: 2, mehrdeutig: 2, ohne_treffer: 3 });
    expect(vor.ohne_ref).toBeGreaterThanOrEqual(1);

    expect(await fehler(db.exec(P.anwendenSql({ erwartet: 3 })))).toMatch(/trockenlauf en comptait 3/);
    expect(await link(1)).toBeNull();
    expect((await eins(`select to_regclass('${P.SICHERUNG}') t`)).t).toBeNull();

    await db.exec(P.anwendenSql({ erwartet: 2 }));
    expect(await link(1)).toBe(await ma("r1"));
    expect(await link(2)).toBe(await ma("ma:r2"));
    expect(await link(3)).toBeNull();
    expect(await link(4)).toBeNull();
    expect((await eins(`select count(*)::int n from ${P.SICHERUNG}`)).n).toBe(2);
    expect((await eins("select count(*)::int n from public.event_log where quelle_key = 'p1_profile_mitarbeiter_verknuepfen'")).n).toBe(2);
    expect(await fall()).toMatchObject({ schon_richtig: 2 });
    expect(await fehler(db.exec(P.anwendenSql({ erwartet: 0 })))).toMatch(/déjà passée/);

    await db.exec(P.ROLLBACK_SQL);
    expect(await link(1)).toBeNull();
    expect((await eins(`select to_regclass('${P.SICHERUNG}') t`)).t).toBeNull();
  });

  it("④ doublon, après le premier passage : le compte connecté est lié par --nachtrag, le lien survit", async () => {
    // la Production le 27.10 : premier passage fait, un doublon dont un seul compte s'est connecté
    await db.exec(P.anwendenSql({ erwartet: 2 }));
    await q("update auth.users set last_sign_in_at = now() where id = $1", [U(3)]);
    const fall = async () => Object.fromEntries((await q(P.trockenSql())).map((z) => [z.fall, z.n]));
    const vor = await fall();
    expect(vor).toMatchObject({ schon_richtig: 2, verknuepfen: 1, doppel_ungenutzt: 1 });
    expect(vor.mehrdeutig).toBeUndefined();

    expect(await fehler(db.exec(P.anwendenSql({ erwartet: 1 })))).toMatch(/déjà passée/);
    await db.exec(P.anwendenSql({ erwartet: 1, sicherung: P.SICHERUNG_NACHTRAG }));
    expect(await link(3)).toBe(await ma("r3"));
    expect(await link(4)).toBeNull();

    // réenregistrer les profils avec le même id KV ne déplace rien (20261027030100)
    await q("update public.profiles set mitarbeiter_id = 'r3' where id = $1", [U(3)]);
    expect(await link(3)).toBe(await ma("r3"));
    await q("update public.profiles set mitarbeiter_id = 'r3' where id = $1", [U(4)]);
    expect(await link(4)).toBeNull();

    // chaque passage a son retour
    await db.exec(P.rollbackSql(P.SICHERUNG_NACHTRAG));
    expect(await link(3)).toBeNull();
    expect(await link(1)).toBe(await ma("r1"));
    await db.exec(P.ROLLBACK_SQL);
    expect(await link(1)).toBeNull();
  });
});
