// ============================================================
//  AUDIT-DROITS A6 (mineur, dépend des données) — trg_62_profil_folgt_austritt
//  (s2_profile_austritt_abgleichen) désactive TOUT profil relié à une fiche sortie, quel que soit
//  son rôle. Un Teamleiter (mitarbeiter.write, policy mitarbeiter_schreiben) qui pose ou sort une
//  fiche dont le source_key = le `mitarbeiter_id` d'un compte Dispo (ex. la GF qui est aussi
//  salariée) désactive ce compte plus haut placé. Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "./_welt.js";

let db;
beforeAll(async () => {
  db = await weltAufbauen();
  await db.query("update public.profiles set mitarbeiter_id = 'gf-x' where id = $1", [KONTEN.chefin.sub]);
}, 600000);
afterAll(async () => db && db.close());

it("témoin : la GF (aktiv) porte mitarbeiter_id gf-x", async () => {
  expect((await db.query("select aktiv from public.profiles where id = $1", [KONTEN.chefin.sub])).rows[0].aktiv).not.toBe(false);
});
it("A6 (ROUGE) : le Teamleiter pose une fiche gf-x sortie → la GF reste active", async () => {
  const r = await als(db, "teamleiter", async () => {
    try { await db.query("insert into public.mitarbeiter (name, source_key, aktiv) values ('Fiche GF', 'gf-x', false)"); return "ok"; }
    catch (e) { return e.code; }
  });
  const aktiv = (await db.query("select aktiv from public.profiles where id = $1", [KONTEN.chefin.sub])).rows[0].aktiv;
  console.log(`[A6] insert TL → ${r} ; GF aktiv = ${aktiv}`);
  expect(aktiv).not.toBe(false);
});
it("témoin (admin-a5) : un compte Mitarbeiter sur une fiche sortie est toujours désactivé", async () => {
  await db.query("insert into public.mitarbeiter (name, source_key, aktiv) values ('Fiche Bert', 'bert-b', false)");
  expect((await db.query("select aktiv from public.profiles where id = $1", [KONTEN.ma2.sub])).rows[0].aktiv).toBe(false);
});
