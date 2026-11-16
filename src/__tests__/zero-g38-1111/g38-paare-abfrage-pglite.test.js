// G38 · requête de comptage demandée par A (bus …42m6, 12.11 02:30Z), docs/schalter/konto-eine-fiche-ein-konto-paare.sql.
// Jouée sur la chaîne complète : forme de la sortie, pas de colonne identifiante. DATEN ERFUNDEN.
import fs from "node:fs";
import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
it("G38 · requête A (lecture seule, comptages seuls) : une fiche dispo:teamleiter+mitarbeiter ouverte, une fiche à un seul compte ignorée ; aucun id ni nom dans la sortie", async () => {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec("alter table auth.users add column if not exists email_confirmed_at timestamptz; alter table auth.users add column if not exists last_sign_in_at timestamptz");
  await db.exec(`insert into auth.users (id,email,email_confirmed_at) values ('00000000-0000-4000-8000-0000000000a1','a@x.test',now()),('00000000-0000-4000-8000-0000000000a2','b@x.test',now()),('00000000-0000-4000-8000-0000000000a3','c@x.test',null);
    insert into public.profiles (id,email,role,drole,mitarbeiter_id,aktiv) values ('00000000-0000-4000-8000-0000000000a1','a@x.test','mitarbeiter',null,'m01',true),('00000000-0000-4000-8000-0000000000a2','b@x.test','disposition','teamleiter','m01',true),('00000000-0000-4000-8000-0000000000a3','c@x.test','mitarbeiter',null,'m02',true);`);
  const sql = fs.readFileSync("docs/schalter/konto-eine-fiche-ein-konto-paare.sql", "utf8");
  const r = await db.query(sql.replace(/^begin transaction read only;|rollback;\s*$/gm, ""));
  expect(Object.keys(r.rows[0]).sort()).toEqual(["fiches", "fiches_2_aktive_offene", "konten_aktiv", "paar_fein", "paar_grob"]);
  expect(sql).toMatch(/^begin transaction read only;/m);
  expect(r.rows).toEqual([{ paar_grob: "dispo+mitarbeiter", paar_fein: "dispo:teamleiter+mitarbeiter", fiches: 1, fiches_2_aktive_offene: 1, konten_aktiv: expect.anything() }]);
}, 600000);
