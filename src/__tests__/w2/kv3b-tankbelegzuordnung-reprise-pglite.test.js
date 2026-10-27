// ============================================================
//  CORRECTIF 20261027001200 — la reprise uebernahme_tankbelegzuordnung_kv
//  écrit les colonnes que tankbeleg_zuordnungen A (mesuré en Production le
//  27.10 : elle visait baustelle_text, akteur_name, zr_von, zr_bis,
//  freigegeben_von_name, absentes — 42703 au premier Beleg). Ce banc joue la
//  reprise sur les deux formes du KV (multi-cibles et une cible) : elle passe,
//  pose une ligne par chantier, et se rejoue sans doublon.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("uebernahme_tankbelegzuordnung_kv · les colonnes réelles", () => {
  it("les deux formes passent, une ligne par chantier, rejeu sans doublon", async () => {
    await q(`insert into public.app_state (key, value, version) values ('state:tankbelegzuordnung', $1, 1)
             on conflict (key) do update set value = excluded.value`, [JSON.stringify({
      "tb-1": { baustelle: "B-1", baustelleKey: "02.11-08.11.26|1", note: "n", ts: "2026-11-02T10:00:00Z", von: "Büro",
        automatisch: true, freigegebenVon: "EL", freigegebenAm: "2026-11-02T11:00:00Z", status: "freigegeben" },
      "tb-2": { modus: "zeitraum", zr_von: "2026-11-02", zr_bis: "2026-11-06", von: "Büro", ts: "2026-11-02T10:00:00Z",
        ziele: [{ baustelleKey: "02.11-08.11.26|2", baustelle: "B-2" }, { baustelleKey: "02.11-08.11.26|3", baustelle: "B-3" }] },
    })]);
    const r = (await q("select public.uebernahme_tankbelegzuordnung_kv() r"))[0].r;
    expect(r).toMatchObject({ zuordnungen: 3 });
    const z = await q(`select beleg_key, kasten_key, baustelle, modus::text, status::text, "von", freigegeben_von,
                              to_char(zeitraum_von, 'YYYY-MM-DD') zv, to_char(zeitraum_bis, 'YYYY-MM-DD') zb
                         from public.tankbeleg_zuordnungen order by kasten_key`);
    expect(z).toEqual([
      { beleg_key: "tb-1", kasten_key: "02.11-08.11.26|1", baustelle: "B-1", modus: "manuell", status: "freigegeben",
        von: "Büro", freigegeben_von: "EL", zv: null, zb: null },
      { beleg_key: "tb-2", kasten_key: "02.11-08.11.26|2", baustelle: "B-2", modus: "zeitraum", status: "freigegeben",
        von: "Büro", freigegeben_von: null, zv: "2026-11-02", zb: "2026-11-06" },
      { beleg_key: "tb-2", kasten_key: "02.11-08.11.26|3", baustelle: "B-3", modus: "zeitraum", status: "freigegeben",
        von: "Büro", freigegeben_von: null, zv: "2026-11-02", zb: "2026-11-06" },
    ]);
    await q("select public.uebernahme_tankbelegzuordnung_kv()");
    expect((await q("select count(*)::int n from public.tankbeleg_zuordnungen"))[0].n).toBe(3);
  });
});
