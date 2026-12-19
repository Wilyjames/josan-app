// ============================================================
//  M2.chef-serveur-2 · L28 (audit Lohn 1111, docs/AUDIT-1111/lohn.md:60 ;
//  ancien GESAMT-K4 G43) — lohn_ma_uuid entre homonymes.
//  Banc d'origine : origin/m2/audit-lohn-1111
//  src/modules/lohn/__tests__/audit-1111/l28-lohn-ma-uuid-aktiv.rouge.test.js
//  (ROUGE sur la prod : rend …000a, l'inactif). Son cas est le bloc AUS ici.
//  Correction : 20261111429530 sous read_from["lohn.ma_uuid_eindeutig"] = 'ein'
//  (fiche docs/schalter/lohn-ma-uuid-eindeutig.md).
//  Monde : toutes les migrations + droits de prod (droits-fuites/_basis.js).
//  DONNÉES INVENTÉES, tout dans une transaction annulée (ROLLBACK).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const KLE = "lohn.ma_uuid_eindeutig";
const MIG = "20261111429530_l28_lohn_ma_uuid_eindeutig.sql";
const id = (n) => `00000000-0000-4000-8000-00000000280${n}`;
// a/b : « Rita Probst » parti puis actif ; c/d : deux actifs « Otto Beispiel » ;
// e : seul « Lena Muster » ; f : un parti seul « Karl Alt » ; g : actif dont la source_key
// est le NOM d'un parti (h) — l'identité exacte doit gagner.
const MA = [
  [id(1), "rp-alt", "Rita Probst", false], [id(2), "rp-neu", "Rita Probst", true],
  [id(3), "ob-1", "Otto Beispiel", true], [id(4), "ob-2", "Otto Beispiel", true],
  [id(5), "lm-1", "Lena Muster", true], [id(6), "ka-1", "Karl Alt", false],
  [id(7), "Hans Vorbild", "Hans Neu", true], [id(8), "hv-alt", "Hans Vorbild", false],
];

let db;
beforeAll(async () => {
  db = await basisAufbauen();
  await db.exec("begin");
  for (const [i, sk, n, a] of MA)
    await db.query("insert into public.mitarbeiter (id, source_key, name, aktiv) values ($1, $2, $3, $4)", [i, sk, n, a]);
}, 240000);
afterAll(async () => { if (db) { await db.exec("rollback"); await db.close(); } });

const schalter = (an) => db.query(an
  ? "update public.app_config set value = value || jsonb_build_object($1::text, 'ein') where key = 'read_from'"
  : "update public.app_config set value = value - $1::text where key = 'read_from'", [KLE]);
const uuid = async (ref) => (await db.query("select public.lohn_ma_uuid($1) as id", [ref])).rows[0].id;
async function alle() {
  const out = {};
  for (const r of ["Rita Probst", "rita probst", "Otto Beispiel", "Lena Muster", "Karl Alt", "Hans Vorbild",
    "rp-alt", "ob-2", id(1), id(4), "", null, "Niemand Da"]) out[String(r)] = await uuid(r);
  return out;
}
const AUS_HEUTE = {
  "Rita Probst": id(1), "rita probst": id(1),        // le parti capte l'actif (le constat L28)
  "Otto Beispiel": id(3),                              // premier venu
  "Lena Muster": id(5), "Karl Alt": id(6), "Hans Vorbild": id(7),
  "rp-alt": id(1), "ob-2": id(4), [id(1)]: id(1), [id(4)]: id(4), "": null, null: null, "Niemand Da": null,
};

describe("L28 — lohn_ma_uuid et les homonymes", () => {
  it("la greffe est posée une fois, marquée, et la fonction garde DEFINER/search_path/droits", async () => {
    const d = (await db.query("select pg_get_functiondef('public.lohn_ma_uuid(text)'::regprocedure) d")).rows[0].d;
    expect(d.split("/* 20261111429530 L28 */").length).toBe(2);
    expect(d).toMatch(/SECURITY DEFINER/);
    expect(d).toMatch(/SET search_path TO 'public', 'pg_temp'/);
    const g = (await db.query(`select r.rolname from pg_proc p, aclexplode(p.proacl) a join pg_roles r on r.oid = a.grantee
       where p.oid = 'public.lohn_ma_uuid(text)'::regprocedure order by 1`)).rows.map((r) => r.rolname);
    expect(g).toEqual(["postgres", "service_role"]);
  });

  it("AUS (aujourd'hui, constat) : un parti homonyme capte l'actif ; deux actifs → le premier venu", async () => {
    await schalter(false);
    expect(await alle()).toEqual(AUS_HEUTE);
  });

  it("EIN : l'actif avant le parti, deux actifs non tranchés (NULL), id exact prioritaire, cas simples inchangés", async () => {
    await schalter(true);
    expect(await alle()).toEqual({
      ...AUS_HEUTE,
      "Rita Probst": id(2), "rita probst": id(2),        // l'actif gagne
      "Otto Beispiel": null,                              // ambigu : aucun choix au hasard
      // inchangés : Lena (seule), Karl (parti seul : sa paie reste liée), Hans Vorbild
      // (source_key exacte de g avant le nom de h), rp-alt/ob-2/ids exacts (même un parti), vides, inconnu.
    });
  });

  it("TÉMOIN miroir state:lohnabschluss (clé = nom) : la ligne s'écrit toujours, liée à l'actif ou à personne", async () => {
    const lauf = async () => {
      await db.query("delete from public.lohn_abrechnungsstand where source_key like 'state:lohnabschluss|2099-0%'");
      const r = (await db.query("select public.kvs_lohnabschluss(null, $1, 1, 'state:lohnabschluss') r",
        [JSON.stringify({ "2099-01": { "Rita Probst": "2099-01-31T10:00:00.000Z", "Otto Beispiel": "2099-01-31T10:00:00.000Z", "lm-1": null } })])).rows[0].r;
      const z = (await db.query(`select mitarbeiter_ref, mitarbeiter_id, abgerechnet from public.lohn_abrechnungsstand
         where source_key like 'state:lohnabschluss|2099-0%' order by 1`)).rows;
      return { r, z };
    };
    await schalter(false);
    const aus = await lauf();
    await schalter(true);
    const ein = await lauf();
    for (const x of [aus, ein]) expect(x.r).toMatchObject({ geschrieben: 3, fehler: 0 });
    expect(aus.z).toEqual([
      { mitarbeiter_ref: "Otto Beispiel", mitarbeiter_id: id(3), abgerechnet: true },
      { mitarbeiter_ref: "Rita Probst", mitarbeiter_id: id(1), abgerechnet: true },
      { mitarbeiter_ref: "lm-1", mitarbeiter_id: id(5), abgerechnet: false },
    ]);
    expect(ein.z).toEqual([
      { mitarbeiter_ref: "Otto Beispiel", mitarbeiter_id: null, abgerechnet: true },
      { mitarbeiter_ref: "Rita Probst", mitarbeiter_id: id(2), abgerechnet: true },
      { mitarbeiter_ref: "lm-1", mitarbeiter_id: id(5), abgerechnet: false },
    ]);
  });

  it("rejeu : la migration rejouée ne greffe pas deux fois ; retour AUS = aujourd'hui", async () => {
    await db.exec(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase/migrations", MIG), "utf8")));
    const d = (await db.query("select pg_get_functiondef('public.lohn_ma_uuid(text)'::regprocedure) d")).rows[0].d;
    expect(d.split("/* 20261111429530 L28 */").length).toBe(2);
    await schalter(true);
    expect(await uuid("Rita Probst")).toBe(id(2));
    await schalter(false);
    expect(await alle()).toEqual(AUS_HEUTE);
  });
});
