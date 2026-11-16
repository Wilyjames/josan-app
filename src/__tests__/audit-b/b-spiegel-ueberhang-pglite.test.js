// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-D10-306 / AUD-BACK-G6-009 / AUD-BACK-G6-007
//  (migration 20261104120200_audit_b_spiegel_ueberhang_archivieren.sql).
//
//  Le banc pose, AVANT la migration, ce que le staging porte : des véhicules
//  imp-* sans daten (« unterwegs », « verfuegbar »), un véhicule réel, un mois
//  de la reprise L.8 sans daten, une intention close absente du KV. Puis :
//  rien n'est supprimé, tout est copié, les fantômes ne sont plus offerts par
//  la liste Kraftstoff (status <> stillgelegt), le reste ne bouge pas.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const MIG = "20261104120200_audit_b_spiegel_ueberhang_archivieren.sql";

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) {
    if (f === MIG) {
      await db.exec(`
        insert into public.fahrzeuge (kennzeichen, status, source_key, daten) values
          ('B-IMP 1', 'unterwegs', 'imp-da-ab-1', null),
          ('B-IMP 2', 'verfuegbar', 'imp-gg-2', null),
          ('B-IMP 3', 'stillgelegt', 'imp-gg-3', null),
          ('B-ECHT 1', 'verfuegbar', 'fz-echt-1', '{"id":"fz-echt-1"}');
        insert into public.monatsabschluesse (kanal, monat, status, daten) values
          ('baustelle', '2026-08', 'geschlossen', null),
          ('baustelle', '2026-09', 'geschlossen', '{"status":"geschlossen"}');
        insert into public.app_state (key, value) values ('state:monatsabschluss', '{"2026-09":{"status":"geschlossen"}}');
        insert into public.kaskaden (kaskade_id, offen, beendet_am, source_key, daten) values
          ('k:alt', false, now(), 'kv:k:alt|2026-10-01', '{"id":"k:alt"}');
      `);
    }
    await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Überhang der Spiegel : archiviert, nie gelöscht", () => {
  it("AUD-D10-306 : imp-* ohne daten → stillgelegt, gesichert ; das echte Fahrzeug bleibt", async () => {
    expect(await q(`select kennzeichen, status::text from public.fahrzeuge order by kennzeichen`)).toEqual([
      { kennzeichen: "B-ECHT 1", status: "verfuegbar" },
      { kennzeichen: "B-IMP 1", status: "stillgelegt" },
      { kennzeichen: "B-IMP 2", status: "stillgelegt" },
      { kennzeichen: "B-IMP 3", status: "stillgelegt" },
    ]);
    expect(await q(`select zeile ->> 'kennzeichen' k, zeile ->> 'status' s from public.audit_b_ueberhang
      where tabelle = 'fahrzeuge' order by 1`)).toEqual([{ k: "B-IMP 1", s: "unterwegs" }, { k: "B-IMP 2", s: "verfuegbar" }]);
    // la liste que lit le Kraftstoff (tables) : status <> stillgelegt
    expect(await q(`select kennzeichen from public.fahrzeuge where status <> 'stillgelegt'`)).toEqual([{ kennzeichen: "B-ECHT 1" }]);
  });
  it("AUD-BACK-G6-009 : le mois L.8 sans daten est marqué, pas supprimé, statut inchangé", async () => {
    expect(await q(`select monat, status::text from public.monatsabschluesse order by monat`))
      .toEqual([{ monat: "2026-08", status: "geschlossen" }, { monat: "2026-09", status: "geschlossen" }]);
    expect(await q(`select zeilen_id, massnahme from public.audit_b_ueberhang where tabelle = 'monatsabschluesse'`))
      .toEqual([{ zeilen_id: "baustelle:2026-08", massnahme: "markiert" }]);
  });
  it("AUD-BACK-G6-007 : l'historique kaskaden hors KV est recensé, intact", async () => {
    expect(await q(`select massnahme from public.audit_b_ueberhang where tabelle = 'kaskaden'`)).toEqual([{ massnahme: "historie" }]);
    expect(await q(`select count(*)::int n from public.kaskaden`)).toEqual([{ n: 1 }]);
  });
  it("rejouée : rien ne change", async () => {
    await spielen(db, MIG);
    expect(await q(`select count(*)::int n from public.audit_b_ueberhang`)).toEqual([{ n: 4 }]);
  });
});
