// ============================================================
//  AUDIT 05.11.2026 · LOT E3 · AUD-D10-306 (zweiter Teil) — fahrzeuge.aktueller_mitarbeiter_id
//  (migration 20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql).
//
//  Entscheid des Inhabers (05.11.2026) : « REMPLI par l'app à chaque
//  attribution (historique des périodes) ». Le banc joue le chemin réel : le
//  client écrit state:fuhrpark (fahrzeuge[].mitarbeiterId + zuordnungen), le
//  miroir kvs_fuhrpark pose la colonne, trg_50_zuordnung ouvre/ferme la
//  période. Une SEULE période ouverte par véhicule, une période par geste.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 7000;
async function kv(key, wert) {
  v += 1;
  await db.query(
    `insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`,
    [key, JSON.stringify(wert), v]);
}
const MA1 = "00000000-0000-4000-8000-00000000e301";
const MA2 = "00000000-0000-4000-8000-00000000e302";
const fz = (mitarbeiterId) => ({ id: "e3-fz1", kennzeichen: "E3-AB 1", typ: "auto", status: "verfuegbar",
  ...(mitarbeiterId !== undefined ? { mitarbeiterId } : {}) });
const perioden = () => q(`select z.mitarbeiter_id, z.bis is null as offen
  from public.fahrzeug_zuordnungen z join public.fahrzeuge f on f.id = z.fahrzeug_id
  where f.source_key = 'e3-fz1' order by z.von, z.created_at`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const NEU = "20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql";
  // ① l'état d'AVANT : tout sauf la migration du lot — pour le Nachzug (②)
  for (const f of alle.filter((x) => x !== NEU && x > "0" && x < "20261105010100")) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"fuhrpark":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || '{"fuhrpark":"an"}'::jsonb`);
  await db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, 'e3-ma-1', 'Erster Fahrer'), ($2, '4711', 'Zweiter Fahrer')`, [MA1, MA2]);
  // un véhicule déjà attribué AVANT la migration : la colonne reste vide (le défaut mesuré)
  await kv("state:fuhrpark", { fahrzeuge: [{ ...fz("e3-ma-1") }],
    zuordnungen: [{ id: "z0", fahrzeugId: "e3-fz1", mitarbeiterId: "e3-ma-1", von: "2026-10-01T06:00:00.000Z", bis: null }] });
  expect((await eins("select aktueller_mitarbeiter_id from public.fahrzeuge where source_key = 'e3-fz1'")).aktueller_mitarbeiter_id).toBeNull();
  // ② la migration du lot, puis le reste (rien d'autre après aujourd'hui)
  for (const f of alle.filter((x) => x >= "20261105010100")) await spielen(db, f);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-D10-306 · aktueller_mitarbeiter_id suit chaque Zuordnung", () => {
  it("Nachzug : le véhicule déjà attribué reçoit son conducteur et UNE période, datée de la Zuordnung du KV", async () => {
    expect((await eins("select aktueller_mitarbeiter_id a from public.fahrzeuge where source_key = 'e3-fz1'")).a).toBe(MA1);
    const p = await q(`select z.mitarbeiter_id, z.bis is null as offen, z.von from public.fahrzeug_zuordnungen z
      join public.fahrzeuge f on f.id = z.fahrzeug_id where f.source_key = 'e3-fz1'`);
    expect(p).toHaveLength(1);
    expect(p[0]).toMatchObject({ mitarbeiter_id: MA1, offen: true });
    expect(new Date(p[0].von).toISOString()).toBe("2026-10-01T06:00:00.000Z");
  });
  it("rejouer la migration ne crée aucune seconde période", async () => {
    await spielen(db, "20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql");
    expect(await perioden()).toHaveLength(1);
  });
  it("changement de conducteur (id nombre de la fiche) : la période ouverte se ferme, UNE nouvelle s'ouvre", async () => {
    await kv("state:fuhrpark", { fahrzeuge: [{ ...fz(4711) }], zuordnungen: [] });
    expect((await eins("select aktueller_mitarbeiter_id a from public.fahrzeuge where source_key = 'e3-fz1'")).a).toBe(MA2);
    expect(await perioden()).toEqual([{ mitarbeiter_id: MA1, offen: false }, { mitarbeiter_id: MA2, offen: true }]);
  });
  it("une écriture du KV qui ne touche pas le conducteur n'ouvre pas de période", async () => {
    await kv("state:fuhrpark", { fahrzeuge: [{ ...fz(4711), notiz: "Ölwechsel" }], zuordnungen: [] });
    expect(await perioden()).toHaveLength(2);
  });
  it("retrait (mitarbeiterId null) : colonne vide, plus aucune période ouverte", async () => {
    await kv("state:fuhrpark", { fahrzeuge: [{ ...fz(null) }], zuordnungen: [] });
    expect((await eins("select aktueller_mitarbeiter_id a from public.fahrzeuge where source_key = 'e3-fz1'")).a).toBeNull();
    const p = await perioden();
    expect(p.filter((x) => x.offen)).toHaveLength(0);
    expect(p).toHaveLength(2);
  });
  it("une fiche inconnue ne pose rien (null) et ne fait pas tomber le miroir", async () => {
    await kv("state:fuhrpark", { fahrzeuge: [{ ...fz("niemand") }], zuordnungen: [] });
    expect((await eins("select aktueller_mitarbeiter_id a from public.fahrzeuge where source_key = 'e3-fz1'")).a).toBeNull();
    expect((await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'fuhrpark'")).n).toBe(0);
    expect(fs.existsSync(path.join(MIG, "20261105010100_audit_e3_fahrzeuge_aktueller_ma.sql"))).toBe(true);
  });
});
