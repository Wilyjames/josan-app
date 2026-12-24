// Z4 24.12.2026 — 20261224015600 : Gläubiger und Aktenzeichen einer Pfändung liest nur Lohnbuchhaltung, Geschäftsführung, Administrator.
// Die 15 Profile mit den Rechten der Produktion, zwei Mitarbeiter, ohne Profil, anonym. Alles erfunden.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import fs from "node:fs";
import { SPALTEN, als, weltAufbauen } from "../m2-s-droits/_welt.js";

const NAME = "20261224015600_lohnpfaendung_lesen_1224", SQL = fs.readFileSync(`supabase/migrations/${NAME}.sql`, "utf8"), INV = fs.readFileSync(`supabase/rollback/${NAME}_inverse.sql`, "utf8");
const STAND = { lohnart: 2002, pfaendungen: [{ id: "pf-1", maId: "ma-x", maName: "Person X", glaeubiger: "Amt Muster", aktenzeichen: "AZ 1/27", von: "2027-01", bis: null, stufen: [{ ab: "2027-01", betrag: 250.5 }], restschuld: 900, monate: {}, gebucht: {}, erfasstVon: "Übung", erfasstAm: "2027-01-02" }] };
const VOLL = ["chefin", "lohn", "master"];
let db;
const liest = async () => { const aus = []; for (const n of SPALTEN) if (await als(db, n, async () => { try { return (await db.query("select value from public.app_state where key = 'state:lohnpfaendung'")).rows.length > 0; } catch { return false; } })) aus.push(n); return aus.sort(); };
const lohnSelect = async () => { const aus = []; for (const n of SPALTEN) if (n !== "anon" && await als(db, n, async () => (await db.query("select coalesce(public.authorize('lohn.select'), false) as r")).rows[0].r)) aus.push(n); return aus.sort(); };
beforeAll(async () => { db = await weltAufbauen(); await db.exec("insert into public.role_permissions (rolle, permission) values ('qualitaetsmanagement', 'lohn.select') on conflict do nothing"); await db.exec(SQL);   // en production, trois rôles ont lohn.select ; ici un quatrième le reçoit : c'est lui que la migration arrête
    // die Welt setzt die Rechte der Produktion NACH den Migrationen : das neue Recht hier noch einmal
  await db.exec("set session_replication_role = replica"); await db.query("insert into public.app_state (key, value, version) values ('state:lohnpfaendung', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(STAND)]); await db.exec("set session_replication_role = origin"); }, 600000);
afterAll(async () => { await db?.close(); });

describe("wer eine Pfändung am Server liest", () => {
  it("genau drei Profile ; ohne die Migration auch, wer lohn.select bekommen hat", async () => {
    expect(await liest()).toEqual(VOLL); await db.exec(INV); const vorher = await liest(); expect(vorher).toEqual(expect.arrayContaining(VOLL)); expect(vorher.length).toBeGreaterThan(3); expect(vorher).toContain("qm");
    await db.exec(SQL); await db.exec(SQL); expect(await liest()).toEqual(VOLL);
  });
  it("die anderen Schlüssel des Lohns ändern sich nicht", async () => {
    const wer = async (k) => { const aus = []; for (const n of SPALTEN) if (n !== "anon" && await als(db, n, async () => (await db.query("select public.app_state_lesbar($1) as r", [k])).rows[0].r)) aus.push(n); return aus; };
    const K = ["state:lohnkonditionen", "state:lohnfreigabe", "state:lohn", "state:lohnsaetze", "state:monatsabschluss"], mit = []; for (const k of K) mit.push(await wer(k)); await db.exec(INV); const ohne = []; for (const k of K) ohne.push(await wer(k)); await db.exec(SQL); expect(mit).toEqual(ohne);
  });
  it("wer den Lohn-Monat sieht, bekommt den Betrag ohne Gläubiger, Aktenzeichen, Erfasser ; sonst niemand", async () => {
    const darf = await lohnSelect(); expect(darf).toContain("qm");
    for (const n of SPALTEN) {
      const r = await als(db, n, async () => { try { return (await db.query("select public.lohn_weitere_abzuege_lesen() as r")).rows[0].r; } catch (e) { return e.code; } });
      if (!darf.includes(n)) { expect(r, n).toBe("42501"); continue; }
      expect(r.pfaendungen[0], n).toMatchObject({ id: "pf-1", maId: "ma-x", restschuld: 900, stufen: [{ ab: "2027-01", betrag: 250.5 }] }); expect(JSON.stringify(r), n).not.toMatch(/Amt Muster|AZ 1|Übung|glaeubiger|aktenzeichen/);
    }
  });
  it("nichts gespeichert : leer, kein Fehler", async () => { await db.exec("begin; set local session_replication_role = replica; delete from public.app_state where key = 'state:lohnpfaendung'"); try { await db.query("select set_config('request.jwt.claims', $1, true)", ['{"sub":"' + (await db.query("select id from public.profiles where drole = 'qm' limit 1")).rows[0].id + '","role":"authenticated"}']); expect((await db.query("select public.lohn_weitere_abzuege_lesen() as r")).rows[0].r).toEqual({}); } finally { await db.exec("rollback"); } });
});
