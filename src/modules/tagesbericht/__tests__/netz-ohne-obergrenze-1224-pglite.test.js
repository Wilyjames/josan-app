// ============================================================
//  JUMEAU-3 (24.12.2026) — 20261224003900_netz_motor_ohne_obergrenze_1224, sur l'arbre ENTIER des migrations (PGlite).
//   ① l'inverse rend hier (500, 200, 50 dans netz_motor_ticken ; 500 et 200 dans netz_motor_einstellungen_setzen), à l'octet
//   ② la migration enlève les trois plafonds, se rejoue sans rien changer de plus, droits des deux corps inchangés
//   ③ aucun réglage n'est écrit : la ligne de netz_motor_einstellungen reste la même
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const NAME = "20261224003900_netz_motor_ohne_obergrenze_1224", MIG = lies(`supabase/migrations/${NAME}.sql`), INV = lies(`supabase/rollback/${NAME}_inverse.sql`);
let W;
const q = async (sql, p) => (await W.query(sql, p)).rows;
const text = () => q("select p.proname, pg_get_functiondef(p.oid) t, p.proacl::text a from pg_proc p where p.oid in ('public.netz_motor_ticken()'::regprocedure, 'public.netz_motor_einstellungen_setzen(jsonb, text, int)'::regprocedure) order by 1");
const zeile = () => q("select to_jsonb(e) z from public.netz_motor_einstellungen e order by 1");

beforeAll(async () => { W = await weltAufbauen(); }, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("le moteur des Abläufe sans plafond écrit en dur", () => {
  it("l'arbre entier porte déjà la migration ; l'inverse rend les bornes d'hier ; la migration les enlève de nouveau, à l'octet", async () => {
    const neu = await text(), vorher = await zeile();
    const [setzen, ticken] = neu.map((x) => x.t);
    for (const s of ["least(500, (w", "least(200, (w", "least(50, (w"]) expect(ticken).not.toContain(s);
    expect(ticken).toContain("greatest(0, (w ->> 'max_aktionen_pro_lauf')::numeric::int)");
    expect(ticken).toContain("greatest(1, (w ->> 'max_glocken_pro_empfaenger_tag')::numeric::int)");
    expect(setzen).not.toContain("between 0 and 500)"); expect(setzen).not.toContain("between 0 and 200)");
    await W.exec(INV); const gestern = await text();
    expect(gestern[1].t).toContain("least(500, (w"); expect(gestern[1].t).toContain("least(200, (w"); expect(gestern[1].t).toContain("least(50, (w");
    expect(gestern[0].t).toContain("between 0 and 500)"); expect(gestern[0].t).toContain("between 0 and 200)");
    expect(gestern.map((x) => x.a)).toEqual(neu.map((x) => x.a));
    await W.exec(INV); expect(await text()).toEqual(gestern);
    await W.exec(MIG); expect(await text()).toEqual(neu); await W.exec(MIG); expect(await text()).toEqual(neu);
    expect(await zeile()).toEqual(vorher);
  });
  it("sans réglage : 25, 10 et 3 comme hier", async () => {
    const [{ w }] = await q("select public.netz_motor_standard() w");
    expect([w.max_aktionen_pro_lauf, w.max_glocken_pro_lauf, w.max_glocken_pro_empfaenger_tag]).toEqual([25, 10, 3]);
  });
  it("le moteur tourne encore (passage d'essai, rien d'envoyé)", async () => {
    await W.exec("begin; set local role service_role;");
    try { const r = await q("select public.netz_motor_ticken() r"); expect(r[0].r).toBeTruthy(); } finally { await W.exec("rollback"); }
  });
});
