// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-012 — konversationen.woche_tag
//  (migration 20261104120100_audit_b_konversation_woche_tag.sql).
//
//  Constat staging : woche_tag = '21-09-27-09-26' (le SLUG de l'id du fil)
//  au lieu de '21.09-27.09.26'. Le banc pose, AVANT la migration, un fil
//  écrit par l'ancienne reprise ; puis vérifie : ligne réécrite, ancienne
//  valeur sauvegardée, CHECK validé, et la reprise écrit désormais la forme
//  de la semaine. DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const MIG = "20261104120100_audit_b_konversation_woche_tag.sql";
let ALT;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) {
    if (f === MIG) {
      ALT = (await q(`insert into public.konversationen (typ, source_key, woche_tag, block_index, tag_index)
        values ('schicht', 's_21-09-27-09-26_b0_t2', '21-09-27-09-26', 0, 2) returning id`))[0].id;
    }
    await spielen(db, f);
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-012 · woche_tag des fils", () => {
  it("le fil écrit avant porte la forme de la semaine, l'ancienne valeur est gardée", async () => {
    expect((await q("select woche_tag from public.konversationen where id = $1", [ALT]))[0].woche_tag).toBe("21.09-27.09.26");
    expect(await q("select alt, neu from public.audit_b_konv_woche_tag_alt where id = $1", [ALT]))
      .toEqual([{ alt: "21-09-27-09-26", neu: "21.09-27.09.26" }]);
  });
  it("le CHECK est posé et validé ; une forme étrangère est refusée", async () => {
    expect(await q(`select convalidated from pg_constraint where conname = 'konversationen_woche_tag_form'`))
      .toEqual([{ convalidated: true }]);
    await expect(q(`insert into public.konversationen (typ, woche_tag) values ('gruppe', '21-09-27-09-26')`))
      .rejects.toThrow(/konversationen_woche_tag_form/);
    await q(`insert into public.konversationen (typ, woche_tag) values ('gruppe', null)`);
  });
  it("la reprise uebernahme_chat_notif_dateien écrit la forme de la semaine", async () => {
    await q(`insert into public.app_state (key, value) values ('chat:konv:b_02-11-08-11-26_b3', $1)`, [JSON.stringify({ messages: [] })]);
    await q("select public.uebernahme_chat_notif_dateien()");
    expect(await q(`select woche_tag, block_index from public.konversationen where source_key = 'b_02-11-08-11-26_b3'`))
      .toEqual([{ woche_tag: "02.11-08.11.26", block_index: 3 }]);
  });
  it("la conversion : slug → tag, tag reste, autre chose → NULL", async () => {
    expect((await q(`select public.audit_b_woche_tag_aus_slug('12-10-18-10-26') a, public.audit_b_woche_tag_aus_slug('12.10-18.10.26') b,
      public.audit_b_woche_tag_aus_slug('g6kw') c`))[0]).toEqual({ a: "12.10-18.10.26", b: "12.10-18.10.26", c: null });
  });
});
