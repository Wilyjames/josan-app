// ============================================================
//  12.11.2026 — Fiche d'allumage de komm:antraege_ansicht = « eigene »
//  (docs/schalter/komm-antraege-eigene-allumage.md). Ce banc lit les blocs SQL
//  de la fiche TELS QUELS et les joue contre PGlite (toutes les migrations + seed,
//  droits de production) :
//   · les blocs de lecture ne changent rien (app_config, app_state, role_permissions) ;
//   · 1a voit la migration 431180 ; 1c donne exactement les 7 rôles ;
//   · 3 (allumer) puis 4 donnent « eigene » et les 7 rôles réduits, données inchangées ;
//   · 6 (retour) remet la clé absente.
//  Monde inventé. PGlite seulement : AUCUN réseau, AUCUN navigateur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ALLE_PROFILE } from "../../lib/roles.js";

const FICHE = path.join(process.cwd(), "docs/schalter/komm-antraege-eigene-allumage.md");
const SIEBEN = ["fahrgemeinschaft", "fuhrpark", "kraftstoff", "materialwirtschaft", "projektmanager", "statistiker", "unterkunft"];
const ANTRAEGE = [
  { id: "al-1", name: "Person Eins", maId: "m-1", typ: "urlaub", status: "eingereicht", detail: "Motiv eins" },
  { id: "al-2", name: "Person Zwei", typ: "krank", status: "eingereicht", fileId: "f-au", grund: "Grund" },
  { id: "al-3", name: "Person Drei", maId: "m-3", typ: "urlaub", status: "genehmigt" },
];

const KURZ_NUR = ["unterkunft", "fahrgemeinschaft", "statistiker", "kraftstoff", "fuhrpark", "material", "projektmanager"];
const KONTEN = Object.fromEntries(ALLE_PROFILE.map((d, i) => [d, `00000000-0000-4000-8000-0000431181${String(i + 1).padStart(2, "0")}`]));

let db;
const BLOECKE = [];
const stand = async () => JSON.stringify((await db.query(`select
  (select jsonb_agg(c order by key) from public.app_config c) a,
  (select jsonb_agg(jsonb_build_object('k', key, 'v', value) order by key) from public.app_state) b,
  (select count(*) from public.role_permissions) c`)).rows[0]);
const spielenBlock = async (i) => (await db.exec(BLOECKE[i])).filter((r) => r.fields && r.fields.length).map((r) => r.rows);

beforeAll(async () => {
  const md = fs.readFileSync(FICHE, "utf8");
  for (const m of md.matchAll(/```sql\n([\s\S]*?)```/g)) BLOECKE.push(m[1]);
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await db.query("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
  await db.query("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(ANTRAEGE)]);
  for (const [d, id] of Object.entries(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@al1112.test`]);
    await db.query("insert into public.profiles (id, email, role, drole, aktiv, mitarbeiter_id, name) values ($1, $2, 'disposition', $3, true, $4, $5)",
      [id, `${d}@al1112.test`, d, "m-" + d, "Person " + d]);
  }
  await db.exec("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await db.exec("update public.app_config set value = value - 'komm:antraege_ansicht' where key = 'read_from'");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("fiche d'allumage komm:antraege_ansicht = « eigene »", () => {
  it("① la fiche a ses 5 blocs SQL : préconditions, comptage, allumer, preuve, retour", () => {
    expect(BLOECKE.length).toBe(5);
    expect(BLOECKE[2]).toMatch(/"komm:antraege_ansicht": "eigene"/);
    expect(BLOECKE[4]).toMatch(/value - 'komm:antraege_ansicht'/);
    for (const i of [0, 1, 3]) expect(BLOECKE[i], "bloc " + i).toMatch(/^begin read only;[\s\S]*rollback;\s*$/);
  });

  it("② préconditions (1) : lecture seule ; 431180 vue ; clé absente ; exactement les 7 rôles", async () => {
    const vor = await stand();
    const [[a], [b], c] = await spielenBlock(0);
    expect(await stand()).toBe(vor);
    expect(a.mig_431180_posee).toBe(true);
    expect(b.wert).toBeNull();
    expect(c.map((x) => x.rolle_reduite)).toEqual(SIEBEN);
  });

  it("③ comptage (2) : lecture seule, chiffres du monde", async () => {
    const vor = await stand();
    const r = await spielenBlock(1);
    expect(await stand()).toBe(vor);
    expect(r.length).toBe(2);
    expect(r[1][0]).toEqual({ alle: 3, ohne_maid: 1, mit_inhalt: 2 });
  });

  it("④ allumer (3), puis preuve (4) : « eigene », 7 réduits sur 15, données inchangées, preuve en lecture seule", async () => {
    await db.exec(BLOECKE[2]);
    const vor = await stand();
    const [[a], b, [c]] = await spielenBlock(3);
    expect(await stand()).toBe(vor);
    expect(a.wert).toBe("eigene");
    expect(b.length).toBe(15);
    expect(b.filter((x) => x.reduit).map((x) => x.rolle)).toEqual(SIEBEN);
    expect(c).toEqual({ alle: 3, ohne_maid: 1, mit_inhalt: 2 });
  });

  it("⑤ la preuve 4b dit la même chose que la fonction du serveur (app_state_spec_recht), sous la session de chacun des 15 profils", async () => {
    const reduit = Object.fromEntries((await spielenBlock(3))[1].map((x) => [x.rolle, x.reduit]));
    const ergebnis = {};
    for (const [d, id] of Object.entries(KONTEN)) {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: id, role: "authenticated" })]);
      const [x] = (await db.query("select public.aktuelle_rollen_enum()::text[] r, public.app_state_spec_recht('antraege.daten_lesen') s")).rows;
      await db.query("select set_config('request.jwt.claims', '', false)");
      expect(x.r.length, d + " : un seul rôle").toBe(1);
      expect(!x.s, d + " (" + x.r[0] + ")").toBe(reduit[x.r[0]]);
      ergebnis[d] = !x.s;
    }
    expect(Object.keys(ergebnis).filter((d) => ergebnis[d]).sort()).toEqual([...KURZ_NUR].sort());
  });

  it("⑥ retour (6) : la clé est retirée, 1b relit null", async () => {
    await db.exec(BLOECKE[4]);
    const [, [b]] = await spielenBlock(0);
    expect(b.wert).toBeNull();
  });
});
