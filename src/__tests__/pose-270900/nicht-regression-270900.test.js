// ============================================================
//  B.apres · 08.11.2026 — KIT DE POSE 20261108270900_waechter_uk_bedarf_berlin
//  Test de NON-RÉGRESSION, monde complet (toutes les migrations, PGlite local).
//
//  ROUGE sans 270900 : la définition vivante de public._uk_js_berlin_tag
//  (pg_get_functiondef) garde l'expression muette `(p::timestamp)::date`
//  de 20261108250800:132. VERT avec 270900 : elle dit son fuseau
//  (`(p::timestamp at time zone 'Europe/Berlin') at time zone 'Europe/Berlin'`).
//  Dans les deux cas : le jour de Berlin aux bornes minuit / DST, sous UTC
//  (fuseau de session Supabase) et sous Europe/Berlin ; les droits retirés
//  (revoke 250800:421) ; le fichier 250800 intact à l'octet.
//  Aucun SQL hors PGlite.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const ALT = "20261108250800_waechter_uk_bedarf.sql";
// A 08.11 17:40Z : la 270900 POSÉE en staging est celle de SUITE-W (w532, comportement identique + garde ①b) ;
// la variante waechter_uk_bedarf_berlin de B.sondes n'est pas fusionnée (même numéro). Le banc suit la posée.
const NEU = "20261108270900_w532_uk_berlin_tag_ohne_timestamp_date.sql";
// sha256 de 250800 sur coord/train-ecrans-1 @ 776a7526b9 (posée en staging : ne change plus)
const ALT_SHA = "51f86ca1ae651d8871d201ec849e9f8c8f392d09af74807e19afdd1795dd0a38";

let db;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

const tag = async (p) => (await db.query("select to_char(public._uk_js_berlin_tag($1), 'YYYY-MM-DD') r", [p])).rows[0].r;
const unter = async (tz, f) => { await db.exec(`set timezone = '${tz}'`); try { return await f(); } finally { await db.exec("reset timezone"); } };

describe("pose 270900 · non-régression de _uk_js_berlin_tag", () => {
  it("250800 est intacte (même octets, toujours dans la liste, avant 270900)", () => {
    const l = migrationsListe();
    expect(l).toContain(ALT);
    const sha = crypto.createHash("sha256").update(fs.readFileSync(path.join(MIG, ALT))).digest("hex");
    expect(sha).toBe(ALT_SHA);
    if (l.includes(NEU)) expect(l.indexOf(ALT)).toBeLessThan(l.indexOf(NEU));
  });

  it("la migration 270900 est présente", () => {
    expect(migrationsListe()).toContain(NEU);
  });

  it("la définition vivante dit son fuseau (rouge sans 270900)", async () => {
    const def = (await db.query("select pg_get_functiondef('public._uk_js_berlin_tag(text)'::regprocedure) d")).rows[0].d;
    expect(def).not.toMatch(/\(p::timestamp\)::date/);
    expect(def).toContain("perform p::timestamp");           // garde ①b : une heure invalide reste refusée
    expect(def).toContain("left(p, 10)::date");              // heure locale de Berlin : son jour, sans passer par timestamp::date
    expect(def).toContain("at time zone 'Europe/Berlin'");   // instants (Z / décalage) : jour de Berlin
  });

  it("le jour de Berlin aux bornes minuit / DST, quel que soit le fuseau de session", async () => {
    const CAS = [
      ["2026-11-08T23:59:59", "2026-11-08"], ["2026-11-09T00:00:00", "2026-11-09"],
      ["2026-07-08T23:59:59", "2026-07-08"], ["2026-07-09T00:00:00", "2026-07-09"],
      ["2026-03-29T02:30:00", "2026-03-29"], ["2026-10-25T02:30:00", "2026-10-25"],
      ["2026-11-08T22:59:59Z", "2026-11-08"], ["2026-11-08T23:00:00Z", "2026-11-09"],
      ["2026-07-08T21:59:59Z", "2026-07-08"], ["2026-07-08T22:00:00Z", "2026-07-09"],
      ["2026-03-28T23:00:00Z", "2026-03-29"], ["2026-10-24T22:00:00Z", "2026-10-25"],
      ["2026-11-08", "2026-11-08"],
    ];
    for (const tz of ["UTC", "Europe/Berlin"]) await unter(tz, async () => {
      for (const [p, j] of CAS) expect(await tag(p), `${p} sous ${tz}`).toBe(j);
    });
    expect(await tag("pas une date")).toBeNull();
    expect(await tag(null)).toBeNull();
  });

  it("les droits restent retirés (anon, authenticated)", async () => {
    const r = (await db.query(`select has_function_privilege('anon', 'public._uk_js_berlin_tag(text)', 'execute') a,
      has_function_privilege('authenticated', 'public._uk_js_berlin_tag(text)', 'execute') u`)).rows[0];
    expect(r.a).toBe(false);
    expect(r.u).toBe(false);
  });
});
