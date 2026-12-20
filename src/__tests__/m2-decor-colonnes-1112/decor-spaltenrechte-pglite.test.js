// ============================================================
//  12.11.2026 — M2.reste-partiel · LE DÉCOR COMMUN GARDE LES DROITS PAR COLONNE.
//  Trouvé par smart-f4 (m2/fuites-kv-1112 @9eacf4397a) : supabaseTischrechte
//  (src/__tests__/bugs947/l15/_pglite-dekor.js) rend SELECT sur TOUTE table
//  APRÈS les migrations, ce qui efface les droits par colonne qu'elles posent :
//   · public.mitarbeiter — 20260718400000 §11 : revoke select, puis grant select (18 colonnes) ;
//   · public.sicherungen — 20260912230000 : grant select (17 colonnes).
//  Tout banc qui mesure un droit sur ces tables (audit-droits, droits-fuites…)
//  donnait donc un FAUX POSITIF : « authenticated lit geburtstag » en PGlite, et
//  42501 en prod.
//  Prouvé ici, sur le décor commun (basisAufbauen → supabaseTischrechte) :
//   ① un profil (teamleiter, administrator) ne lit PAS mitarbeiter.geburtstag (42501) ;
//   ② il lit les colonnes permises (id, name …) ;
//   ③ les droits de colonne du décor = ceux du manifeste de prod (spaltenrecht), table par table ;
//   ④ les autres tables gardent le SELECT de table du décor (rien d'autre ne bouge).
//  ROUGE AVANT : ① ③ (le décor redonne le SELECT de table).
//  Monde inventé, PGlite : AUCUN réseau, AUCUN navigateur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const MANIFEST = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/manifest-produktion.json"), "utf8")).schema;
// 25.11.2026 (manifeste de production relu 01:16Z, lecture seule) : un droit de colonne que la prod tient d'un
// INTERRUPTEUR, et non d'une migration, est un écart ACCEPTÉ de manifest-abweichungen.json (sa raison y est dite :
// fahrzeuge sous read_from["fuhrpark:fahrzeug_notiz_eng"] = "an", 20261113432910). Le décor rejoue les migrations,
// clé absente : ces lignes-là ne sont pas l'attendu du décor ; on les écarte par leur clé exacte, rien d'autre.
const AKZEPTIERT = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/manifest-abweichungen.json"), "utf8")).akzeptiert || {};
const SOLL = {};
for (const [k, v] of Object.entries(MANIFEST.spaltenrecht)) {
  if (AKZEPTIERT["spaltenrecht:" + k]) continue;
  const [tc, rolle] = k.split(" ");
  const [tab, col] = tc.split(".");
  if (rolle === "authenticated" && /SELECT/.test(v)) (SOLL[tab] = SOLL[tab] || []).push(col);
}
for (const t of Object.keys(SOLL)) SOLL[t].sort();

let db;
const q = async (t, p) => (await db.query(t, p)).rows;
beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.mitarbeiter (id, name, source_key) values ('e0000000-0000-4000-8000-000000431190', 'Testperson Spalte', 'ma-spalte') on conflict do nothing");
}, 900000);
afterAll(async () => { if (db) await db.close(); });

const spalten = async (tab) => (await q(`select a.attname c from pg_attribute a
  where a.attrelid = ('public.' || quote_ident($1))::regclass and a.attnum > 0 and not a.attisdropped
    and has_column_privilege('authenticated', a.attrelid, a.attnum, 'SELECT') order by 1`, [tab])).map((r) => r.c);
const tabelle = async (tab) => (await q("select has_table_privilege('authenticated', ('public.' || quote_ident($1))::regclass, 'SELECT') x", [tab]))[0].x;

describe("décor commun : les droits par colonne des migrations restent", () => {
  it("⓪ le manifeste de prod porte des droits par colonne pour mitarbeiter et sicherungen", () => {
    expect(Object.keys(SOLL).sort()).toEqual(["mitarbeiter", "sicherungen"]);
    expect(SOLL.mitarbeiter).not.toContain("geburtstag");
  });

  it("① un profil ne lit pas mitarbeiter.geburtstag (42501), comme en prod", async () => {
    for (const p of ["teamleiter", "master"]) {
      expect(await als(db, p, () => code(db.query("select geburtstag from public.mitarbeiter"))), p).toBe("42501");
      expect(await als(db, p, () => code(db.query("select * from public.mitarbeiter"))), p + " select *").toBe("42501");
    }
  });

  it("② il lit les colonnes permises", async () => {
    expect(await als(db, "teamleiter", () => code(db.query("select id, name from public.mitarbeiter")))).toBe("ok");
  });

  it("③ droits de colonne du décor = manifeste de prod ; pas de SELECT de table sur ces deux tables", async () => {
    for (const [tab, cols] of Object.entries(SOLL)) {
      expect(await tabelle(tab), tab + " : SELECT de table").toBe(false);
      expect(await spalten(tab), tab).toEqual(cols);
    }
  });

  it("④ les autres tables gardent le SELECT de table du décor", async () => {
    for (const tab of ["app_state", "profiles", "role_permissions", "notifications"]) expect(await tabelle(tab), tab).toBe(true);
  });
});
