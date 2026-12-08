// ============================================================
//  M3 konto-fix 1208 — en base (PGlite, chaîne complète des migrations).
//   B1  ① le défaut : profil neuf écrit AVANT le retrait de l'ancien → uuid NULL
//          pour toujours ; dans l'ordre corrigé (retrait d'abord) → relié ;
//       ② la réparation 20261208005100 : relie le compte resté NULL, ne touche ni
//          une fiche visée par deux comptes, ni une fiche morte, ni un compte Dispo ;
//          rejouée : rien de plus ; l'inverse ne défait que ses paires.
//   B3  ③ glocke_empfaenger('ma:<id>') trouve le compte relié par uuid seul
//          (20261208005200) ; l'inverse rend le corps r35 (rouge témoin).
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import path from "node:path";

const REP = "20261208005100_konto_verknuepfung_reparieren.sql";
const GLO = "20261208005200_glocke_ma_auch_uuid.sql";
const inverse = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "rollback", f.replace(/\.sql$/, "_inverse.sql")), "utf8");
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
const U = (n) => `00000000-0000-4000-8000-00000c0f1${String(n).padStart(3, "0")}`;
const ma = async (sk) => (await eins("select id from public.mitarbeiter where source_key = $1", [sk]))?.id;
const link = async (n) => (await eins("select mitarbeiter_uuid from public.profiles where id = $1", [U(n)]))?.mitarbeiter_uuid ?? null;
async function konto(n, ref, rolle = "mitarbeiter") {
  await q("insert into auth.users (id, email) values ($1, $2)", [U(n), `kf-${n}@test`]);
  await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, $3, $4, $5)",
    [U(n), `kf-${n}@test`, rolle, rolle === "mitarbeiter" ? null : "plan", ref]);
}
const weg = (n) => q("delete from public.profiles where id = $1", [U(n)]);
const reparieren = () => spielen(db, REP);
const journal = async () => (await q("select payload from public.event_log where quelle_key = 'm3_konto_fix_1208_reparatur' order by am")).map((r) => r.payload);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  for (const [name, sk] of [["KF Eins", "kf1"], ["KF Zwei", "kf2"], ["KF Drei", "kf3"], ["KF Vier", "kf4"], ["KF Fuenf", "kf5"]])
    await q("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [name, sk]);
  await q("update public.mitarbeiter set deleted_at = now() where source_key = 'kf3'");
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("B1 · l'ordre de l'invitation", () => {
  it("① profil neuf AVANT le retrait de l'ancien : uuid NULL et il le reste (le défaut)", async () => {
    await konto(1, "kf1");                 // l'ancien compte (adresse mal tapée)
    expect(await link(1)).toBe(await ma("kf1"));
    await konto(2, "kf1");                 // le compte de l'adresse corrigée
    await weg(1);                          // `ersetzt`, APRÈS
    expect(await link(2)).toBeNull();
  });
  it("① ordre corrigé (retrait d'abord) : le compte neuf est relié", async () => {
    await konto(11, "kf2");
    await weg(11);
    await konto(12, "kf2");
    expect(await link(12)).toBe(await ma("kf2"));
  });
});

describe("B1 · ② la réparation 20261208005100", () => {
  it("relie le compte resté NULL ; laisse doublons, fiche morte, Dispo et sans id", async () => {
    await konto(21, "kf4"); await konto(22, "kf4");      // deux comptes sur une fiche
    await q("update public.profiles set mitarbeiter_uuid = null where id = $1", [U(21)]);
    await konto(23, "kf3");                               // fiche morte
    await konto(24, "kf5", "disposition");                // compte Dispo (hors réparation)
    await q("update public.profiles set mitarbeiter_uuid = null where id = $1", [U(24)]);
    await konto(25, null);
    await reparieren();
    expect(await link(2)).toBe(await ma("kf1"));
    expect(await link(21)).toBeNull();
    expect(await link(22)).toBeNull();
    expect(await link(23)).toBeNull();
    expect(await link(24)).toBeNull();
    expect(await link(25)).toBeNull();
    const j = await journal();
    expect(j.length).toBe(1);
    expect(j[0].paare).toEqual([{ profil: U(2), akte: await ma("kf1") }]);
  });
  it("rejouée : rien de plus, aucune seconde ligne de journal", async () => {
    await reparieren();
    expect((await journal()).length).toBe(1);
    expect(await link(2)).toBe(await ma("kf1"));
  });
  it("l'inverse ne défait que ses paires ; la réparation se rejoue ensuite", async () => {
    await db.exec(ohneSupabaseExtension(inverse(REP)));
    expect(await link(2)).toBeNull();
    expect(await link(12)).toBe(await ma("kf2"));          // posé par le déclencheur : pas touché
    await db.exec(ohneSupabaseExtension(inverse(REP)));    // rejouable
    await reparieren();
    expect(await link(2)).toBe(await ma("kf1"));
  });
  it("aucune suppression dans la migration ni dans l'inverse", () => {
    const sans = (t) => t.replace(/--[^\n]*/g, "");
    expect(sans(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", REP), "utf8"))).not.toMatch(/\bdelete\b/i);
    expect(sans(inverse(REP))).not.toMatch(/\bdelete\b/i);
  });
});

describe("B3 · ③ glocke_empfaenger('ma:<id>') et le compte relié par uuid", () => {
  it("un compte Disposition relié à kf5 par uuid seul reçoit la cloche de kf5", async () => {
    // le compte Dispo ne porte PAS l'id KV : seulement l'uuid (relié par « Umhängen » vers une autre graphie, ou à la main)
    await q("update public.profiles set mitarbeiter_id = null, mitarbeiter_uuid = $2, aktiv = true where id = $1", [U(24), await ma("kf5")]);
    expect(await link(24)).toBe(await ma("kf5"));
    const ids = async () => (await q("select public.glocke_empfaenger('ma:kf5') as id")).map((r) => r.id);
    expect(await ids()).toContain(U(24));
    // témoin rouge : le corps d'avant (r35, l'inverse) ne le trouvait pas
    await db.exec(ohneSupabaseExtension(inverse(GLO)));
    expect(await ids()).not.toContain(U(24));
    await spielen(db, GLO);
    expect(await ids()).toContain(U(24));
    // la branche par id KV reste : le compte Mitarbeiter de kf1 est toujours trouvé
    expect((await q("select public.glocke_empfaenger('ma:kf1') as id")).map((r) => r.id)).toContain(U(2));
    expect(await q("select public.glocke_empfaenger('ma:') as id")).toEqual([]);
  });
});
