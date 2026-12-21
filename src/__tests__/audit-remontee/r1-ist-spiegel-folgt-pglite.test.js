// ============================================================
//  R1 / ZF-06 · LE CHEMIN SERVEUR — après « Zeile löschen », l'app réécrit
//  `state:ist` réindexé (lib/zeileEinsatzNachziehen.js). Le miroir
//  `kvs_ist` (20261104080000) doit alors poser dans `ist_zeiten`, à chaque
//  (woche_tag, block_idx, tag_idx, pos_idx), les heures de l'homme qui
//  OCCUPE désormais cette rangée, et retirer la dernière. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { nachZeilenLoeschungReindexieren } from "../../lib/schichtSpeicher.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
let v = 7000;
async function kv(key, wert) {
  v += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
     on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]);
}
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist":"an"}'::jsonb)
     on conflict (key) do update set value = excluded.value`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const T = "AUD-R1-26";
const zeilen = async () => q(`select pos_idx, von, bis, ma_name from public.ist_zeiten
   where woche_tag = $1 and daten is not null order by pos_idx`, [T]);

describe("R1 · serveur : ist_zeiten suit la réindexation", () => {
  it("avec maId/name dans l'entrée (forme de saveIst) : chaque rangée porte SON homme", async () => {
    const IST = {
      [`${T}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok", name: "Testa Alpha" },
      [`${T}_0_0_1`]: { von: "07:00", bis: "13:00", st: "ok", name: "Testb Beta" },
      [`${T}_0_0_2`]: { von: "07:00", bis: "11:00", st: "ok", name: "Testc Gamma" },
    };
    await kv("state:ist", IST);
    expect((await zeilen()).map((z) => z.ma_name)).toEqual(["Testa Alpha", "Testb Beta", "Testc Gamma"]);
    const neu = nachZeilenLoeschungReindexieren({ weekTag: T, speicher: { "state:ist": IST } }, 0, 0).speicher["state:ist"];
    await kv("state:ist", neu);
    expect(await zeilen()).toEqual([
      { pos_idx: 0, von: "07:00", bis: "13:00", ma_name: "Testb Beta" },
      { pos_idx: 1, von: "07:00", bis: "11:00", ma_name: "Testc Gamma" },
    ]);
  });
  // CONSTAT (06.11.2026, B.r1) — CORRIGÉ le 12.11.2026 par 20261112418590 (it.fails C, M1.ba-04) :
  // une entrée SANS maId/name, dont la semaine n'est pas lisible au serveur,
  // garde dans ist_zeiten le ma_name (et le mitarbeiter_id) de l'ANCIEN occupant
  // de la rangée : `kvs_ist` fait `coalesce(excluded.ma_name, t.ma_name)` sur la
  // clé naturelle. La paie lit le KV (pas cette table) : pas d'effet paie mesuré.
  // Retourné en `it` : rouge sans 20261112418590 (coalesce sur l'ancien occupant), vert avec.
  it("CONSTAT · sans maId/name : la ligne ne doit pas garder le nom de l'ancien occupant (corrigé : 20261112418590)", async () => {
    const U = "AUD-R1-27";
    const IST = { [`${U}_0_0_0`]: { von: "06:00", bis: "16:00", st: "ok", name: "Testa Alpha" },
      [`${U}_0_0_1`]: { von: "07:00", bis: "13:00", st: "ok" } };
    await kv("state:ist", IST);
    const neu = nachZeilenLoeschungReindexieren({ weekTag: U, speicher: { "state:ist": IST } }, 0, 0).speicher["state:ist"];
    await kv("state:ist", neu);
    const r = await q(`select pos_idx, bis, ma_name from public.ist_zeiten where woche_tag = $1 and daten is not null`, [U]);
    expect(r[0].ma_name).not.toBe("Testa Alpha");
    expect(r.map((z) => z.bis)).toEqual(["13:00"]);
  });
});
