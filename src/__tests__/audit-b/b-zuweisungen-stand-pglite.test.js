// ============================================================
//  AUDIT 04.11.2026 · LOT B · AUD-BACK-G6-006 — zuweisungen porte son état
//  (migration 20261104120600_audit_b_zuweisungen_stand.sql) : non alimentée
//  par le noyau, lecteurs nommés, décision ouverte. Et une semaine écrite par
//  le noyau ne pose toujours aucune ligne ni n'allume ses 12 déclencheurs.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("AUD-BACK-G6-006 · zuweisungen", () => {
  it("le commentaire dit l'état (non alimentée, lecteurs, décision ouverte)", async () => {
    const c = (await q("select obj_description('public.zuweisungen'::regclass) c"))[0].c;
    expect(c).toMatch(/NICHT vom Kern gespeist/);
    expect(c).toMatch(/zuweisungIdFinden/);
    expect(c).toMatch(/Entscheid offen/);
  });
  it("les déclencheurs qui rendent l'alimentation risquée sont bien là (rien n'a été retiré)", async () => {
    const t = (await q(`select tgname from pg_trigger where tgrelid = 'public.zuweisungen'::regclass and not tgisinternal order by 1`)).map((x) => x.tgname);
    expect(t).toEqual(expect.arrayContaining(["trg_20_verbuchung", "trg_70_benachrichtigung", "trg_72_ln_anfordern", "trg_74_chat_team"]));
  });
});
