// ============================================================
//  Z0 · 24.12.2026 — RECHTE 6 UND 7 (Chef, 18:44) : KEINE Migration. Dieser Essai hält auf dem GANZEN Baum der Migrationen (PGlite) fest,
//  worauf die beiden Rechte am Server stehen, und dass der Server dafür NICHTS Neues öffnet. ERFUNDENE DATEN.
//   Recht 6 : die Verwaltung liest den Verlauf schon (verlauf.alle_lesen) ; sie hat kein Lohn-Recht ; der Mitarbeiter liest ihn nicht
//   Recht 7 : der Projektmanager liest die Projekte und den Plan ; die Audit-Mappe und die Durchführung bleiben ihm am Server zu
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x); let db; const q = async (sql, p) => (await db.query(sql, p)).rows;
const als = async (k, sql) => {
  await db.exec("begin");
  try {
    await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated");
    const r = (await q(`select (${sql}) r`))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const rechte = async (rolle) => (await q("select permission from public.role_permissions where rolle = $1", [rolle])).map((r) => r.permission);
beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => { await db?.close?.(); });

describe("Rechte 6 und 7 : der Server öffnet nichts Neues", () => {
  it("Recht 6 : die Verwaltung liest den Verlauf am Server schon ; der Mitarbeiter und ein Konto ohne Profil nicht", async () => {
    expect(await als("verwaltung", "public.app_state_lese_recht('verlauf.alle_lesen')")).toBe(true);
    for (const k of ["ma", "ohne"]) expect([k, await als(k, "public.app_state_lese_recht('verlauf.alle_lesen')")]).not.toEqual([k, true]);   // jedes Büro-Profil hat dieses Recht am Server schon ; die Grenze « nur ihr Bereich » hält der Leser
  });
  it("Recht 6 : die Verwaltung hat kein Recht am Lohn und keine Ansicht Verlauf", async () => {
    const r = await rechte("verwaltung");
    expect(r.filter((p) => /^lohn\.|^ansicht\.(lohn|lohnauto|lohnmonat|loehne|verlauf)$/.test(p))).toEqual([]);
    expect(r).toEqual(expect.arrayContaining(["verlauf.alle_lesen", "personal.akte_lesen", "dokumente.select"]));
  });
  it("Recht 7 : der Projektmanager liest Projekte und Plan ; Audit-Mappe, QM-Übersicht und Durchführung bleiben zu", async () => {
    const r = await rechte("projektmanager");
    expect(r).toEqual(expect.arrayContaining(["projekte.select", "plan.select"]));
    expect(r.filter((p) => /^ansicht\.(auditmappe|qmcockpit)$|^durchfuehrung\.select$/.test(p))).toEqual([]);
  });
});
