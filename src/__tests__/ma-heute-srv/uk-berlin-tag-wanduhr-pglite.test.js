// ============================================================
//  B.sondes · 08.11.2026 — public._uk_js_berlin_tag : LE JOUR DE BERLIN,
//  QUEL QUE SOIT LE FUSEAU DE LA SESSION.
//
//  La migration 20261108270900_waechter_uk_bedarf_berlin (numéro
//  de A, jeton udd7) remplace l'expression de 20261108250800:132
//  `(p::timestamp)::date` par une forme qui dit son fuseau (wortlaut-532-k14 ①).
//  Ce banc tient la RÉPONSE, monde complet (toutes les migrations) :
//   ① une heure murale sans décalage (« …T23:30:00 ») est une heure de Berlin
//     (dates.js#dayDate : new Date(chaîne) = heure locale du navigateur) :
//     son jour est sa date, en hiver ET en été, sous UTC (Supabase), sous
//     Europe/Berlin et sous Etc/GMT-1 (PGlite) ;
//   ② un instant avec décalage se range au jour de Berlin (23:30Z → lendemain) ;
//   ③ la date seule, le saut d'heure (29.03 02:30) et l'heure doublée (25.10
//     02:30) gardent leur date ; l'illisible rend null.
//  MUTANT (UKB_MUTANT=FUSEAU_SESSION) : la forme
//  `(p::timestamptz at time zone 'Europe/Berlin')::date` sur la branche sans
//  décalage → ① ROUGE sous UTC (23:30 devient 00:30 du lendemain).
//  L'ancienne expression `(p::timestamp)::date` rend les mêmes jours : elle
//  était juste, seulement muette sur le fuseau (c'est ① de K14 qui la refuse).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const NEU = migrationsListe().find((f) => /^20261108270900_waechter_uk_bedarf_berlin\.sql$/.test(f));
let db;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  if (process.env.UKB_MUTANT === "FUSEAU_SESSION") {
    const sql = fs.readFileSync(path.join(MIG, NEU), "utf8")
      .replace("return ((p::timestamp at time zone 'Europe/Berlin') at time zone 'Europe/Berlin')::date;",
        "return (p::timestamptz at time zone 'Europe/Berlin')::date;");
    await db.exec(sql);
  }
}, 900000);
afterAll(async () => { if (db) await db.close(); });

const tag = async (p) => (await db.query("select to_char(public._uk_js_berlin_tag($1), 'YYYY-MM-DD') r", [p])).rows[0].r;
const FUSEAUX = ["UTC", "Europe/Berlin", "Etc/GMT-1"];
const unter = async (tz, f) => { await db.exec(`set timezone = '${tz}'`); try { return await f(); } finally { await db.exec("reset timezone"); } };

describe("_uk_js_berlin_tag · le jour de Berlin, quel que soit le fuseau de la session", () => {
  it("la redéfinition est posée (20261108270900, numéro de A)", () => {
    expect(NEU).toBe("20261108270900_waechter_uk_bedarf_berlin.sql");
  });

  it("① 23:30 heure murale, hiver et été : sa date", async () => {
    for (const tz of FUSEAUX) await unter(tz, async () => {
      expect(await tag("2026-11-08T23:30:00"), `hiver ${tz}`).toBe("2026-11-08");
      expect(await tag("2026-07-08T23:30:00"), `été ${tz}`).toBe("2026-07-08");
      expect(await tag("2026-11-08 23:30"), `espace ${tz}`).toBe("2026-11-08");
      expect(await tag("2026-07-08T00:30:00.250"), `minuit et demi ${tz}`).toBe("2026-07-08");
    });
  });

  it("② un instant avec décalage : le jour de Berlin", async () => {
    for (const tz of FUSEAUX) await unter(tz, async () => {
      expect(await tag("2026-11-08T22:30:00Z"), `hiver 23:30 Berlin ${tz}`).toBe("2026-11-08");
      expect(await tag("2026-11-08T23:30:00Z"), `hiver 00:30 Berlin ${tz}`).toBe("2026-11-09");
      expect(await tag("2026-07-08T21:30:00Z"), `été 23:30 Berlin ${tz}`).toBe("2026-07-08");
      expect(await tag("2026-07-08T22:30:00Z"), `été 00:30 Berlin ${tz}`).toBe("2026-07-09");
      expect(await tag("2026-07-08T23:30:00+02:00"), `été +02:00 ${tz}`).toBe("2026-07-08");
    });
  });

  it("③ date seule, saut d'heure, heure doublée, illisible", async () => {
    for (const tz of FUSEAUX) await unter(tz, async () => {
      expect(await tag("2026-11-08"), `date ${tz}`).toBe("2026-11-08");
      expect(await tag("2026-03-29T02:30:00"), `saut ${tz}`).toBe("2026-03-29");
      expect(await tag("2026-10-25T02:30:00"), `doublée ${tz}`).toBe("2026-10-25");
      expect(await tag("2026-13-40T10:00"), `illisible ${tz}`).toBe(null);
      expect(await tag("kaputt"), `kaputt ${tz}`).toBe(null);
      expect(await tag(null), `null ${tz}`).toBe(null);
    });
  });
});
